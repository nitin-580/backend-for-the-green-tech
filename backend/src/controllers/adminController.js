const User = require("../models/User");
const Device = require("../models/Device");
const CollectorTask = require("../models/CollectorTask");
const MarketplaceListing = require("../models/MarketplaceListing");
const serializeDevice = require("../utils/serializeDevice");
const { generateAdminReport } = require("../utils/adminReportService");
const { getBlockchainEvents, getLedgerStatus } = require("../utils/blockchainLogger");

const getAdminDashboard = async (req, res, next) => {
  try {
    const [users, devices, tasks, listings, roleBreakdown] = await Promise.all([
      User.find().select("-password").sort({ createdAt: -1 }),
      Device.find().sort({ createdAt: -1 }).populate("userId", "name email role").populate("collectorId", "name email role"),
      CollectorTask.find()
        .sort({ updatedAt: -1 })
        .populate({
          path: "deviceId",
          populate: [
            { path: "userId", select: "name email role" },
            { path: "collectorId", select: "name email role" }
          ]
        })
        .populate("collectorId", "name email role"),
      MarketplaceListing.find()
        .sort({ createdAt: -1 })
        .populate("deviceId")
        .populate("createdBy", "name email role"),
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }])
    ]);

    const verifiedTasks = tasks.filter((task) => task.status === "VERIFIED");
    const recycledDevices = devices.filter((device) => device.status === "RECYCLED");
    const revenue = verifiedTasks.reduce((sum, task) => sum + (task.platformCommission || 0), 0);
    const totalRecoinsIssued = verifiedTasks.reduce((sum, task) => sum + (task.rewardPoints || 0), 0);
    let sustainabilityReport = null;
    let sustainabilityReportError = "";
    const transactions = tasks.map((task) => ({
      id: task._id,
      status: task.status,
      outcome: task.outcome || "",
      inspectionCondition: task.inspectionCondition,
      finalReward: task.finalReward || 0,
      platformCommission: task.platformCommission || 0,
      rewardPoints: task.rewardPoints || 0,
      rewardStatus: task.rewardStatus,
      rewardReferenceId: task.rewardReferenceId,
      rewardPayload: task.rewardPayload || {},
      collector: task.collectorId
        ? {
            id: task.collectorId._id,
            name: task.collectorId.name,
            email: task.collectorId.email,
            role: task.collectorId.role
          }
        : null,
      owner:
        task.deviceId && task.deviceId.userId
          ? {
              id: task.deviceId.userId._id,
              name: task.deviceId.userId.name,
              email: task.deviceId.userId.email,
              role: task.deviceId.userId.role
            }
          : null,
      device: task.deviceId ? serializeDevice(task.deviceId, req) : null,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt
    }));
    const invoiceFeed = devices
      .filter((device) => device.purchaseProofPath || device.billNumber)
      .map((device) => {
        const serializedDevice = serializeDevice(device, req);

        return {
          id: device._id,
          billNumber: device.billNumber || "Pending",
          billDate: device.billDate || "",
          vendorName: device.vendorName || "",
          subtotal: device.subtotal || 0,
          tax: device.tax || 0,
          discount: device.discount || 0,
          total: device.total || 0,
          ownerName: device.declaredOwnerName || (device.userId ? device.userId.name : ""),
          device: serializedDevice,
          purchaseProofUrl: serializedDevice.purchaseProofUrl,
          status: device.status,
          createdAt: device.createdAt
        };
      });
    const listingFeed = listings.map((listing) => {
      const serializedDevice = listing.deviceId ? serializeDevice(listing.deviceId, req) : null;

      return {
        id: listing._id,
        title: listing.title,
        description: listing.description,
        type: listing.type,
        status: listing.status,
        points: listing.pointsRequired,
        price: listing.price || listing.pointsRequired,
        createdBy: listing.createdBy
          ? {
              id: listing.createdBy._id,
              name: listing.createdBy.name,
              email: listing.createdBy.email,
              role: listing.createdBy.role
            }
          : null,
        device: serializedDevice,
        deviceImageUrl: serializedDevice ? serializedDevice.deviceImageUrl : "",
        purchaseProofUrl: serializedDevice ? serializedDevice.purchaseProofUrl : "",
        createdAt: listing.createdAt
      };
    });

    try {
      sustainabilityReport = await generateAdminReport(devices);
    } catch (reportError) {
      sustainabilityReport = null;
      sustainabilityReportError = reportError.message || "Unable to generate sustainability report";
    }

    return res.json({
      success: true,
      data: {
        totalUsers: users.length,
        totalDevices: devices.length,
        revenue,
        totalRecoinsIssued,
        totalVerifiedTasks: verifiedTasks.length,
        totalTransactions: tasks.length,
        totalMarketplaceListings: listingFeed.length,
        totalRecycledDevices: recycledDevices.length,
        roles: roleBreakdown.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        users,
        devices: devices.map((device) => serializeDevice(device, req)),
        recycledDevices: recycledDevices.map((device) => serializeDevice(device, req)),
        transactions,
        invoices: invoiceFeed,
        listings: listingFeed,
        sustainabilityReport,
        sustainabilityReportError
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getBlockchainLogs = async (req, res, next) => {
  try {
    const deviceId = req.query.deviceId ? String(req.query.deviceId) : "";
    const limit = req.query.limit ? Number(req.query.limit) : 200;
    const [ledger, entries] = await Promise.all([
      getLedgerStatus(),
      getBlockchainEvents({ deviceId, limit })
    ]);

    return res.json({
      success: true,
      data: {
        ledger,
        entries
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getBlockchainLogs
};
