import { Router } from "express";
import mongoose from "mongoose";
const router = Router();

router.get("/api/health", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ ok: ready });
});

export default router;
