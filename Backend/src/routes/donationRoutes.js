import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  createDonation,
  confirmDonation,
  getMyDonations,
  getCampaignDonations,
  getIncomingDonations,
  getAllDonations,
} from "../controllers/donationController.js";

const router = express.Router();

router.post("/", protect, authorize("donor"), createDonation);
router.get("/mine", protect, authorize("donor"), getMyDonations);
router.get("/campaign/:id", protect, authorize("organisation"), getCampaignDonations);
router.get("/org/incoming", protect, authorize("organisation"), getIncomingDonations);
router.get("/admin/all", protect, authorize("admin"), getAllDonations);
router.patch("/:id/confirm", protect, authorize("organisation"), confirmDonation);

export default router;
