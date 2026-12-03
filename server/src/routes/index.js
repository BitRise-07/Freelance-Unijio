import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "./auth.routes.js";
import enquiryRoutes from "./enquiries.routes.js";
import collegeRoutes from "./colleges.routes.js";
import settingsRoutes from "./settings.routes.js";
import adminRoutes from "./admin.routes.js";

const router = Router();
for (const routeGroup of [
  healthRoutes,
  authRoutes,
  enquiryRoutes,
  collegeRoutes,
  settingsRoutes,
  adminRoutes,
])
  router.use(routeGroup);
export default router;
