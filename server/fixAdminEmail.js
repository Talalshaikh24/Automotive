
import "dotenv/config";
import mongoose from "mongoose";
import Admin from "./models/Admin.js";

async function fixAdminEmail() {
  try {
    const recoveryEmail = process.env.ADMIN_RECOVERY_EMAIL
      ?.trim()
      .toLowerCase();

    if (!recoveryEmail) {
      throw new Error("ADMIN_RECOVERY_EMAIL is missing from server/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const admin = await Admin.findOne({ username: "admin" })
      .select("+passwordHash");

    if (!admin) {
      throw new Error("Admin account with username 'admin' was not found.");
    }

    if (admin.email?.toLowerCase() === recoveryEmail) {
      console.log("Admin email is already correct. No changes made.");
      return;
    }

    const existing = await Admin.findOne({
      email: recoveryEmail,
      _id: { $ne: admin._id },
    });

    if (existing) {
      throw new Error("Another account already uses the recovery email.");
    }

    admin.email = recoveryEmail;
    await admin.save();

    console.log("Admin email updated successfully.");
    console.log("Username:", admin.username);
    console.log("Password hash preserved:", Boolean(admin.passwordHash));
  } catch (error) {
    console.error("Could not update admin email:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

await fixAdminEmail();
