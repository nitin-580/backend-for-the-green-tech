const mongoose = require("mongoose");

const blockchainEventSchema = new mongoose.Schema(
  {
    deviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      default: null
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    actorRole: {
      type: String,
      default: ""
    },
    eventType: {
      type: String,
      required: true
    },
    endpoint: {
      type: String,
      default: ""
    },
    blockchainStatus: {
      type: String,
      default: "QUEUED"
    },
    externalId: {
      type: String,
      default: ""
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    response: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    error: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("BlockchainEvent", blockchainEventSchema);
