
import mongoose from "mongoose";

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI?.trim();

  if (!mongoURI) {
    throw new Error("MONGODB_URI is missing from server/.env");
  }

  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    console.log(
      `MongoDB connected successfully: ${mongoose.connection.host}`
    );

    return mongoose.connection;
  } catch (error) {
    // Do not log the URI because it may contain database credentials.
    console.error("MongoDB connection failed:", error.message);

    throw new Error(
      "Unable to connect to MongoDB. Check MONGODB_URI, database access permissions, and network access."
    );
  }
};

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB connection was disconnected.");
});

mongoose.connection.on("error", (error) => {
  console.error("MongoDB connection error:", error.message);
});

export default connectDB;
