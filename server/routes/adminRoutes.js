
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";

import Admin from "../models/Admin.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const JWT_ISSUER = "automotive-garage";
const JWT_AUDIENCE = "automotive-admin";

// ADMIN LOGIN
// Accepts the admin username or configured recovery email.
router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body ?? {};

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      username.length > 254 ||
      password.length === 0 ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email/username and password.",
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret?.trim()) {
      console.error("JWT_SECRET is not configured.");

      return res.status(500).json({
        success: false,
        message: "Authentication is not configured.",
      });
    }

    const loginId = username.trim().toLowerCase();
    const recoveryEmail = process.env.ADMIN_RECOVERY_EMAIL
      ?.trim()
      .toLowerCase();

    const query =
      recoveryEmail && loginId === recoveryEmail
        ? { email: recoveryEmail, role: "admin" }
        : { username: loginId, role: "admin" };

    const admin = await Admin.findOne(query).select(
      "+passwordHash +tokenVersion"
    );

    if (
      !admin ||
      !(await bcrypt.compare(password, admin.passwordHash))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email/username or password.",
      });
    }

    const token = jwt.sign(
      {
        role: "admin",
        tv: admin.tokenVersion ?? 0,
      },
      secret,
      {
        subject: admin._id.toString(),
        expiresIn: "2h",
        algorithm: "HS256",
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        role: admin.role,
      },
    });
  } catch (error) {
    return next(error);
  }
});

// PASSWORD RECOVERY
router.post("/forgot-password", async (req, res, next) => {
  try {
    const {
      email,
      secretKey,
      newPassword,
      confirmPassword,
    } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof secretKey !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      email.length > 254 ||
      secretKey.length === 0 ||
      secretKey.length > 512 ||
      newPassword.length < 12 ||
      newPassword.length > 128 ||
      confirmPassword.length < 12 ||
      confirmPassword.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Enter valid recovery details and a password of 12–128 characters.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const recoveryEmail = process.env.ADMIN_RECOVERY_EMAIL
      ?.trim()
      .toLowerCase();

    const configuredKey = process.env.ADMIN_RECOVERY_KEY;

    if (!recoveryEmail || !configuredKey) {
      console.error("Admin password recovery is not configured.");

      return res.status(500).json({
        success: false,
        message: "Password recovery is not configured.",
      });
    }

    const suppliedEmail = email.trim().toLowerCase();

    const suppliedBuffer = Buffer.from(secretKey, "utf8");
    const configuredBuffer = Buffer.from(configuredKey, "utf8");

    const emailMatches = suppliedEmail === recoveryEmail;

    const keyMatches =
      suppliedBuffer.length === configuredBuffer.length &&
      crypto.timingSafeEqual(suppliedBuffer, configuredBuffer);

    if (!emailMatches || !keyMatches) {
      return res.status(400).json({
        success: false,
        message: "Invalid recovery details.",
      });
    }

    const admin = await Admin.findOne({
      email: recoveryEmail,
      role: "admin",
    }).select("_id");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    const updatedAdmin = await Admin.findOneAndUpdate(
      {
        _id: admin._id,
        role: "admin",
      },
      {
        $set: { passwordHash },
        $inc: { tokenVersion: 1 },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("_id");

    if (!updatedAdmin) {
      return res.status(500).json({
        success: false,
        message: "Password reset failed. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    return next(error);
  }
});

// VERIFY ADMIN TOKEN
router.get("/me", authMiddleware, async (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.admin,
  });
});

export default router;
