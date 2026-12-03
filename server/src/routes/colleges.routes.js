import { Router } from "express";
import { z } from "zod";
import { College } from "../models.js";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import { escapeRegex, nextError } from "../utils/index.js";
const router = Router();
const collegeInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/i,
      "Use letters, numbers and hyphens for the URL.",
    ),
  city: z.string().trim().max(100).optional().default(""),
  state: z.string().trim().max(100).optional().default(""),
  location: z.string().trim().max(200).optional().default(""),
  description: z.string().trim().max(3000).optional().default(""),
  courses: z.array(z.string().trim().min(1).max(120)).max(100).default([]),
  institutionType: z.enum(["government", "private", "other"]).optional(),
  website: z.string().trim().url().optional().or(z.literal("")),
  images: z.array(z.string().url()).max(20).default([]),
  isPublished: z.boolean().default(false),
});

router.get("/api/colleges", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1),
    limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const filter = { isPublished: true };
  if (req.query.q)
    filter.name = { $regex: escapeRegex(String(req.query.q)), $options: "i" };
  if (req.query.city)
    filter.city = {
      $regex: escapeRegex(String(req.query.city)),
      $options: "i",
    };
  if (req.query.course)
    filter.courses = {
      $in: [new RegExp(escapeRegex(String(req.query.course)), "i")],
    };
  if (req.query.type) filter.institutionType = req.query.type;
  const [items, total] = await Promise.all([
    College.find(filter)
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-__v"),
    College.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

router.get(
  "/api/admin/colleges",
  requireAuth,
  requireRoles("admin"),
  async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1),
      limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const filter = {};
    if (req.query.q) {
      const query = escapeRegex(String(req.query.q));
      filter.$or = [
        { name: { $regex: query, $options: "i" } },
        { city: { $regex: query, $options: "i" } },
        { slug: { $regex: query, $options: "i" } },
      ];
    }
    const [items, total] = await Promise.all([
      College.find(filter)
        .sort({ updatedAt: -1, name: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-__v"),
      College.countDocuments(filter),
    ]);
    res.json({
      items,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  },
);

router.get("/api/colleges/:slug", async (req, res) => {
  const college = await College.findOne({
    slug: req.params.slug,
    isPublished: true,
  }).select("-__v");
  if (!college)
    return res.status(404).json({ message: "Institution not found." });
  res.json(college);
});

router.post(
  "/api/colleges",
  requireAuth,
  requireRoles("admin"),
  async (req, res) => {
    try {
      const input = collegeInputSchema.parse(req.body);
      res
        .status(201)
        .json(
          await College.create({ ...input, slug: input.slug.toLowerCase() }),
        );
    } catch (error) {
      if (error instanceof z.ZodError)
        return res
          .status(400)
          .json({ message: "Invalid institution details." });
      nextError(res, error);
    }
  },
);

router.patch(
  "/api/colleges/:id",
  requireAuth,
  requireRoles("admin"),
  async (req, res) => {
    const parsed = collegeInputSchema.partial().safeParse(req.body);
    if (!parsed.success || !Object.keys(parsed.data || {}).length)
      return res
        .status(400)
        .json({ message: "Provide valid institution details to update." });
    try {
      const input = {
        ...parsed.data,
        ...(parsed.data.slug ? { slug: parsed.data.slug.toLowerCase() } : {}),
      };
      const college = await College.findByIdAndUpdate(
        req.params.id,
        { $set: input },
        { new: true, runValidators: true },
      ).select("-__v");
      if (!college)
        return res.status(404).json({ message: "Institution not found." });
      res.json(college);
    } catch (error) {
      if (error?.code === 11000)
        return res
          .status(409)
          .json({ message: "That institution URL is already in use." });
      if (error instanceof z.ZodError)
        return res
          .status(400)
          .json({ message: "Invalid institution details." });
      nextError(res, error);
    }
  },
);

export default router;
