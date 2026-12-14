import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { register, login, me, updateProfile } from "../controllers/auth.controller.js";
import { authLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", protect, me);
router.put("/profile", protect, updateProfile);

export default router;
