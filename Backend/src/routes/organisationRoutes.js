import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { updateBankDetails, updateLocation, getNearbyOrganisations } from "../controllers/organisationController.js";

const router = express.Router();

router.get("/nearby", getNearbyOrganisations);
router.patch("/bank-details", protect, authorize("organisation"), updateBankDetails);
router.patch("/location", protect, authorize("organisation"), updateLocation);

export default router;
