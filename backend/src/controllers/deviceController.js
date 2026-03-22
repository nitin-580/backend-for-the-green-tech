const Device = require("../models/Device");
const Repair = require("../models/Repair");
const CollectorTask = require("../models/CollectorTask");
const BlockchainEvent = require("../models/BlockchainEvent");
const createError = require("../utils/createError");
const serializeDevice = require("../utils/serializeDevice");
const { evaluateNameMatch, runOcrValidation } = require("../utils/ocrService");
const { queueBlockchainEvent } = require("../utils/blockchainLogger");

const rewardByCondition = {
  EXCELLENT: 300,
  GOOD: 220,
  FAIR: 160,
  DAMAGED: 80
};

const parseReportedIssues = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch (error) {
      return [value];
    }
  }

  return [];
};

const queueOcrProcessing = ({ deviceId, purchaseProofPath, declaredOwnerName, declaredCollectionMode, declaredTrack }) => {
  setTimeout(async () => {
    try {
      const ocrResult = await runOcrValidation({
        purchaseProofPath,
        declaredOwnerName,
        declaredCollectionMode,
        declaredTrack
      });
      const ocrData = ocrResult.raw.data || {};
      const decision = ocrResult.decision;

      await Device.findByIdAndUpdate(deviceId, {
        ocrValidated: decision.ocrValidated,
        ocrStatus: decision.ocrStatus,
        status: decision.ocrValidated ? "SUBMITTED" : "REVIEW_REQUIRED",
        ocrData,
        fieldConfidence: ocrResult.raw.field_confidence || {},
        checks: ocrResult.raw.checks || [],
        needsManualReview: decision.needsManualReview,
        reviewReasons: decision.reviewReasons,
        billNumber: ocrData.bill_number || "",
        billDate: ocrData.bill_date || "",
        collectionMode: ocrData.collection_mode || declaredCollectionMode,
        processingTrack: ocrData.processing_track || declaredTrack,
        refurbishmentGrade: ocrData.refurbishment_grade || "",
        vendorName: ocrData.vendor_name || "",
        extractedConsumerName: ocrData.consumer_name || "",
        nameMatchStatus: decision.nameCheck?.status || "UNCONFIRMED",
        nameMatchReason: decision.nameCheck?.reason || "",
        recyclerName: ocrData.recycler_name || "",
        oemPartner: ocrData.oem_partner || "",
        recoinsEarned: Number(ocrData.recoins_earned) || 0,
        subtotal: Number(ocrData.subtotal) || 0,
        tax: Number(ocrData.tax) || 0,
        discount: Number(ocrData.discount) || 0,
        total: Number(ocrData.total) || 0
      });

    } catch (ocrError) {
      await Device.findByIdAndUpdate(deviceId, {
        ocrValidated: false,
        ocrStatus: "REVIEW_REQUIRED",
        status: "REVIEW_REQUIRED",
        needsManualReview: true,
        nameMatchStatus: "UNCONFIRMED",
        nameMatchReason: ocrError.message || "OCR service unavailable",
        reviewReasons: [ocrError.message || "OCR service unavailable"]
      });
    }
  }, 0);
};

const createDevice = async (req, res, next) => {
  try {
    const { brand, model, condition, category, notes, city, location, declaredOwnerName, workingStatus, issues, purchaseValue } = req.body;

    if (!brand || !model || !condition) {
      return next(createError("Brand, model and condition are required", 400));
    }

    const deviceImage = req.files && req.files.deviceImage ? req.files.deviceImage[0] : null;
    const purchaseProof = req.files && req.files.purchaseProof ? req.files.purchaseProof[0] : null;

    if (!deviceImage || !purchaseProof) {
      return next(createError("Device image and purchase proof are required", 400));
    }

    const normalizedCondition = String(condition).toUpperCase();
    const normalizedWorkingStatus = String(workingStatus || "WORKING").toUpperCase();
    const declaredCollectionMode = normalizedWorkingStatus === "NOT_WORKING" ? "RECYCLE" : "PICKUP";
    const declaredTrack = normalizedWorkingStatus === "NOT_WORKING" ? "RECYCLE" : "REFURB";
    const reward = rewardByCondition[normalizedCondition] || 100;
    const reportedIssues = parseReportedIssues(req.body.reportedIssues);

    const device = await Device.create({
      userId: req.user.id,
      brand,
      model,
      category: category || "",
      declaredOwnerName: declaredOwnerName || req.user.name,
      purchaseValue: Number(purchaseValue) || 0,
      workingStatus: ["WORKING", "HAS_ISSUES", "NOT_WORKING"].includes(normalizedWorkingStatus) ? normalizedWorkingStatus : "WORKING",
      issues: issues || "",
      reportedIssues,
      condition: normalizedCondition,
      notes: notes || "",
      status: "REVIEW_REQUIRED",
      reward,
      city: city || "",
      location: location || "",
      deviceImagePath: `/uploads/${deviceImage.filename}`,
      purchaseProofPath: `/uploads/${purchaseProof.filename}`,
      ocrValidated: false,
      ocrStatus: "PENDING",
      ocrData: {},
      fieldConfidence: {},
      checks: [],
      needsManualReview: false,
      reviewReasons: [],
      billNumber: "",
      billDate: "",
      collectionMode: declaredCollectionMode,
      processingTrack: declaredTrack,
      refurbishmentGrade: "",
      vendorName: "",
      recyclerName: "",
      oemPartner: "",
      recoinsEarned: 0,
      subtotal: 0,
      tax: 0,
      discount: 0,
      total: Number(purchaseValue) || 0
    });

    queueOcrProcessing({
      deviceId: device._id,
      purchaseProofPath: purchaseProof.path,
      declaredOwnerName: declaredOwnerName || req.user.name,
      declaredCollectionMode,
      declaredTrack
    });

    queueBlockchainEvent({
      eventType: "device-submitted",
      device,
      actor: { id: req.user.id, role: req.user.role || "USER" },
      extra: {
        purchase_value: Number(purchaseValue) || 0,
        declared_owner_name: declaredOwnerName || req.user.name,
        working_status: normalizedWorkingStatus
      }
    });

    return res.status(201).json({
      success: true,
      data: serializeDevice(device, req)
    });
  } catch (error) {
    return next(error);
  }
};

const checkDeviceNameMatch = async (req, res, next) => {
  try {
    const device = await Device.findById(req.params.id).populate("userId", "name email role");

    if (!device) {
      return next(createError("Device not found", 404));
    }

    if (req.user.role === "USER" && String(device.userId._id) !== String(req.user.id)) {
      return next(createError("Forbidden", 403));
    }

    const result = evaluateNameMatch({ data: device.ocrData || {} }, device.declaredOwnerName || device.userId.name);

    device.extractedConsumerName = result.extractedName || "";
    device.nameMatchStatus = result.status;
    device.nameMatchReason = result.reason;
    await device.save();

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    return next(error);
  }
};

const getDeviceReport = async (req, res, next) => {
  try {
    const device = await Device.findById(req.params.id).populate("userId", "name email role").populate("collectorId", "name email role");

    if (!device) {
      return next(createError("Device not found", 404));
    }

    if (req.user.role === "USER" && String(device.userId._id) !== String(req.user.id)) {
      return next(createError("Forbidden", 403));
    }

    const latestTask = await CollectorTask.findOne({ deviceId: device._id }).sort({ updatedAt: -1 }).populate("collectorId", "name email role");
    const events = await BlockchainEvent.find({ deviceId: device._id }).sort({ createdAt: 1 });

    device.reportGeneratedAt = new Date();
    await device.save();

    return res.json({
      success: true,
      data: {
        summary: {
          status: device.status,
          reward: device.reward,
          rewardPoints: latestTask ? latestTask.rewardPoints : 0,
          rewardStatus: latestTask ? latestTask.rewardStatus : "PENDING",
          outcome: latestTask ? latestTask.outcome : "",
          reportGeneratedAt: device.reportGeneratedAt
        },
        ocr: {
          vendorName: device.vendorName,
          consumerName: device.extractedConsumerName,
          declaredOwnerName: device.declaredOwnerName,
          nameMatchStatus: device.nameMatchStatus,
          nameMatchReason: device.nameMatchReason,
          billNumber: device.billNumber,
          billDate: device.billDate,
          collectionMode: device.collectionMode,
          processingTrack: device.processingTrack,
          oemPartner: device.oemPartner,
          total: device.total,
          reviewReasons: device.reviewReasons
        },
        transaction: latestTask
          ? {
              status: latestTask.status,
              outcome: latestTask.outcome,
              inspectionCondition: latestTask.inspectionCondition,
              finalReward: latestTask.finalReward,
              collectorCommission: latestTask.platformCommission,
              rewardPoints: latestTask.rewardPoints,
              rewardStatus: latestTask.rewardStatus,
              verifiedAt: latestTask.updatedAt,
              collector: latestTask.collectorId
            }
          : null,
        blockchainTimeline: events.map((event) => ({
          eventType: event.eventType,
          status: event.blockchainStatus,
          externalId: event.externalId,
          createdAt: event.createdAt,
          error: event.error
        }))
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getDevices = async (req, res, next) => {
  try {
    const filter = req.user.role === "USER" ? { userId: req.user.id } : {};
    const devices = await Device.find(filter).sort({ createdAt: -1 }).populate("userId", "name email role").populate("collectorId", "name email role");
    const enrichedDevices = await Promise.all(
      devices.map(async (device) => {
        const latestTask = await CollectorTask.findOne({ deviceId: device._id }).sort({ updatedAt: -1 });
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
      })
    );

    return res.json({
      success: true,
      data: enrichedDevices
    });
  } catch (error) {
    return next(error);
  }
};

const getDeviceById = async (req, res, next) => {
  try {
    const device = await Device.findById(req.params.id).populate("userId", "name email role").populate("collectorId", "name email role");

    if (!device) {
      return next(createError("Device not found", 404));
    }

    if (req.user.role === "USER" && String(device.userId._id) !== String(req.user.id)) {
      return next(createError("Forbidden", 403));
    }

    const latestTask = await CollectorTask.findOne({ deviceId: device._id }).sort({ updatedAt: -1 });

    return res.json({
      success: true,
      data: {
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
      }
    });
  } catch (error) {
    return next(error);
  }
};

const updateDeviceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return next(createError("Status is required", 400));
    }

    const normalizedStatus =
      status === "UNDER_REPAIR" ? "REPAIR" : status === "COMPLETED" ? "VERIFIED" : status;

    const device = await Device.findById(req.params.id);

    if (!device) {
      return next(createError("Device not found", 404));
    }

    device.status = normalizedStatus;
    await device.save();

    if (normalizedStatus === "REPAIR") {
      await Repair.findOneAndUpdate(
        { deviceId: device._id },
        { deviceId: device._id, status: "PENDING", notes: req.body.notes || "" },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
    }

    if (normalizedStatus === "RECYCLED") {
      await Repair.findOneAndDelete({ deviceId: device._id });
    }

    return res.json({
      success: true,
      data: serializeDevice(device, req)
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createDevice,
  checkDeviceNameMatch,
  getDeviceReport,
  getDevices,
  getDeviceById,
  updateDeviceStatus
};
