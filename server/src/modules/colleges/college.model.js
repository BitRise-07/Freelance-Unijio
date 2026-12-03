import mongoose, { Schema } from "mongoose";

const collegeSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    city: String,
    state: String,
    location: String,
    description: String,
    courses: [String],
    institutionType: { type: String, enum: ["government", "private", "other"] },
    website: String,
    images: [String],
    isPublished: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

export const College =
  mongoose.models.College || mongoose.model("College", collegeSchema);
