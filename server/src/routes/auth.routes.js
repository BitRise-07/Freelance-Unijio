import { Router } from "express";
import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { loginSchema } from "../validators/auth.js";
import { AdminUser } from "../models.js";
import { cookieOptions, requireAuth, secret } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { nextError } from "../utils/errors.js";
const router = Router();

router.get("/api/auth/csrf", (_req, res) => {
  const token = randomBytes(24).toString("hex");
  res.cookie("unijio_csrf", token, { ...cookieOptions, httpOnly: false });
  res.json({ ok: true });
});

router.post("/api/auth/login", loginLimiter, async (req, res) => {
  try {
    const input = loginSchema.parse(req.body);
    const user = await AdminUser.findOne({
      email: input.email.toLowerCase(),
      isActive: true,
    });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash)))
      return res
        .status(401)
        .json({ message: "Email or password is incorrect." });
    const token = jwt.sign({ id: String(user._id) }, secret(), {
      expiresIn: "8h",
    });
    res.cookie("unijio_session", token, {
      ...cookieOptions,
      maxAge: 8 * 60 * 60 * 1000,
    });
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError)
      return res.status(400).json({
        message: "Please check your sign-in details.",
        errors: error.flatten().fieldErrors,
      });
    res.status(500).json({ message: "Could not sign in." });
  }
});

router.post("/api/auth/logout", requireAuth, (_req, res) => {
  res.clearCookie("unijio_session", cookieOptions);
  res.json({ ok: true });
});

router.get("/api/auth/me", requireAuth, (req, res) =>
  res.json({ user: req.user }),
);

export default router;
