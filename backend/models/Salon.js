const mongoose = require("mongoose");

const salonSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    salonName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
      match: /^\d{6}$/,
      index: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    localArea: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["OPEN", "CLOSED", "BUSY"],
      default: "OPEN",
    },
    availableBarbers: {
      type: Number,
      min: 1,
      default: 1,
    },
    barberNames: {
      type: [String],
      default: [],
      validate: {
        validator(value) {
          return value.every((item) => typeof item === "string" && item.trim().length > 0);
        },
        message: "Barber names must be non-empty strings.",
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Salon", salonSchema);
