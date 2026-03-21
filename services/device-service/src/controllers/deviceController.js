const Device = require('../models/Device');

const submitDevice = async (req, res) => {
  try {
    const { deviceType, brand, model, imei, serialNumber, condition, images, video, proofOfPurchase } = req.body;
    
    const device = new Device({
      userId: req.user.id,
      deviceType,
      brand,
      model,
      imei,
      serialNumber,
      condition,
      images,
      video,
      proofOfPurchase,
      trackingLogs: [{ status: 'SUBMITTED', message: 'Device submitted by user' }]
    });

    await device.save();
    res.status(201).json(device);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDevices = async (req, res) => {
  try {
    const devices = await Device.find({ userId: req.user.id });
    res.json(devices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDeviceById = async (req, res) => {
  try {
    const device = await Device.findById(req.params.id);
    if (!device) return res.status(404).json({ message: 'Device not found' });
    res.json(device);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { status, message } = req.body;
    const device = await Device.findById(req.params.id);
    if (!device) return res.status(404).json({ message: 'Device not found' });

    device.status = status;
    device.trackingLogs.push({ status, message, updatedBy: req.user.id });
    device.updatedAt = Date.now();

    await device.save();
    res.json(device);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitDevice, getDevices, getDeviceById, updateStatus };
