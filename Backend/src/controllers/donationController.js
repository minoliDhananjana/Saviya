import Donation from "../model/Donation.js";
import Campaign from "../model/Campaign.js";

// POST /api/donations  — donor only
export const createDonation = async (req, res) => {
  try {
    const { campaignId, type, amount, paymentMethod, depositReference, isAnonymous } = req.body;

    if (type === "Cash" && !(Number(amount) > 0)) {
      return res.status(400).json({ success: false, message: "Amount must be greater than zero" });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });

    // Bank deposits need the org to confirm the money actually arrived, and
    // in-kind items need the org to confirm they were actually received —
    // both start Pending. Stripe/paypal/local cash stay instantly confirmed
    // (they aren't wired to a real gateway yet, so there's nothing to await).
    const isBankDeposit = type === "Cash" && (paymentMethod === "bank_deposit" || paymentMethod === "online_bank_transfer");
    const needsConfirmation = isBankDeposit || type !== "Cash";

    const donation = await Donation.create({
      donor: req.user._id,
      campaign: campaignId,
      organisation: campaign.organisation,
      type,
      amount: type === "Cash" ? Number(amount) : 0,
      paymentMethod: type === "Cash" ? paymentMethod : undefined,
      depositReference: isBankDeposit ? depositReference : undefined,
      status: needsConfirmation ? "Pending" : "Confirmed",
      isAnonymous: !!isAnonymous,
    });

    if (type === "Cash" && !isBankDeposit) {
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { raisedAmount: Number(amount), donorCount: 1 },
      });
    }

    const populated = await Donation.findById(donation._id).populate("campaign", "title");
    res.status(201).json({ success: true, donation: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/donations/:id/confirm  — org only (bank deposits and in-kind receipts)
export const confirmDonation = async (req, res) => {
  try {
    const donation = await Donation.findOne({ _id: req.params.id, organisation: req.user._id });
    if (!donation) return res.status(404).json({ success: false, message: "Donation not found" });
    if (donation.status !== "Pending") {
      return res.status(400).json({ success: false, message: "Donation is not pending confirmation" });
    }

    donation.status = donation.type === "Cash" ? "Confirmed" : "Delivered";
    await donation.save();

    if (donation.type === "Cash") {
      await Campaign.findByIdAndUpdate(donation.campaign, {
        $inc: { raisedAmount: donation.amount, donorCount: 1 },
      });
    }

    res.json({ success: true, donation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/donations/mine  — donor only
export const getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donor: req.user._id })
      .populate("campaign", "title type district")
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/donations/campaign/:id  — org only
export const getCampaignDonations = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ _id: req.params.id, organisation: req.user._id });
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });

    const donations = await Donation.find({ campaign: req.params.id })
      .populate("donor", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/donations/org/incoming  — org only
export const getIncomingDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ organisation: req.user._id })
      .populate("donor", "name email")
      .populate("campaign", "title")
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/donations/admin/all  — admin only
export const getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate("donor", "name email")
      .populate("campaign", "title")
      .populate("organisation", "orgName")
      .sort({ createdAt: -1 });
    res.json({ success: true, donations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
