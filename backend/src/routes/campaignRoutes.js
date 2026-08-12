import express from "express";
import { protect, authorize, protectOptional } from "../middleware/authMiddleware.js";
import {
  getCampaigns,
  getOrgCampaigns,
  getPendingCampaigns,
  getCampaign,
  createCampaign,
  updateCampaignStatus,
  closeCampaign,
  logFundUsage,
  updateOwnCampaign,
} from "../controllers/campaignController.js";

const router = express.Router();

router.get("/", getCampaigns);
router.get("/org/mine", protect, authorize("organisation"), getOrgCampaigns);
router.get("/admin/pending", protect, authorize("admin"), getPendingCampaigns);
router.get("/:id", protectOptional, getCampaign);
router.post("/", protect, authorize("organisation"), createCampaign);
router.patch("/:id", protect, authorize("organisation"), updateOwnCampaign);
router.patch("/:id/status", protect, authorize("admin"), updateCampaignStatus);
router.patch("/:id/close", protect, authorize("organisation"), closeCampaign);
router.post("/:id/fund-usage", protect, authorize("organisation"), logFundUsage);

export default router;
