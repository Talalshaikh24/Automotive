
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

// Render reverse proxy
app.set("trust proxy", 1);

// Environment
const isProduction = process.env.NODE_ENV === "production";

// Normalize and parse frontend URLs
const normalizeOrigin = (value) => {
  if (!value || typeof value !== "string") return null;

  try {
    const url = new URL(value.trim());

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    // An origin must not contain a path, query or fragment.
    if (
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      url.username ||
      url.password
    ) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
};

const parseOrigins = (value) =>
  (value || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

const allowedOrigins = [
  ...new Set([
    ...parseOrigins(process.env.CLIENT_URL),
    ...parseOrigins(process.env.ADMIN_URL),

    ...(isProduction
      ? []
      : [
          "http://localhost:5173",
          "http://localhost:5174",
        ]),
  ]),
];

if (
  isProduction &&
  (!process.env.CLIENT_URL || !process.env.ADMIN_URL)
) {
  throw new Error(
    "CLIENT_URL and ADMIN_URL must be configured in production."
  );
}

if (isProduction && allowedOrigins.length === 0) {
  throw new Error("No valid frontend origins configured.");
}

// CORS configuration
const corsOptions = {
  origin(origin, callback) {
    const normalizedOrigin = normalizeOrigin(origin);

    const isAllowed =
      !origin || allowedOrigins.includes(normalizedOrigin);

    console.log("Incoming Origin:", origin || "No origin");
    console.log("Normalized Origin:", normalizedOrigin);
    console.log("Origin Allowed:", isAllowed);

    if (isAllowed) {
      return callback(null, true);
    }

    console.warn("CORS rejected origin:", origin);

    return callback(new Error("Origin not allowed by CORS."));
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  credentials: false,
  optionsSuccessStatus: 204,
};

// Register CORS before all API routes and rate limiting.
app.use(cors(corsOptions));

// Explicit preflight handling
app.options(/.*/, cors(corsOptions));

// Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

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

// API rate limiting
app.use("/api", apiLimiter);

// Authentication rate limiting
app.use("/api/admin/login", authLimiter);
app.use("/api/admin/forgot-password", authLimiter);
app.use("/api/admin/reset-password", authLimiter);

// API routes
app.use("/api/services", serviceRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/admin", adminRoutes);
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

  console.error("API error:", error?.message || error);

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
});

// Start server
async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing.");
  }

  if (!process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL is missing.");
  }

  if (isProduction && !process.env.ADMIN_URL) {
    throw new Error("ADMIN_URL is missing.");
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

  console.log("--------------------------------");
  console.log("Automotive Garage API started");
  console.log("Environment:", process.env.NODE_ENV || "development");
  console.log("Port:", port);
  console.log("Allowed frontend origins:", allowedOrigins);
  console.log("--------------------------------");
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
