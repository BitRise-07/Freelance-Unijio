import mongoose, { Schema } from "mongoose";

const emailEventSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["assignment", "status_update", "follow_up"],
      required: true,
    },
    recipientEmail: { type: String, required: true },
    recipientName: String,
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
    },
    attempts: { type: Number, default: 0 },
    lastError: String,
    deliveredAt: Date,
  },
  { timestamps: true },
);

const enquirySchema = new Schema(
  {
    enquiryId: { type: String, required: true, unique: true, index: true },
    idempotencyKey: { type: String, unique: true, sparse: true, select: false },
    studentName: { type: String, required: true },
    email: { type: String, required: true, index: true },
    contactNumber: { type: String, required: true },
    whatsappNumber: { type: String, required: true },
    preferredContactMethod: { type: String, required: true },
    serviceType: { type: String, required: true, index: true },
    details: { type: Schema.Types.Mixed, required: true },
    followUpAt: { type: Date, default: null },
    followUpReminderQueuedAt: { type: Date, default: null },
    followUpReminderSentAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["new", "pending", "contacted", "resolved"],
      default: "new",
      index: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "AdminUser",
      default: null,
      index: true,
    },
    notes: [
      {
        author: { type: Schema.Types.ObjectId, ref: "AdminUser" },
        authorName: String,
        text: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    activityHistory: [
      {
        action: String,
        actor: { type: Schema.Types.ObjectId, ref: "AdminUser" },
        actorName: String,
        createdAt: { type: Date, default: Date.now },
        meta: Schema.Types.Mixed,
      },
    ],
    emailNotifications: {
      student: {
        status: { type: String, default: "pending" },
        attempts: { type: Number, default: 0 },
        lastError: String,
        deliveredAt: Date,
      },
      staff: {
        status: { type: String, default: "pending" },
        attempts: { type: Number, default: 0 },
        lastError: String,
        deliveredAt: Date,
      },
      events: { type: [emailEventSchema], default: [] },
    },
  },
  { timestamps: true },
);

enquirySchema.index({ createdAt: -1 });
export const Enquiry =
  mongoose.models.Enquiry || mongoose.model("Enquiry", enquirySchema);
