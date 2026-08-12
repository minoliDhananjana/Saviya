import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getMyTasks,
  getOrgTasks,
  createTask,
  checkIn,
  completeTask,
  updateTaskStatus,
  respondToTask,
} from "../controllers/taskController.js";

const router = express.Router();

router.get("/vol/mine", protect, authorize("volunteer"), getMyTasks);
router.get("/org/mine", protect, authorize("organisation"), getOrgTasks);
router.post("/", protect, authorize("organisation"), createTask);
router.patch("/:id/checkin", protect, authorize("volunteer"), checkIn);
router.patch("/:id/respond", protect, authorize("volunteer"), respondToTask);
router.patch("/:id/complete", protect, authorize("volunteer", "organisation"), completeTask);
router.patch("/:id/status", protect, authorize("organisation"), updateTaskStatus);

export default router;
