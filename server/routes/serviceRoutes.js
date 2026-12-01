
import express from "express";
import mongoose from "mongoose";

import Service from "../models/Service.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const allowedFields = [
  "name",
  "description",
  "price",
  "icon",
  "order",
  "active",
];

function validateServiceData(data, { partial = false } = {}) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Request body must be a valid object.";
  }

  const fields = partial
    ? allowedFields.filter((field) =>
        Object.prototype.hasOwnProperty.call(data, field)
      )
    : ["name", "description", "price"];

  if (partial && fields.length === 0) {
    return "Provide at least one field to update.";
  }

  for (const field of fields) {
    const value = data[field];

    switch (field) {
      case "name":
        if (
          typeof value !== "string" ||
          value.trim().length < 2 ||
          value.trim().length > 100
        ) {
          return "Service name must be between 2 and 100 characters.";
        }
        break;

      case "description":
        if (
          typeof value !== "string" ||
          value.trim().length < 10 ||
          value.trim().length > 2000
        ) {
          return "Description must be between 10 and 2000 characters.";
        }
        break;

      case "price":
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0 ||
          value > 10000000
        ) {
          return "Price must be a valid number between 0 and 10000000.";
        }
        break;

      case "icon":
        if (
          typeof value !== "string" ||
          value.trim().length < 1 ||
          value.trim().length > 50
        ) {
          return "Icon must be a non-empty string of at most 50 characters.";
        }
        break;

      case "order":
        if (
          typeof value !== "number" ||
          !Number.isInteger(value) ||
          value < 0
        ) {
          return "Display order must be a non-negative integer.";
        }
        break;

      case "active":
        if (typeof value !== "boolean") {
          return "Active must be true or false.";
        }
        break;

      default:
        return "An unsupported field was provided.";
    }
  }

  if (!partial) {
    for (const field of ["name", "description", "price"]) {
      if (!Object.prototype.hasOwnProperty.call(data, field)) {
        return `The ${field} field is required.`;
      }
    }
  }

  const extraFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field)
  );

  if (extraFields.length > 0) {
    return "Request contains unsupported fields.";
  }

  return null;
}

// GET /api/services
// Public: return active services only.
router.get("/", async (req, res, next) => {
  try {
    const services = await Service.find({ active: true })
      .select("name description price icon order")
      .sort({ order: 1, name: 1 })
      .lean();

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    return next(error);
  }
});

// All routes below this point require admin authentication.
router.use(authMiddleware);

// GET /api/services/admin/all
// Admin: return active and inactive services.
router.get("/admin/all", async (req, res, next) => {
  try {
    const services = await Service.find({})
      .select("name description price icon order active createdAt updatedAt")
      .sort({ order: 1, name: 1 })
      .lean();

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/services
// Admin: create a service.
router.post("/", async (req, res, next) => {
  try {
    const validationError = validateServiceData(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { name, description, price, icon, order, active } = req.body;

    const service = await Service.create({
      name: name.trim(),
      description: description.trim(),
      price,
      ...(icon !== undefined && { icon: icon.trim() }),
      ...(order !== undefined && { order }),
      ...(active !== undefined && { active }),
    });

    return res.status(201).json({
      success: true,
      message: "Service created successfully.",
      service,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A service with this unique value already exists.",
      });
    }

    return next(error);
  }
});

// PUT /api/services/:id
// Admin: update a service.
router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const validationError = validateServiceData(req.body, {
      partial: true,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        const value = req.body[field];

        updates[field] =
          typeof value === "string" &&
          ["name", "description", "icon"].includes(field)
            ? value.trim()
            : value;
      }
    }

    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
        context: "query",
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      service,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A service with this unique value already exists.",
      });
    }

    return next(error);
  }
});

// DELETE /api/services/:id
// Admin: permanently delete a service.
router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findByIdAndDelete(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully.",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A service with this unique value already exists.",
      });
    }

    return next(error);
  }
});

export default router;
