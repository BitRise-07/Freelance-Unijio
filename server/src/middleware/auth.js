import jwt from "jsonwebtoken";
import { AdminUser } from "../models.js";

const configuredSameSite = (
  process.env.COOKIE_SAME_SITE || "lax"
).toLowerCase();
const sameSite = ["lax", "strict", "none"].includes(configuredSameSite)
  ? configuredSameSite
  : "lax";

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production" || sameSite === "none",
  sameSite,
  path: "/",
};

export function secret() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
  return process.env.JWT_SECRET;
}

export const requireRoles =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user?.role)
      ? next()
      : res
          .status(403)
          .json({ message: "You do not have access to this action." });

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.unijio_session;
    if (!token) return res.status(401).json({ message: "Sign in required." });
    const payload = jwt.verify(token, secret());
    const user = await AdminUser.findById(payload.id).select(
      "name email role isActive",
    );
    if (!user?.isActive)
      return res.status(401).json({ message: "Your account is inactive." });
    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.clearCookie("unijio_session", cookieOptions);
      return res.status(401).json({ message: "Sign in required." });
    }
    next(error);
  }
}

export const canSee = (user, enquiry) =>
  user.role === "admin" || String(enquiry.assignedTo || "") === user.id;
