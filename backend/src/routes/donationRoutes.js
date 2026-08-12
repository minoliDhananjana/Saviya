import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  createDonation,
  confirmDonation,
  getMyDonations,
  getCampaignDonations,
  getIncomingDonations,
  getAllDonations,
  createPaypalDonationOrder,
  capturePaypalDonationOrder,
  createStripeDonationIntent,
  confirmStripeDonationIntent,
  getPaymentConfig,
} from "../controllers/donationController.js";

const router = express.Router();

router.get("/config", getPaymentConfig);
router.post("/", protect, authorize("donor"), createDonation);
router.post("/paypal/create-order", protect, authorize("donor"), createPaypalDonationOrder);
router.post("/paypal/capture-order", protect, authorize("donor"), capturePaypalDonationOrder);
router.post("/stripe/create-intent", protect, authorize("donor"), createStripeDonationIntent);
router.post("/stripe/confirm-intent", protect, authorize("donor"), confirmStripeDonationIntent);
router.get("/mine", protect, authorize("donor"), getMyDonations);
router.get("/campaign/:id", protect, authorize("organisation"), getCampaignDonations);
router.get("/org/incoming", protect, authorize("organisation"), getIncomingDonations);
router.get("/admin/all", protect, authorize("admin"), getAllDonations);
router.patch("/:id/confirm", protect, authorize("organisation"), confirmDonation);

export default router;
