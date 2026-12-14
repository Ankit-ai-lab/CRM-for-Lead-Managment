import { Router } from "express";
import { protect } from "../middleware/auth.js";
import * as ai from "../controllers/ai.controller.js";
import { aiLimiter } from "../middleware/rateLimit.js";

const router = Router();
router.use(protect, aiLimiter);

router.get("/status", ai.status);
router.post("/lead-summary", ai.leadSummary);
router.post("/generate-email", ai.generateEmail);
router.post("/sales-insights", ai.salesInsights);

export default router;
