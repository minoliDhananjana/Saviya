import Donation from "../model/Donation.js";
import Campaign from "../model/Campaign.js";

// POST /api/donations  — donor only
export const createDonation = async (req, res) => {
  try {
    const { campaignId, type, amount, paymentMethod, isAnonymous } = req.body;
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return res.status(404).json({ success: false, message: "Campaign not found" });

    const donation = await Donation.create({
      donor: req.user._id,
      campaign: campaignId,
      organisation: campaign.organisation,
      type,
      amount: type === "Cash" ? Number(amount) : 0,
      paymentMethod: type === "Cash" ? paymentMethod : undefined,
      isAnonymous: !!isAnonymous,
    });

    if (type === "Cash") {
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
