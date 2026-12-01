
import "dotenv/config";
import mongoose from "mongoose";
import Service from "./models/Service.js";

const services = [
  {
    name: "General Car Service",
    description: "Routine maintenance and complete vehicle inspection.",
    price: 999,
    icon: "wrench",
  },
  {
    name: "Engine Repair",
    description: "Engine diagnostics, troubleshooting and repairs.",
    price: 2499,
    icon: "settings",
  },
  {
    name: "Oil Change",
    description: "Engine oil replacement and filter inspection.",
    price: 799,
    icon: "droplets",
  },
  {
    name: "Brake & Suspension",
    description: "Brake inspection, repairs and suspension care.",
    price: 1499,
    icon: "disc",
  },
  {
    name: "Car AC Repair",
    description: "AC inspection, cooling diagnosis and servicing.",
    price: 999,
    icon: "snowflake",
  },
  {
    name: "Denting & Painting",
    description: "Bodywork, scratch repair and paint restoration.",
    price: 1999,
    icon: "paintbrush",
  },
  {
    name: "Wheel Alignment",
    description: "Wheel alignment and balancing for smoother driving.",
    price: 699,
    icon: "circle-gauge",
  },
  {
    name: "Battery & Electrical",
    description: "Battery checks and electrical troubleshooting.",
    price: 499,
    icon: "zap",
  },
  {
    name: "Car Washing",
    description: "Exterior wash to remove dirt and road grime.",
    price: 299,
    icon: "car-front",
  },
  {
    name: "Interior & Exterior Detailing",
    description: "Deep cleaning for your car inside and out.",
    price: 1499,
    icon: "sparkles",
  },
  {
    name: "Car Polishing",
    description: "Paint polishing to enhance gloss and finish.",
    price: 999,
    icon: "sun",
  },
  {
    name: "Ceramic Coating",
    description: "Paint protection with a premium glossy finish.",
    price: 4999,
    icon: "shield-check",
  },
].map((service, index) => ({
  ...service,
  order: index + 1,
  active: true,
}));

async function seedServices() {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI?.trim()) {
      throw new Error("MONGODB_URI is missing from server/.env");
    }

    // Catch duplicate names in this seed list before writing to MongoDB.
    const names = services.map((service) => service.name.toLowerCase());

    if (new Set(names).size !== names.length) {
      throw new Error("Duplicate service names found in the seed list.");
    }

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    console.log("MongoDB connected for service seeding.");

    let insertedCount = 0;
    let existingCount = 0;

    for (const service of services) {
      const result = await Service.updateOne(
        { name: service.name },
        { $setOnInsert: service },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount > 0) {
        insertedCount++;
      } else {
        existingCount++;
      }
    }

    console.log(`Services checked: ${services.length}`);
    console.log(`New services inserted: ${insertedCount}`);
    console.log(`Existing services unchanged: ${existingCount}`);
    console.log("Service seeding completed successfully.");
  } catch (error) {
    console.error("Service seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      try {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
      } catch (disconnectError) {
        console.error(
          "Failed to close MongoDB connection:",
          disconnectError.message
        );
        process.exitCode = 1;
      }
    }
  }
}

seedServices();
    