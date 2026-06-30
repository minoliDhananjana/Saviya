import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getOrgShortages,
  getAllShortages,
  createShortage,
  updateShortage,
  deleteShortage,
} from "../controllers/shortageController.js";

const router = express.Router();

router.get("/", protect, authorize("admin"), getAllShortages);
router.get("/org/mine", protect, authorize("organisation"), getOrgShortages);
router.post("/", protect, authorize("organisation"), createShortage);
router.patch("/:id", protect, authorize("organisation"), updateShortage);
router.delete("/:id", protect, authorize("organisation"), deleteShortage);

export default router;
