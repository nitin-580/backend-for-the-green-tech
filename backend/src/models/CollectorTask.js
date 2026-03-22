const mongoose = require("mongoose");

const collectorTaskSchema = new mongoose.Schema(
  {
    deviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true
    },
    collectorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: ["ASSIGNED", "ACCEPTED", "PICKED_UP", "VERIFIED", "REJECTED"],
      default: "ASSIGNED"
    },
    inspectionCondition: {
      type: String,
      default: ""
    },
    finalReward: {
      type: Number,
      default: 0
    },
    platformCommission: {
      type: Number,
      default: 0
    },
    outcome: {
      type: String,
      enum: ["BUY_FOR_SELF", "MARKETPLACE", "RECYCLE"],
      default: undefined
    },
    rewardIssued: {
      type: Boolean,
      default: false
    },
    rewardPoints: {
      type: Number,
      default: 0
    },
    rewardStatus: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED", "SKIPPED"],
      default: "PENDING"
    },
    rewardReferenceId: {
      type: String,
      default: ""
    },
    rewardPayload: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("CollectorTask", collectorTaskSchema);
