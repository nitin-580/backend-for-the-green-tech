const RepairJob = require('../models/RepairJob');

const getAssignedRepairs = async (req, res) => {
  try {
    const repairs = await RepairJob.find({ partnerId: req.user.id });
    res.json(repairs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateRepairStatus = async (req, res) => {
  try {
    const { status, repairCost, qualityScore, warrantyPeriod, notes } = req.body;
    const repair = await RepairJob.findById(req.params.id);
    if (!repair) return res.status(404).json({ message: 'Repair job not found' });

    if (status) repair.status = status;
    if (repairCost) repair.repairCost = repairCost;
    if (qualityScore) repair.qualityScore = qualityScore;
    if (warrantyPeriod) repair.warrantyPeriod = warrantyPeriod;
    if (notes) repair.notes = notes;

    repair.updatedAt = Date.now();
    await repair.save();
    res.json(repair);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAssignedRepairs, updateRepairStatus };
