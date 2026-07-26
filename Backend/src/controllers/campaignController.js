import Campaign from "../model/Campaign.js";
import serverError from "../utils/serverError.js";

// GET /api/campaigns  — public
export const getCampaigns = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = { status: { $in: ["active", "urgent"] } };
    if (type && type !== "all") filter.type = type;
    const campaigns = await Campaign.find(filter)
      .populate("organisation", "orgName isVerified")
      .sort({ createdAt: -1 });
    res.json({ success: true, campaigns });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/campaigns/org/mine  — org only
export const getOrgCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ organisation: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, campaigns });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/campaigns/admin/pending  — admin only
export const getPendingCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: "pending" })
      .populate("organisation", "orgName isVerified registrationNo")
      .sort({ createdAt: -1 });
    res.json({ success: true, campaigns });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/campaigns/:id  — public (bank details only included for a logged-in donor, who needs them to donate)
export const getCampaign = async (req, res) => {
  try {
    const orgFields = req.user?.role === "donor"
      ? "orgName isVerified registrationNo bankDetails"
      : "orgName isVerified registrationNo";
    const campaign = await Campaign.findById(req.params.id).populate("organisation", orgFields);
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });
    res.json({ success: true, campaign });
  } catch (err) {
    serverError(res, err);
  }
};

// POST /api/campaigns  — org only
export const createCampaign = async (req, res) => {
  try {
    const { title, description, location, district, type, targetAmount, deadline, needTypes } = req.body;
    const campaign = await Campaign.create({
      title, description, location, district, type,
      targetAmount: Number(targetAmount),
      deadline,
      needTypes: needTypes || [],
      organisation: req.user._id,
      status: "pending",
      trackingStages: [
        { label: "Campaign submitted",  done: true },
        { label: "Admin review",        done: false },
        { label: "Campaign active",     done: false },
        { label: "Funds collected",     done: false },
        { label: "Relief delivered",    done: false },
      ],
    });
    res.status(201).json({ success: true, campaign });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/campaigns/:id/status  — admin only
export const updateCampaignStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const campaign = await Campaign.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });
    res.json({ success: true, campaign });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/campaigns/:id/close  — org only, own campaign
export const closeCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOneAndUpdate(
      { _id: req.params.id, organisation: req.user._id, status: { $in: ["active", "urgent"] } },
      { status: "closed" },
      { new: true, runValidators: true }
    );
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found or not closable" });
    res.json({ success: true, campaign });
  } catch (err) {
    serverError(res, err);
  }
};

// POST /api/campaigns/:id/fund-usage  — org only
export const logFundUsage = async (req, res) => {
  try {
    const { text, zone, amount } = req.body;
    const campaign = await Campaign.findOneAndUpdate(
      { _id: req.params.id, organisation: req.user._id },
      { $push: { fundUsage: { text, zone, amount: Number(amount), date: new Date() } } },
      { new: true }
    );
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });
    res.json({ success: true, fundUsage: campaign.fundUsage });
  } catch (err) {
    serverError(res, err);
  }
};
