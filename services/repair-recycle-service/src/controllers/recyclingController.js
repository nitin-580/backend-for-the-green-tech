const RecyclingJob = require('../models/RecyclingJob');

const getAssignedRecycling = async (req, res) => {
  try {
    const recycling = await RecyclingJob.find({ centerId: req.user.id });
    res.json(recycling);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateRecyclingImpact = async (req, res) => {
  try {
    const { status, materialRecovery, environmentalImpact } = req.body;
    const job = await RecyclingJob.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Recycling job not found' });

    if (status) job.status = status;
    if (materialRecovery) job.materialRecovery = { ...job.materialRecovery, ...materialRecovery };
    if (environmentalImpact) job.environmentalImpact = { ...job.environmentalImpact, ...environmentalImpact };

    job.updatedAt = Date.now();
    await job.save();
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAssignedRecycling, updateRecyclingImpact };
