import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { AdminUser } from "./modules/auth/user.model.js";

async function seedAdmin() {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error(
      "Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.",
    );
  }
  if (ADMIN_PASSWORD.length < 12)
    throw new Error("ADMIN_PASSWORD must be at least 12 characters.");

  await mongoose.connect(MONGODB_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();
  if (await AdminUser.findOne({ email })) {
    console.log("Staff account already exists:", email);
    await mongoose.disconnect();
    return;
  }

  await AdminUser.create({
    name: ADMIN_NAME || "Unijio Admin",
    email,
    passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12),
    role: "admin",
    isActive: true,
  });
  console.log("Administrator created:", email);
  await mongoose.disconnect();
}

seedAdmin().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
