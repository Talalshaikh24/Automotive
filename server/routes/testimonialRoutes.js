
import express from "express";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import Testimonial from "../models/Testimonial.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const reviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many review submissions. Please try again later.",
  },
});

function notifyTestimonialsUpdated(req) {
  const io = req.app.get("io");

  if (io) {
    io.emit("testimonials:updated");
  }
}

// GET /api/testimonials?page=1&limit=6&sort=newest
// Public: return published reviews and overall rating statistics.
router.get("/", async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 12);
    const sort = req.query.sort ?? "newest";

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 12
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 12.",
      });
    }

    const sortOptions = {
      newest: { createdAt: -1, _id: -1 },
      oldest: { createdAt: 1, _id: 1 },
      highest: { rating: -1, createdAt: -1, _id: -1 },
      lowest: { rating: 1, createdAt: -1, _id: -1 },
    };

    if (!Object.hasOwn(sortOptions, sort)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option.",
      });
    }

    const filter = { approved: true };

    const [total, ratingStats, testimonials] = await Promise.all([
      Testimonial.countDocuments(filter),

      Testimonial.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
            totalRatings: { $sum: 1 },
            ratings: { $push: "$rating" },
          },
        },
        {
          $project: {
            _id: 0,
            averageRating: { $round: ["$averageRating", 1] },
            totalRatings: 1,
            ratings: 1,
          },
        },
      ]),

      (async () => {
        const offset = (page - 1) * limit;

        return Testimonial.find(filter)
          .select("name rating message createdAt")
          .sort(sortOptions[sort])
          .skip(offset)
          .limit(limit)
          .lean();
      })(),
    ]);

    const totalPages = Math.ceil(total / limit);

    if (total > 0 && page > totalPages) {
      return res.status(400).json({
        success: false,
        message: "Requested page is outside the available results.",
        pagination: { page, limit, total, totalPages },
      });
    }

    const stats = ratingStats[0];
    const starBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    if (stats?.ratings) {
      for (const rating of stats.ratings) {
        if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
          starBreakdown[rating] += 1;
        }
      }
    }

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      count: total,
      testimonials,
      ratingSummary: {
        averageRating: stats?.averageRating ?? 0,
        totalRatings: stats?.totalRatings ?? 0,
        starBreakdown,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/testimonials
// Public: automatically publish new reviews.
router.post("/", reviewLimiter, async (req, res, next) => {
  try {
    const name =
      typeof req.body?.name === "string" ? req.body.name.trim() : "";

    const message =
      typeof req.body?.message === "string"
        ? req.body.message.trim()
        : "";

    const rating = req.body?.rating;

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters.",
      });
    }

    if (message.length < 10 || message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Review must be between 10 and 1000 characters.",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5.",
      });
    }

    const testimonial = await Testimonial.create({
      name,
      rating,
      message,
      approved: true,
    });

    notifyTestimonialsUpdated(req);

    return res.status(201).json({
      success: true,
      message: "Thank you! Your review has been published successfully.",
      testimonial: {
        _id: testimonial._id,
        name: testimonial.name,
        rating: testimonial.rating,
        message: testimonial.message,
        approved: testimonial.approved,
        createdAt: testimonial.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// All routes below require admin authentication.
router.use(authMiddleware);

// GET /api/testimonials/admin/all
router.get("/admin/all", async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find()
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      count: testimonials.length,
      testimonials,
    });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/testimonials/:id/approval
router.patch("/:id/approval", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { approved } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID.",
      });
    }

    if (typeof approved !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Approved must be true or false.",
      });
    }

    const testimonial = await Testimonial.findByIdAndUpdate(
      id,
      { $set: { approved } },
      { new: true, runValidators: true }
    );

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found.",
      });
    }

    notifyTestimonialsUpdated(req);

    return res.status(200).json({
      success: true,
      message: approved
        ? "Testimonial published successfully."
        : "Testimonial unpublished successfully.",
      testimonial,
    });
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/testimonials/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimonial ID.",
      });
    }

    const testimonial = await Testimonial.findByIdAndDelete(id);

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: "Testimonial not found.",
      });
    }

    notifyTestimonialsUpdated(req);

    return res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully.",
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
