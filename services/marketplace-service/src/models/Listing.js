const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  deviceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  title: { type: String, required: true },
  description: { type: String },
  priceReCoins: { type: Number, required: true },
  condition: { type: String },
  images: [{ type: String }],
  status: { type: String, enum: ['AVAILABLE', 'RESERVED', 'SOLD'], default: 'AVAILABLE' },
  sellerId: { type: mongoose.Schema.Types.ObjectId }, // Partner or Admin
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Listing', listingSchema);
