import { Router } from "express";
import { protect } from "../middleware/auth.js";
import * as notes from "../controllers/note.controller.js";

const router = Router();
router.use(protect);

router.route("/").get(notes.list).post(notes.create);
router.route("/:id").put(notes.update).delete(notes.remove);

export default router;
