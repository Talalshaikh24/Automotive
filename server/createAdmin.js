
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import connectDB from "../config/db.js";
import Admin from "../models/Admin.js";

const rl = createInterface({
  input: stdin,
  output: stdout,
});

async function createAdmin() {
  try {
    const username = (await rl.question("Admin username: "))
      .trim()
      .toLowerCase();

    const email = (await rl.question("Admin email: "))
      .trim()
      .toLowerCase();

    const recoveryEmail = process.env.ADMIN_RECOVERY_EMAIL
      ?.trim()
      .toLowerCase();

    const password = await rl.question(
      "Admin password (minimum 12 characters; input is visible): "
    );

    // Validate username
    if (!/^[a-z0-9_-]{3,50}$/.test(username)) {
      throw new Error(
        "Username must be 3–50 characters using letters, numbers, _ or -."
      );
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Please enter a valid admin email address.");
    }

    // Ensure password recovery uses the correct email
    if (!recoveryEmail) {
      throw new Error(
        "ADMIN_RECOVERY_EMAIL is missing from server/.env."
      );
    }

    if (email !== recoveryEmail) {
      throw new Error(
        "Admin email must match ADMIN_RECOVERY_EMAIL in server/.env."
      );
    }

    // Validate password
    if (password.length < 12 || password.length > 128) {
      throw new Error(
        "Password must be between 12 and 128 characters."
      );
    }

    await connectDB();

    // Prevent duplicate username or email
    const existingAdmin = await Admin.findOne({
      $or: [{ username }, { email }],
    });

    if (existingAdmin) {
      throw new Error(
        "An admin with this username or email already exists."
      );
    }

    // Hash password before storing it
    const passwordHash = await bcrypt.hash(password, 12);

    await Admin.create({
      username,
      email,
      passwordHash,
      role: "admin",
    });

    console.log("Admin account created successfully.");
    console.log(`Username: ${username}`);
    console.log(`Recovery email: ${email}`);
  } finally {
    rl.close();
    await mongoose.disconnect().catch(() => {});
  }
}

createAdmin().catch((error) => {
  console.error("Admin setup failed:", error.message);
  process.exitCode = 1;
});
