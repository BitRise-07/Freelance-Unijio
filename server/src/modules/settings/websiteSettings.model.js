import mongoose, { Schema } from "mongoose";

const settingsSchema = new Schema(
  {
    businessName: String,
    businessEmail: String,
    businessPhone: String,
    whatsappNumber: String,
    address: String,
    socialLinks: Schema.Types.Mixed,
  },
  { timestamps: true },
);

export const WebsiteSettings =
  mongoose.models.WebsiteSettings ||
  mongoose.model("WebsiteSettings", settingsSchema);
