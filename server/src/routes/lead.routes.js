import { Router } from "express";
import { protect } from "../middleware/auth.js";
import * as leads from "../controllers/lead.controller.js";

const router = Router();
router.use(protect);

router.route("/").get(leads.list).post(leads.create);
router.patch("/reorder", leads.reorder); // must come before /:id
router.route("/:id").get(leads.get).put(leads.update).delete(leads.remove);

export default router;
