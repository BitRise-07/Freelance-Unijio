import { Router } from "express";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { staffSchema } from "../validators/auth.js";
import { AdminUser, Enquiry } from "../models.js";
import { processPendingEmails } from "../notifications.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import { nextError } from "../utils/errors.js";
const router = Router();

router.get("/api/dashboard/summary", requireAuth, async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { assignedTo: req.user.id };
  const [total, statuses, byService] = await Promise.all([
    Enquiry.countDocuments(filter),
    Enquiry.aggregate([
      { $match: filter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Enquiry.aggregate([
      { $match: filter },
      { $group: { _id: "$serviceType", count: { $sum: 1 } } },
    ]),
  ]);
  const counts = { new: 0, pending: 0, contacted: 0, resolved: 0 };
  statuses.forEach((row) => {
    counts[row._id] = row.count;
  });
  res.json({ total, counts, byService });
});

router.get("/api/staff", requireAuth, async (req, res) => {
  const filter = { isActive: true };
  if (req.user.role === "counsellor") filter._id = req.user.id;
  if (req.user.role === "admin" && req.query.includeInactive === "true")
    delete filter.isActive;
  const items = await AdminUser.find(filter)
    .select("name email role isActive")
    .sort({ name: 1 })
    .lean();
  const counts = await Enquiry.aggregate([
    { $match: { assignedTo: { $in: items.map((person) => person._id) } } },
    { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
  ]);
  const workload = new Map(counts.map((row) => [String(row._id), row.count]));
  res.json({
    items: items.map((person) => ({
      ...person,
      assignedCount: workload.get(String(person._id)) || 0,
    })),
  });
});

router.post(
  "/api/staff",
  requireAuth,
  requireRoles("admin"),
  async (req, res) => {
    try {
      const input = staffSchema.parse(req.body);
      if (await AdminUser.findOne({ email: input.email.toLowerCase() }))
        return res
          .status(409)
          .json({ message: "An account with that email already exists." });
      const temporaryPassword = randomBytes(12).toString("base64url");
      const user = await AdminUser.create({
        name: input.name,
        email: input.email,
        passwordHash: await bcrypt.hash(temporaryPassword, 12),
        role: input.role,
      });
      res.status(201).json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        temporaryPassword,
      });
    } catch (error) {
      if (error instanceof z.ZodError)
        return res.status(400).json({ message: "Please check staff details." });
      nextError(res, error);
    }
  },
);

router.patch(
  "/api/staff/:id/active",
  requireAuth,
  requireRoles("admin"),
  async (req, res) => {
    const body = z.object({ isActive: z.boolean() }).safeParse(req.body);
    if (!body.success)
      return res.status(400).json({ message: "Choose an active state." });
    const user = await AdminUser.findByIdAndUpdate(
      req.params.id,
      { isActive: body.data.isActive },
      { new: true },
    ).select("name email role isActive");
    if (!user)
      return res.status(404).json({ message: "Staff account not found." });
    res.json(user);
  },
);

router.post(
  "/api/admin/notifications/retry",
  requireAuth,
  requireRoles("admin"),
  async (_req, res) => {
    await Enquiry.updateMany(
      { "emailNotifications.student.status": "failed" },
      {
        $set: {
          "emailNotifications.student.status": "pending",
          "emailNotifications.student.attempts": 0,
          "emailNotifications.student.lastError": "",
        },
      },
    );
    await Enquiry.updateMany(
      { "emailNotifications.staff.status": "failed" },
      {
        $set: {
          "emailNotifications.staff.status": "pending",
          "emailNotifications.staff.attempts": 0,
          "emailNotifications.staff.lastError": "",
        },
      },
    );
    await Enquiry.updateMany(
      { "emailNotifications.events.status": "failed" },
      {
        $set: {
          "emailNotifications.events.$[event].status": "pending",
          "emailNotifications.events.$[event].attempts": 0,
          "emailNotifications.events.$[event].lastError": "",
        },
      },
      { arrayFilters: [{ "event.status": "failed" }] },
    );
    void processPendingEmails();
    res.json({ ok: true });
  },
);

export default router;
