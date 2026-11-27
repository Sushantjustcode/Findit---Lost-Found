const mongoose = require("mongoose");
const { STATUS } = require("./constants");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      unique: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    icon: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    status: { type: String, enum: STATUS },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.models.category || mongoose.model("category", categorySchema);
