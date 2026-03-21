const mongoose = require('mongoose');

const repairJobSchema = new mongoose.Schema({
  deviceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  partnerId: { type: mongoose.Schema.Types.ObjectId, required: true },
  status: {
    type: String,
    enum: ['RECEIVED', 'REPAIRING', 'COMPLETED', 'FAILED'],
    default: 'RECEIVED'
  },
  repairCost: { type: Number, default: 0 },
  qualityScore: { type: Number, min: 0, max: 100 },
  warrantyPeriod: { type: Number, default: 6 }, // months
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('RepairJob', repairJobSchema);
