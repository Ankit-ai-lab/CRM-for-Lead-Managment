import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { overview } from "../controllers/analytics.controller.js";

const router = Router();

router.get("/overview", protect, overview);

export default router;
