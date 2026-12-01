
import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Service name is required."],
      trim: true,
      minlength: [2, "Service name must contain at least 2 characters."],
      maxlength: [100, "Service name cannot exceed 100 characters."],
    },

    description: {
      type: String,
      required: [true, "Service description is required."],
      trim: true,
      minlength: [10, "Description must contain at least 10 characters."],
      maxlength: [2000, "Description cannot exceed 2000 characters."],
    },

    price: {
      type: Number,
      required: [true, "Service price is required."],
      min: [0, "Price cannot be negative."],
      max: [10000000, "Price is too high."],
      validate: {
        validator: Number.isFinite,
        message: "Price must be a valid number.",
      },
    },

    icon: {
      type: String,
      trim: true,
      maxlength: [50, "Icon name cannot exceed 50 characters."],
      default: "wrench",
    },

    order: {
      type: Number,
      min: [0, "Order cannot be negative."],
      validate: {
        validator: Number.isInteger,
        message: "Order must be a whole number.",
      },
      default: 0,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: "throw",
  }
);

serviceSchema.index({ active: 1, order: 1 });

const Service = mongoose.model("Service", serviceSchema);

export default Service;
