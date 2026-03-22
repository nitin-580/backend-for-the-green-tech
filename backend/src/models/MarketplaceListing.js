const mongoose = require("mongoose");

const marketplaceListingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    deviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      default: null
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    pointsRequired: {
      type: Number,
      required: true,
      default: 0
    },
    price: {
      type: Number,
      default: 0
    },
    type: {
      type: String,
      enum: ["REWARD", "DEVICE"],
      required: true
    },
    status: {
      type: String,
      enum: ["ACTIVE", "REDEEMED", "ARCHIVED"],
      default: "ACTIVE"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("MarketplaceListing", marketplaceListingSchema);
