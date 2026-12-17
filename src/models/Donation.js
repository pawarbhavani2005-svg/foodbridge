const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.1
    },
    unit: {
      type: String,
      required: true,
      enum: ["servings", "kg", "boxes", "items"]
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true
    },
    pickupAddress: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: ["available", "claimed", "completed", "cancelled", "expired"],
      default: "available",
      index: true
    }
  },
  { timestamps: true }
);

donationSchema.index({ city: 1, status: 1, expiresAt: 1 });

module.exports = mongoose.model("Donation", donationSchema);
