const PickupRequest = require('../models/PickupRequest');

const getAssignedPickups = async (req, res) => {
  try {
    const pickups = await PickupRequest.find({ collectorId: req.user.id });
    res.json(pickups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updatePickupStatus = async (req, res) => {
  try {
    const { status, actualIncentive, notes } = req.body;
    const pickup = await PickupRequest.findById(req.params.id);
    if (!pickup) return res.status(404).json({ message: 'Pickup request not found' });

    pickup.status = status;
    if (actualIncentive) pickup.actualIncentive = actualIncentive;
    if (notes) pickup.notes = notes;
    if (status === 'PICKED_UP') pickup.actualPickupDate = Date.now();
    
    pickup.updatedAt = Date.now();
    await pickup.save();
    
    res.json(pickup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createPickupRequest = async (req, res) => {
  try {
    const { deviceId, userId, location, scheduledDate, estimatedIncentive } = req.body;
    const pickup = new PickupRequest({
      deviceId,
      userId,
      location,
      scheduledDate,
      estimatedIncentive
    });
    await pickup.save();
    res.status(201).json(pickup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAssignedPickups, updatePickupStatus, createPickupRequest };
