const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    userCode: {
      type: String,
      unique: true
    },

    firstName: {
      type: String,
      required: true,
      trim: true
    },

    lastName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    role: {
      type: String,
      enum: ["ADMIN", "USER"],
      default: "USER"
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE"
    },

    currency: {
      type: String,
      default: "INR"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", userSchema);
