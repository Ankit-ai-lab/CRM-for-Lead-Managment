import { Router } from "express";
import { protect } from "../middleware/auth.js";
import * as contacts from "../controllers/contact.controller.js";

const router = Router();
router.use(protect);

router.route("/").get(contacts.list).post(contacts.create);
router.route("/:id").get(contacts.get).put(contacts.update).delete(contacts.remove);

export default router;
