const CollectorTask = require("../models/CollectorTask");
const Device = require("../models/Device");
const User = require("../models/User");
const Gamification = require("../models/Gamification");
const MarketplaceListing = require("../models/MarketplaceListing");
const createError = require("../utils/createError");
const serializeDevice = require("../utils/serializeDevice");
const { issueReward } = require("../utils/rewardService");
const { queueBlockchainEvent } = require("../utils/blockchainLogger");

const queueRewardIssuance = ({ taskId, ownerId, cardToken, amount, referenceId, impactIncrement }) => {
  setTimeout(async () => {
    try {
      const rewardPayload = await issueReward({
        cardToken,
        amount,
        referenceId
      });
      const rewardPoints = Number(rewardPayload?.data?.points) || 0;

      await Promise.all([
        CollectorTask.findByIdAndUpdate(taskId, {
          rewardIssued: true,
          rewardStatus: "SUCCESS",
          rewardReferenceId: referenceId,
          rewardPoints,
          rewardPayload
        }),
        User.findByIdAndUpdate(ownerId, {
          $inc: { wallet: rewardPoints }
        }),
        Gamification.findOneAndUpdate(
          { userId: ownerId },
          {
            $inc: {
              score: rewardPoints,
              ecoImpact: impactIncrement
            }
          },
          { new: true, upsert: true, setDefaultsOnInsert: true }
        )
      ]);

    } catch (rewardError) {
      await CollectorTask.findByIdAndUpdate(taskId, {
        rewardIssued: false,
        rewardStatus: "FAILED",
        rewardReferenceId: referenceId,
        rewardPoints: 0,
        rewardPayload: {
          message: rewardError.message || "Reward issuance failed"
        }
      });
    }
  }, 0);
};

const getCollectorDashboard = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const trendStart = new Date(startOfDay);
    trendStart.setDate(trendStart.getDate() - 6);

    const [verifiedTasks, nearbyPickups, activeTasks, trendRows] = await Promise.all([
      CollectorTask.find({ collectorId: req.user.id, status: "VERIFIED" }),
      Device.find({ status: { $in: ["SUBMITTED", "REVIEW_REQUIRED"] }, collectorId: null })
        .sort({ createdAt: -1 })
        .limit(20)
        .populate("userId", "name email"),
      CollectorTask.countDocuments({ collectorId: req.user.id, status: { $in: ["ASSIGNED", "ACCEPTED", "PICKED_UP"] } }),
      CollectorTask.aggregate([
        {
          $match: {
            collectorId: req.user.id,
            status: "VERIFIED",
            updatedAt: { $gte: trendStart }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" }
            },
            total: { $sum: "$platformCommission" }
          }
        }
      ])
    ]);

    const todaysTasks = verifiedTasks.filter((task) => task.updatedAt >= startOfDay);
    const todayEarnings = todaysTasks.reduce((sum, task) => sum + (task.platformCommission || 0), 0);
    const totalCompleted = verifiedTasks.length;
    const earningsMap = trendRows.reduce((acc, row) => {
      acc[row._id] = row.total;
      return acc;
    }, {});

    const earningsData = Array.from({ length: 7 }).map((_, index) => {
      const date = new Date(trendStart);
      date.setDate(trendStart.getDate() + index);
      const key = date.toISOString().slice(0, 10);
      return {
        label: date.toLocaleDateString("en-IN", { weekday: "short" }),
        value: earningsMap[key] || 0
      };
    });

    return res.json({
      success: true,
      data: {
        todayEarnings,
        totalCompleted,
        earningsData,
        nearbyPickups: nearbyPickups.map((device) => serializeDevice(device, req)),
        activeTasks
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getAssignedTasks = async (req, res, next) => {
  try {
    const tasks = await CollectorTask.find({ collectorId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("deviceId")
      .populate("collectorId", "name email role");

    const formattedTasks = tasks.map((task) => ({
      id: task._id,
      status: task.status,
      finalReward: task.finalReward,
      outcome: task.outcome,
      createdAt: task.createdAt,
      collector: task.collectorId,
      device: task.deviceId ? serializeDevice(task.deviceId, req) : null,
      brand: task.deviceId ? task.deviceId.brand : "",
      model: task.deviceId ? task.deviceId.model : "",
      platformCommission: task.platformCommission,
      collectorCommission: task.platformCommission,
      rewardPoints: task.rewardPoints,
      inspectionCondition: task.inspectionCondition,
      rewardIssued: task.rewardIssued,
      rewardStatus: task.rewardStatus
    }));

    return res.json({
      success: true,
      data: formattedTasks
    });
  } catch (error) {
    return next(error);
  }
};

const getAllDevices = async (req, res, next) => {
  try {
    const devices = await Device.find({ status: { $in: ["SUBMITTED", "REVIEW_REQUIRED"] }, collectorId: null })
      .sort({ createdAt: -1 })
      .populate("userId", "name email");

    return res.json({
      success: true,
      data: devices.map((device) => serializeDevice(device, req))
    });
  } catch (error) {
    return next(error);
  }
};

const createCollectorTask = async (req, res, next) => {
  try {
    const { deviceId } = req.body;

    if (!deviceId) {
      return next(createError("deviceId is required", 400));
    }

    const device = await Device.findById(deviceId);

    if (!device) {
      return next(createError("Device not found", 404));
    }

    if (!["SUBMITTED", "REVIEW_REQUIRED"].includes(device.status) || device.collectorId) {
      return next(createError("Device is not available for assignment", 400));
    }

    const existingTask = await CollectorTask.findOne({
      deviceId,
      status: { $in: ["ASSIGNED", "ACCEPTED", "PICKED_UP"] }
    });

    if (existingTask) {
      return next(createError("Device already assigned", 400));
    }

    const task = await CollectorTask.create({
      deviceId,
      collectorId: req.user.id,
      status: "ASSIGNED"
    });

    device.collectorId = req.user.id;
    await device.save();

    return res.status(201).json({
      success: true,
      data: task
    });
  } catch (error) {
    return next(error);
  }
};

const updateCollectorTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const task = await CollectorTask.findOne({
      _id: req.params.id,
      collectorId: req.user.id
    }).populate("deviceId");

    if (!task) {
      return next(createError("Collector task not found", 404));
    }

    task.status = status;
    await task.save();

    const device = await Device.findById(task.deviceId._id);

    if (device) {
      if (status === "ACCEPTED") {
        device.status = "ACCEPTED";
      }

      if (status === "PICKED_UP") {
        device.status = "PICKED_UP";
      }

      if (status === "REJECTED") {
        device.status = "REJECTED";
      }

      await device.save();
    }

    return res.json({
      success: true,
      data: task
    });
  } catch (error) {
    return next(error);
  }
};

const verifyCollectorTask = async (req, res, next) => {
  try {
    const { isConditionOk, outcome, finalReward, inspectionCondition } = req.body;
    const task = await CollectorTask.findOne({
      _id: req.params.id,
      collectorId: req.user.id
    });

    if (!task) {
      return next(createError("Collector task not found", 404));
    }

    const device = await Device.findById(task.deviceId);

    if (!device) {
      return next(createError("Device not found", 404));
    }

    const owner = await User.findById(device.userId);
    const collector = await User.findById(req.user.id);

    if (!owner) {
      return next(createError("Owner not found", 404));
    }

    if (!collector) {
      return next(createError("Collector not found", 404));
    }

    const normalizedCondition = String(inspectionCondition || device.condition || "GOOD").toUpperCase();
    const computedConditionOk =
      typeof isConditionOk === "boolean" ? isConditionOk : !["DAMAGED", "NOT_WORKING"].includes(normalizedCondition);
    const grossReward = Number(finalReward) || 0;
    const platformCommission = Number((grossReward * 0.02).toFixed(2));
    const rewardReferenceId = `TASK_${task._id}_${Date.now()}`;
    const impactIncrement = computedConditionOk ? 12 : 6;
    const finalDeviceStatus = !computedConditionOk || outcome === "RECYCLE"
      ? "RECYCLED"
      : outcome === "MARKETPLACE"
        ? "MARKETPLACE"
        : "VERIFIED";
    const rewardEligible = outcome === "BUY_FOR_SELF" || finalDeviceStatus === "RECYCLED";

    task.status = "VERIFIED";
    task.outcome = outcome;
    task.inspectionCondition = normalizedCondition;
    task.finalReward = grossReward;
    task.platformCommission = platformCommission;
    task.rewardIssued = !rewardEligible;
    task.rewardPoints = 0;
    task.rewardStatus = rewardEligible ? "PENDING" : "SKIPPED";
    task.rewardReferenceId = rewardReferenceId;
    task.rewardPayload = rewardEligible ? {} : { message: "ReCoins are not issued for marketplace flow" };
    await task.save();

    device.condition = normalizedCondition;

    if (finalDeviceStatus === "RECYCLED") {
      device.status = "RECYCLED";
      device.processingTrack = "RECYCLE";
    } else if (finalDeviceStatus === "MARKETPLACE") {
      device.status = "MARKETPLACE";
      device.processingTrack = computedConditionOk ? "REFURBISH_MARKETPLACE" : "PARTS_MARKETPLACE";
    } else {
      device.status = "VERIFIED";
      device.processingTrack = "BUY_FOR_SELF";
    }

    device.reward = grossReward;
    await device.save();

    collector.earnings += platformCommission;
    await collector.save();

    queueBlockchainEvent({
      eventType: "device-verified",
      device,
      actor: { id: req.user.id, role: req.user.role || "COLLECTOR" },
      extra: {
        outcome,
        final_reward: grossReward,
        collector_commission: platformCommission,
        inspection_condition: normalizedCondition
      }
    });

    if (outcome === "MARKETPLACE") {
      await MarketplaceListing.create({
        title: `${device.brand} ${device.model}`,
        description: computedConditionOk ? "Verified device ready for resale" : "Parts-only marketplace listing",
        deviceId: device._id,
        createdBy: req.user.id,
        pointsRequired: grossReward,
        price: grossReward,
        type: "DEVICE",
        status: "ACTIVE"
      });

    }

    if (rewardEligible) {
      queueRewardIssuance({
        taskId: task._id,
        ownerId: owner._id,
        cardToken: owner.cardToken || "tok_hdfc_1234",
        amount: grossReward,
        referenceId: rewardReferenceId,
        impactIncrement
      });
    }

    await Gamification.findOneAndUpdate(
      { userId: req.user.id },
      { $inc: { score: 20 + platformCommission, ecoImpact: 4 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.json({
      success: true,
      data: {
        task,
        device: serializeDevice(device, req)
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getCollectorDashboard,
  getAssignedTasks,
  getAllDevices,
  createCollectorTask,
  updateCollectorTaskStatus,
  verifyCollectorTask
};
