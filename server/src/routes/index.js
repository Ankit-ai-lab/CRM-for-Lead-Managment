import { Router } from "express";
import authRoutes from "./auth.routes.js";
import leadRoutes from "./lead.routes.js";
import contactRoutes from "./contact.routes.js";
import noteRoutes from "./note.routes.js";
import taskRoutes from "./task.routes.js";
import aiRoutes from "./ai.routes.js";
import analyticsRoutes from "./analytics.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/leads", leadRoutes);
router.use("/contacts", contactRoutes);
router.use("/notes", noteRoutes);
router.use("/tasks", taskRoutes);
router.use("/ai", aiRoutes);
router.use("/analytics", analyticsRoutes);

export default router;
