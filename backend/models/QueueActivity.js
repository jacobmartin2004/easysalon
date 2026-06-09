const mongoose = require("mongoose");

const queueActivitySchema = new mongoose.Schema(
  {
    salonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Salon",
      required: true,
      index: true,
    },
    barberName: {
      type: String,
      required: true,
      trim: true,
    },
    actionType: {
      type: String,
      enum: [
        "INCREASE_WAITING",
        "DECREASE_WAITING",
        "UPDATE_SHOP_STATUS",
        "UPDATE_AVAILABLE_BARBERS",
      ],
      required: true,
      index: true,
    },
    count: {
      type: Number,
      default: 0,
    },
    waitingCountAfterAction: {
      type: Number,
      default: 0,
    },
    shopStatus: {
      type: String,
      enum: ["OPEN", "CLOSED", "BUSY", null],
      default: null,
    },
    activityDate: {
      type: String,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("QueueActivity", queueActivitySchema);
