
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

const JWT_ISSUER = "automotive-garage";
const JWT_AUDIENCE = "automotive-admin";

const authMiddleware = async (req, res, next) => {
  const secret = process.env.JWT_SECRET;

  if (!secret?.trim()) {
    return res.status(500).json({
      success: false,
      message: "Authentication is not configured.",
    });
  }

  const authHeader = req.headers.authorization;

  if (typeof authHeader !== "string") {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  const parts = authHeader.trim().split(/\s+/);

  if (
    parts.length !== 2 ||
    parts[0].toLowerCase() !== "bearer" ||
    !parts[1]
  ) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  try {
    const decoded = jwt.verify(parts[1], secret, {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (
      !decoded ||
      typeof decoded !== "object" ||
      decoded.role !== "admin" ||
      typeof decoded.sub !== "string" ||
      !decoded.sub ||
      !Number.isInteger(decoded.tv) ||
      decoded.tv < 0 ||
      !Number.isInteger(decoded.exp) ||
      decoded.exp <= Math.floor(Date.now() / 1000)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    // Check that the admin exists and the token hasn't been revoked.
    const admin = await Admin.findById(decoded.sub)
      .select("+tokenVersion")
      .lean();

    if (
      !admin ||
      admin.role !== "admin" ||
      (admin.tokenVersion ?? 0) !== decoded.tv
    ) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    req.admin = {
      id: admin._id.toString(),
      username: admin.username,
      role: admin.role,
    };

    return next();
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.NotBeforeError
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    return next(error);
  }
};

export default authMiddleware;
  