import { Router } from "express";
import { protect } from "../middleware/auth.js";
import * as tasks from "../controllers/task.controller.js";

const router = Router();
router.use(protect);

router.route("/").get(tasks.list).post(tasks.create);
router.route("/:id").put(tasks.update).delete(tasks.remove);

export default router;
