import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getCampaigns,
  getOrgCampaigns,
  getPendingCampaigns,
  getCampaign,
  createCampaign,
  updateCampaignStatus,
  logFundUsage,
} from "../controllers/campaignController.js";

const router = express.Router();

router.get("/", getCampaigns);
router.get("/org/mine", protect, authorize("organisation"), getOrgCampaigns);
router.get("/admin/pending", protect, authorize("admin"), getPendingCampaigns);
router.get("/:id", getCampaign);
router.post("/", protect, authorize("organisation"), createCampaign);
router.patch("/:id/status", protect, authorize("admin"), updateCampaignStatus);
router.post("/:id/fund-usage", protect, authorize("organisation"), logFundUsage);

export default router;
