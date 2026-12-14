import { Router } from "express";
import { protect } from "../middleware/auth.js";
import * as ai from "../controllers/ai.controller.js";

const router = Router();
router.use(protect);

router.get("/status", ai.status);
router.post("/lead-summary", ai.leadSummary);
router.post("/generate-email", ai.generateEmail);
router.post("/sales-insights", ai.salesInsights);

export default router;
