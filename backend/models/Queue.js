const mongoose = require("mongoose");

const queueSchema = new mongoose.Schema(
  {
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Salon",
      required: true,
      index: true,
    },
    tokenNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["WAITING", "IN_PROGRESS", "COMPLETED"],
      default: "WAITING",
      index: true,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

queueSchema.index({ salonId: 1, tokenNumber: 1 }, { unique: true });

module.exports = mongoose.model("Queue", queueSchema);
