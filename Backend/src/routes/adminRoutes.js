import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getDashboardStats,
  getPendingOrgs,
  verifyOrg,
  getAllUsers,
  toggleUserActive,
  getReportsSummary,
  getMapData,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/dashboard", getDashboardStats);
router.get("/orgs/pending", getPendingOrgs);
router.patch("/orgs/:id/verify", verifyOrg);
router.get("/users", getAllUsers);
router.patch("/users/:id/toggle", toggleUserActive);
router.get("/reports/summary", getReportsSummary);
router.get("/map/data", getMapData);

export default router;
