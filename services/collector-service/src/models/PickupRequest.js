const mongoose = require('mongoose');

const pickupRequestSchema = new mongoose.Schema({
  deviceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  collectorId: { type: mongoose.Schema.Types.ObjectId }, // Assigned collector
  
  status: {
    type: String,
    enum: ['PENDING', 'ASSIGNED', 'PICKED_UP', 'VERIFIED', 'SHIPPED', 'CANCELLED'],
    default: 'PENDING'
  },
  
  location: {
    address: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  
  scheduledDate: { type: Date },
  actualPickupDate: { type: Date },
  
  estimatedIncentive: { type: Number, default: 0 },
  actualIncentive: { type: Number, default: 0 },
  
  notes: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PickupRequest', pickupRequestSchema);
