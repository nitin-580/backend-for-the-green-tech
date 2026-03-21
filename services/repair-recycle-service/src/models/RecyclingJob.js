const mongoose = require('mongoose');

const recyclingJobSchema = new mongoose.Schema({
  deviceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  centerId: { type: mongoose.Schema.Types.ObjectId, required: true },
  status: {
    type: String,
    enum: ['DISMANTLING', 'RECYCLED'],
    default: 'DISMANTLING'
  },
  materialRecovery: {
    plastic: { type: Number, default: 0 }, // kg
    gold: { type: Number, default: 0 }, // grams
    copper: { type: Number, default: 0 }, // kg
    lithium: { type: Number, default: 0 } // grams
  },
  environmentalImpact: {
    carbonSaved: { type: Number, default: 0 }, // kg CO2
    energySaved: { type: Number, default: 0 } // kWh
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('RecyclingJob', recyclingJobSchema);
