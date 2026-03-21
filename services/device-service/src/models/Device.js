const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceType: { type: String, required: true }, // e.g., Smartphone, Laptop
  brand: { type: String, required: true },
  model: { type: String, required: true },
  imei: { type: String, unique: true },
  serialNumber: { type: String },
  condition: { type: String }, // Provided by User or AI
  images: [{ type: String }], // S3 URLs
  video: { type: String }, // S3 URL
  proofOfPurchase: { type: String }, // S3 URL
  
  status: { 
    type: String, 
    enum: [
      'SUBMITTED', 
      'AI_EVALUATED', 
      'APPROVED', 
      'PICKUP_ASSIGNED', 
      'COLLECTED', 
      'SENT_TO_PARTNER', 
      'REFURBISHED', 
      'RECYCLED', 
      'LISTED', 
      'SOLD'
    ], 
    default: 'SUBMITTED' 
  },
  
  estimatedValue: { type: Number, default: 0 },
  reCoinsAwarded: { type: Number, default: 0 },
  blockchainId: { type: String, unique: true }, // Deterministic hash
  
  trackingLogs: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    message: String,
    updatedBy: mongoose.Schema.Types.ObjectId
  }],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Middleware to generate blockchain-ready ID if not present
deviceSchema.pre('save', function(next) {
  if (!this.blockchainId) {
    this.blockchainId = 'EW-' + new mongoose.Types.ObjectId().toString().toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Device', deviceSchema);
