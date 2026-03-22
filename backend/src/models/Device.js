const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    brand: {
      type: String,
      required: true,
      trim: true
    },
    model: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      default: ""
    },
    declaredOwnerName: {
      type: String,
      default: ""
    },
    purchaseValue: {
      type: Number,
      default: 0
    },
    workingStatus: {
      type: String,
      enum: ["WORKING", "HAS_ISSUES", "NOT_WORKING"],
      default: "WORKING"
    },
    issues: {
      type: String,
      default: ""
    },
    reportedIssues: {
      type: [String],
      default: []
    },
    condition: {
      type: String,
      required: true,
      trim: true
    },
    notes: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["REVIEW_REQUIRED", "SUBMITTED", "ACCEPTED", "PICKED_UP", "VERIFIED", "REPAIR", "RECYCLED", "MARKETPLACE", "REJECTED"],
      default: "REVIEW_REQUIRED"
    },
    reward: {
      type: Number,
      default: 0
    },
    collectorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    city: {
      type: String,
      default: ""
    },
    location: {
      type: String,
      default: ""
    },
    deviceImagePath: {
      type: String,
      default: ""
    },
    purchaseProofPath: {
      type: String,
      default: ""
    },
    ocrValidated: {
      type: Boolean,
      default: false
    },
    ocrStatus: {
      type: String,
      enum: ["PENDING", "VALIDATED", "REVIEW_REQUIRED", "FAILED"],
      default: "PENDING"
    },
    extractedConsumerName: {
      type: String,
      default: ""
    },
    nameMatchStatus: {
      type: String,
      enum: ["PENDING", "MATCHED", "MISMATCH", "UNCONFIRMED"],
      default: "PENDING"
    },
    nameMatchReason: {
      type: String,
      default: ""
    },
    ocrData: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    fieldConfidence: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    checks: {
      type: [mongoose.Schema.Types.Mixed],
      default: []
    },
    needsManualReview: {
      type: Boolean,
      default: false
    },
    reviewReasons: {
      type: [String],
      default: []
    },
    billNumber: {
      type: String,
      default: ""
    },
    billDate: {
      type: String,
      default: ""
    },
    collectionMode: {
      type: String,
      default: ""
    },
    processingTrack: {
      type: String,
      default: ""
    },
    refurbishmentGrade: {
      type: String,
      default: ""
    },
    vendorName: {
      type: String,
      default: ""
    },
    recyclerName: {
      type: String,
      default: ""
    },
    oemPartner: {
      type: String,
      default: ""
    },
    recoinsEarned: {
      type: Number,
      default: 0
    },
    subtotal: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      default: 0
    },
    reportGeneratedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Device", deviceSchema);
