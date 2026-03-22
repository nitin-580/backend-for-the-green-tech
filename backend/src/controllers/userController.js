const User = require("../models/User");
const Device = require("../models/Device");
const Gamification = require("../models/Gamification");
const CollectorTask = require("../models/CollectorTask");
const serializeDevice = require("../utils/serializeDevice");

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    return res.json({
      success: true,
      data: user
    });
  } catch (error) {
    return next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const updates = { ...req.body };

    if (email) {
      updates.email = email.toLowerCase();
    }

    if (name === "") {
      delete updates.name;
    }

    if (updates.password) {
      delete updates.password;
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true
    }).select("-password");

    return res.json({
      success: true,
      data: user
    });
  } catch (error) {
    return next(error);
  }
};

const getWallet = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("wallet earnings");

    return res.json({
      success: true,
      data: [
        {
          title: "recoins_balance",
          value: user.wallet
        },
        {
          title: "collector_earnings",
          value: user.earnings || 0
        }
      ]
    });
  } catch (error) {
    return next(error);
  }
};

const getUserDashboard = async (req, res, next) => {
  try {
    const activityStartDate = new Date();
    activityStartDate.setHours(0, 0, 0, 0);
    activityStartDate.setDate(activityStartDate.getDate() - 6);
    const monthStartDate = new Date();
    monthStartDate.setDate(1);
    monthStartDate.setHours(0, 0, 0, 0);
    monthStartDate.setMonth(monthStartDate.getMonth() - 5);

    const [user, recentDevices, gamification, submittedDevices, verifiedDevices, allDevices, allUserDevices] = await Promise.all([
      User.findById(req.user.id).select("wallet earnings role createdAt"),
      Device.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(5),
      Gamification.findOne({ userId: req.user.id }),
      Device.countDocuments({ userId: req.user.id, status: "SUBMITTED" }),
      Device.countDocuments({ userId: req.user.id, status: "VERIFIED" }),
      Device.find({ userId: req.user.id, createdAt: { $gte: activityStartDate } }).sort({ createdAt: 1 }),
      Device.find({ userId: req.user.id }).select("_id")
    ]);

    const reviewRequired = await Device.countDocuments({ userId: req.user.id, status: "REVIEW_REQUIRED" });
    const recentDeviceIds = recentDevices.map((device) => device._id);
    const recentTasks = await CollectorTask.find({ deviceId: { $in: recentDeviceIds } }).sort({ updatedAt: -1 });
    const allDeviceIds = allUserDevices.map((device) => device._id);
    const latestTaskMap = recentTasks.reduce((acc, task) => {
      const key = String(task.deviceId);
      if (!acc[key]) {
        acc[key] = task;
      }
      return acc;
    }, {});
    const rewardTrendRows = allDeviceIds.length
      ? await CollectorTask.aggregate([
          {
            $match: {
              deviceId: { $in: allDeviceIds },
              rewardStatus: "SUCCESS",
              updatedAt: { $gte: monthStartDate }
            }
          },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m", date: "$updatedAt" }
              },
              total: { $sum: "$rewardPoints" }
            }
          }
        ])
      : [];
    const totals = await Device.aggregate([
      { $match: { userId: user._id } },
      {
        $group: {
          _id: null,
          totalReward: { $sum: "$reward" }
        }
      }
    ]);

    const submissionMap = allDevices.reduce((acc, device) => {
      const key = new Date(device.createdAt).toISOString().slice(0, 10);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const pointsTrendMap = rewardTrendRows.reduce((acc, row) => {
      acc[row._id] = row.total;
      return acc;
    }, {});

    const submissionTrend = Array.from({ length: 7 }).map((_, index) => {
      const pointDate = new Date(activityStartDate);
      pointDate.setDate(activityStartDate.getDate() + index);
      const key = pointDate.toISOString().slice(0, 10);
      return {
        label: pointDate.toLocaleDateString("en-IN", { weekday: "short" }),
        value: submissionMap[key] || 0
      };
    });
    const pointsTrend = Array.from({ length: 6 }).map((_, index) => {
      const pointDate = new Date(monthStartDate);
      pointDate.setMonth(monthStartDate.getMonth() + index);
      const key = `${pointDate.getFullYear()}-${String(pointDate.getMonth() + 1).padStart(2, "0")}`;
      return {
        label: pointDate.toLocaleDateString("en-IN", { month: "short" }),
        value: pointsTrendMap[key] || 0
      };
    });

    return res.json({
      success: true,
      data: {
        wallet: user.wallet,
        recoins: user.wallet,
        earnings: user.earnings || 0,
        role: user.role,
        submittedDevices,
        verifiedDevices,
        reviewRequired,
        score: gamification ? gamification.score : 0,
        ecoImpact: gamification ? gamification.ecoImpact : 0,
        totalReward: totals[0] ? totals[0].totalReward : 0,
        submissionTrend,
        pointsTrend,
        recentDevices: recentDevices.map((device) => {
          const latestTask = latestTaskMap[String(device._id)];
          return {
            ...serializeDevice(device, req),
            latestTask: latestTask
              ? {
                  status: latestTask.status,
                  outcome: latestTask.outcome,
                  inspectionCondition: latestTask.inspectionCondition,
                  finalReward: latestTask.finalReward,
                  rewardPoints: latestTask.rewardPoints,
                  rewardStatus: latestTask.rewardStatus,
                  collectorCommission: latestTask.platformCommission,
                  updatedAt: latestTask.updatedAt
                }
              : null
          };
        }),
        memberSince: user.createdAt
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getWallet,
  getUserDashboard
};
