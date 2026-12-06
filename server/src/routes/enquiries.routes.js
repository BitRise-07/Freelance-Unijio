import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { enquirySchema } from "../validators/enquiry.js";
import {
  assignSchema,
  followUpSchema,
  noteSchema,
  statusSchema,
} from "../validators/enquiryActions.js";
import { AdminUser, Enquiry } from "../models.js";
import { schedulePendingEmails } from "../notifications.js";
import { canSee, requireAuth, requireRoles } from "../middleware/auth.js";
import { publicLimiter } from "../middleware/rateLimit.js";
import { escapeRegex, nextError } from "../utils/index.js";
import { formatIndiaDateTime, indiaCalendarYear } from "../utils/dateTime.js";
const router = Router();

router.post("/api/enquiries", publicLimiter, async (req, res) => {
  const idempotencyKey = req.get("idempotency-key");
  try {
    const input = enquirySchema.parse(req.body);
    if (idempotencyKey && idempotencyKey.length > 120)
      return res.status(400).json({ message: "Invalid request key." });
    if (idempotencyKey) {
      const existing = await Enquiry.findOne({ idempotencyKey }).select(
        "enquiryId",
      );
      if (existing)
        return res.status(200).json({
          enquiryId: existing.enquiryId,
          message: "Your enquiry has already been received.",
        });
    }
    const enquiryId =
      "UNI-" +
      indiaCalendarYear() +
      "-" +
      randomBytes(4).toString("hex").toUpperCase();
    const enquiry = await Enquiry.create({
      enquiryId,
      idempotencyKey: idempotencyKey || undefined,
      studentName: input.fullName,
      email: input.email.toLowerCase(),
      contactNumber: input.contactNumber,
      whatsappNumber: input.whatsappNumber || "",
      preferredContactMethod: input.preferredContactMethod || "phone",
      serviceType: input.serviceType,
      details: input,
      status: "new",
      emailNotifications: {
        student: { status: "pending", attempts: 0 },
        staff: {
          status: process.env.BUSINESS_EMAIL ? "pending" : "disabled",
          attempts: 0,
        },
      },
      activityHistory: [{ action: "Enquiry submitted", createdAt: new Date() }],
    });
    schedulePendingEmails();
    res.status(201).json({
      enquiryId: enquiry.enquiryId,
      message: "Your enquiry has been received.",
    });
  } catch (error) {
    if (error instanceof z.ZodError)
      return res.status(400).json({
        message: "Please check the submitted information.",
        errors: error.flatten().fieldErrors,
      });
    if (error?.code === 11000 && idempotencyKey) {
      const existing = await Enquiry.findOne({ idempotencyKey }).select(
        "enquiryId",
      );
      if (existing)
        return res.status(200).json({
          enquiryId: existing.enquiryId,
          message: "Your enquiry has already been received.",
        });
    }
    nextError(res, error);
  }
});

router.get("/api/enquiries", requireAuth, async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1),
    limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
  const filter = req.user.role === "admin" ? {} : { assignedTo: req.user.id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.serviceType) filter.serviceType = req.query.serviceType;
  if (req.query.assignedTo && req.user.role === "admin")
    filter.assignedTo = req.query.assignedTo;
  if (req.query.from || req.query.to)
    filter.createdAt = {
      ...(req.query.from ? { $gte: new Date(String(req.query.from)) } : {}),
      ...(req.query.to ? { $lte: new Date(String(req.query.to)) } : {}),
    };
  if (req.query.q) {
    const query = escapeRegex(String(req.query.q));
    filter.$or = [
      { studentName: { $regex: query, $options: "i" } },
      { email: { $regex: query, $options: "i" } },
      { enquiryId: { $regex: query, $options: "i" } },
    ];
  }
  const [items, total] = await Promise.all([
    Enquiry.find(filter)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-details -notes -activityHistory -emailNotifications"),
    Enquiry.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

router.get("/api/enquiries/:id", requireAuth, async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).populate(
    "assignedTo",
    "name email",
  );
  if (!enquiry) return res.status(404).json({ message: "Enquiry not found." });
  if (!canSee(req.user, enquiry))
    return res
      .status(403)
      .json({ message: "This enquiry is not assigned to your account." });
  res.json(enquiry);
});

router.patch("/api/enquiries/:id/status", requireAuth, async (req, res) => {
  try {
    const { status } = statusSchema.parse(req.body),
      enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry)
      return res.status(404).json({ message: "Enquiry not found." });
    if (!canSee(req.user, enquiry))
      return res
        .status(403)
        .json({ message: "This enquiry is not assigned to your account." });
    const oldStatus = enquiry.status;
    if (oldStatus !== status) {
      enquiry.status = status;
      enquiry.activityHistory.push({
        action: "Status changed from " + oldStatus + " to " + status,
        actor: req.user.id,
        actorName: req.user.name,
        createdAt: new Date(),
      });
      await enquiry.save();
      if (enquiry.email) await Enquiry.updateOne(
        { _id: enquiry._id },
        {
          $push: {
            "emailNotifications.events": {
              type: "status_update",
              recipientEmail: enquiry.email,
              recipientName: enquiry.studentName,
              subject: "Your Unijio enquiry status was updated",
              message: `The status of enquiry ${enquiry.enquiryId} changed from ${oldStatus} to ${status}. A counsellor will follow up if needed.`,
            },
          },
        },
      );
      if (enquiry.email) schedulePendingEmails();
    }
    res.json({ ok: true, status });
  } catch (error) {
    if (error instanceof z.ZodError)
      return res.status(400).json({ message: "Invalid status." });
    nextError(res, error);
  }
});

router.patch(
  "/api/enquiries/:id/assign",
  requireAuth,
  requireRoles("admin"),
  async (req, res) => {
    try {
      const { counsellorId } = assignSchema.parse(req.body),
        counsellor = counsellorId
          ? await AdminUser.findOne({
              _id: counsellorId,
              role: "counsellor",
              isActive: true,
            })
          : null,
        enquiry = await Enquiry.findById(req.params.id);
      if (!enquiry)
        return res.status(404).json({ message: "Enquiry not found." });
      if (counsellorId && !counsellor)
        return res
          .status(404)
          .json({ message: "Choose an active counsellor." });
      enquiry.assignedTo = counsellor?._id || null;
      enquiry.activityHistory.push({
        action: counsellor
          ? "Assigned to " + counsellor.name
          : "Unassigned from counsellor",
        actor: req.user.id,
        actorName: req.user.name,
        createdAt: new Date(),
        meta: { counsellorId: counsellorId || null },
      });
      await enquiry.save();
      if (counsellor)
        await Enquiry.updateOne(
          { _id: enquiry._id },
          {
            $push: {
              "emailNotifications.events": {
                type: "assignment",
                recipientEmail: counsellor.email,
                recipientName: counsellor.name,
                subject: "A new Unijio enquiry is assigned to you",
                message: `Enquiry ${enquiry.enquiryId} from ${enquiry.studentName} has been assigned to you. Sign in to the staff dashboard to review the student's requirements.`,
              },
            },
          },
        );
      schedulePendingEmails();
      res.json({ ok: true });
    } catch (error) {
      if (error instanceof z.ZodError)
        return res.status(400).json({ message: "Invalid assignment." });
      nextError(res, error);
    }
  },
);

router.patch("/api/enquiries/:id/follow-up", requireAuth, async (req, res) => {
  try {
    const { followUpAt } = followUpSchema.parse(req.body),
      enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry)
      return res.status(404).json({ message: "Enquiry not found." });
    if (!canSee(req.user, enquiry))
      return res
        .status(403)
        .json({ message: "This enquiry is not assigned to your account." });
    const scheduledAt = followUpAt ? new Date(followUpAt) : null;
    enquiry.followUpAt = scheduledAt;
    enquiry.followUpReminderQueuedAt = null;
    enquiry.followUpReminderSentAt = null;
    enquiry.emailNotifications.events = (
      enquiry.emailNotifications?.events || []
    ).filter((event) => event.type !== "follow_up" || event.status === "sent");
    enquiry.activityHistory.push({
      action: scheduledAt
        ? "Follow-up scheduled for " + formatIndiaDateTime(scheduledAt)
        : "Follow-up reminder cleared",
      actor: req.user.id,
      actorName: req.user.name,
      createdAt: new Date(),
    });
    await enquiry.save();
    schedulePendingEmails();
    res.json({ ok: true, followUpAt: scheduledAt });
  } catch (error) {
    if (error instanceof z.ZodError)
      return res
        .status(400)
        .json({ message: "Enter a valid follow-up date and time." });
    nextError(res, error);
  }
});

router.post("/api/enquiries/:id/notes", requireAuth, async (req, res) => {
  try {
    const { text } = noteSchema.parse(req.body),
      enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry)
      return res.status(404).json({ message: "Enquiry not found." });
    if (!canSee(req.user, enquiry))
      return res
        .status(403)
        .json({ message: "This enquiry is not assigned to your account." });
    enquiry.notes.push({
      author: req.user.id,
      authorName: req.user.name,
      text,
      createdAt: new Date(),
    });
    enquiry.activityHistory.push({
      action: "Internal note added",
      actor: req.user.id,
      actorName: req.user.name,
      createdAt: new Date(),
    });
    await enquiry.save();
    res.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError)
      return res.status(400).json({ message: "Enter a valid note." });
    nextError(res, error);
  }
});

export default router;
