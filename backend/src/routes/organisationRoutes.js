import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { updateBankDetails, updateLocation, getNearbyOrganisations, getApprovedVolunteers } from "../controllers/organisationController.js";

const router = express.Router();

router.get("/nearby", getNearbyOrganisations);
router.get("/volunteers", protect, authorize("organisation"), getApprovedVolunteers);
router.patch("/bank-details", protect, authorize("organisation"), updateBankDetails);
router.patch("/location", protect, authorize("organisation"), updateLocation);

export default router;
