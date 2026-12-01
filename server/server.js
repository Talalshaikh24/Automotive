import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createServer } from "node:http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import testimonialRoutes from "./routes/testimonialRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

const app = express();
const httpServer = createServer(app);

// Basic security
app.disable("x-powered-by");
app.use(helmet());

// Configure only if your hosting uses one trusted reverse proxy.
app.set("trust proxy", 1);

// Environment configuration
const isProduction = process.env.NODE_ENV === "production";

const parseOrigins = (value) =>
  (value || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const allowedOrigins = [
  ...(process.env.CLIENT_URL
    ? parseOrigins(process.env.CLIENT_URL)
    : isProduction
      ? []
      : ["http://localhost:5173"]),
  ...(process.env.ADMIN_URL
    ? parseOrigins(process.env.ADMIN_URL)
    : isProduction
      ? []
      : ["http://localhost:5174"]),
];

if (isProduction && (!process.env.CLIENT_URL || !process.env.ADMIN_URL)) {
  throw new Error(
    "CLIENT_URL and ADMIN_URL must be configured in production."
  );
}

// CORS configuration
const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS."));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false,
};

app.use(cors(corsOptions));

// Socket.IO configuration
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("Client connected for live updates:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Request body limits
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

// Admin authentication rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

// Health endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Automotive Garage API is running",
  });
});

// Apply general rate limiting to API requests
app.use("/api", apiLimiter);

// Apply stricter limits to admin authentication endpoints
app.use("/api/admin/login", authLimiter);
app.use("/api/admin/forgot-password", authLimiter);
app.use("/api/admin/reset-password", authLimiter);

// API routes
app.use("/api/services", serviceRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/admin", adminRoutes);

// Contact information only — no contact form or message submission.
app.use("/api/contact", contactRoutes);

// Unknown API endpoint
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// Global error handler
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error?.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body is too large.",
    });
  }

  if (error?.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
  }

  if (
    error?.name === "ValidationError" ||
    error?.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: "The submitted data is invalid.",
    });
  }

  if (error?.message === "Origin not allowed by CORS.") {
    return res.status(403).json({
      success: false,
      message: "This origin is not allowed.",
    });
  }

  console.error("API error:", error?.message || "Unknown error");

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
});

// Start server
async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from server/.env");
  }

  if (!process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL is missing from server/.env");
  }

  if (isProduction && !process.env.ADMIN_URL) {
    throw new Error("ADMIN_URL is missing from production configuration.");
  }

  const port = Number(process.env.PORT || 5000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port number.");
  }

  await connectDB();

  await new Promise((resolve, reject) => {
    httpServer.once("error", reject);

    httpServer.listen(port, () => {
      httpServer.removeListener("error", reject);
      resolve();
    });
  });

  console.log(`Server running on port ${port}`);
  console.log("Environment:", process.env.NODE_ENV || "development");
  console.log("Allowed frontend origins:", allowedOrigins);
  console.log("API rate limiting enabled.");
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});