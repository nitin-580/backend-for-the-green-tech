const Repair = require("../models/Repair");
const Device = require("../models/Device");
const createError = require("../utils/createError");

const getRepairDashboard = async (req, res, next) => {
  try {
    const [repairs, recycling] = await Promise.all([
      Repair.countDocuments(),
      Device.countDocuments({ status: "RECYCLED" })
    ]);

    return res.json({
      success: true,
      data: {
        repairsInQueue: repairs,
        recyclingInQueue: recycling,
        processedToday: repairs + recycling,
        partsRecovered: recycling * 3
      }
    });
  } catch (error) {
    return next(error);
  }
};

const getRepairs = async (req, res, next) => {
  try {
    const repairs = await Repair.find().sort({ createdAt: -1 }).populate("deviceId");

    const formatted = repairs.map((repair) => ({
      id: repair._id,
      status: repair.status,
      notes: repair.notes,
      createdAt: repair.createdAt,
      deviceId: repair.deviceId ? repair.deviceId._id : null,
      title: repair.deviceId ? `${repair.deviceId.brand} ${repair.deviceId.model}` : "Unknown Device",
      description: repair.notes || "Repair job",
      device: repair.deviceId
    }));

    return res.json({
      success: true,
      data: formatted
    });
  } catch (error) {
    return next(error);
  }
};

const updateRepairStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const repair = await Repair.findById(req.params.id);

    if (!repair) {
      return next(createError("Repair record not found", 404));
    }

    if (status) {
      repair.status = status;
    }

    if (typeof notes === "string") {
      repair.notes = notes;
    }

    await repair.save();

    const device = await Device.findById(repair.deviceId);

    if (device) {
      if (status === "COMPLETED" || status === "READY_FOR_MARKET") {
        device.status = "VERIFIED";
      } else {
        device.status = "REPAIR";
      }
      await device.save();
    }

    return res.json({
      success: true,
      data: repair
    });
  } catch (error) {
    return next(error);
  }
};

const getRecycling = async (req, res, next) => {
  try {
    const devices = await Device.find({ status: "RECYCLED" }).sort({ updatedAt: -1 }).populate("userId", "name email");

    const formatted = devices.map((device) => ({
      id: device._id,
      status: device.status,
      title: `${device.brand} ${device.model}`,
      description: `Condition: ${device.condition}`,
      materialType: "Mixed Electronics",
      location: "Local Recycling Hub",
      device
    }));

    return res.json({
      success: true,
      data: formatted
    });
  } catch (error) {
    return next(error);
  }
};

const updateRecyclingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const device = await Device.findById(req.params.id);

    if (!device) {
      return next(createError("Recycling device not found", 404));
    }

    device.status = status || "RECYCLED";
    await device.save();

    return res.json({
      success: true,
      data: device
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getRepairDashboard,
  getRepairs,
  updateRepairStatus,
  getRecycling,
  updateRecyclingStatus
};
