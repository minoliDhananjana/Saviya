import User from "../model/User.js";
import Campaign from "../model/Campaign.js";
import Donation from "../model/Donation.js";

// GET /api/admin/dashboard
export const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalCampaigns, pendingOrgs, donations] = await Promise.all([
      User.countDocuments({ role: { $ne: "admin" } }),
      Campaign.countDocuments(),
      User.countDocuments({ role: "organisation", verificationStatus: "pending" }),
      Donation.find({ type: "Cash" }),
    ]);
    const totalRaised = donations.reduce((sum, d) => sum + (d.amount || 0), 0);
    res.json({ success: true, stats: { totalUsers, totalCampaigns, pendingOrgs, totalRaised } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/orgs/pending
export const getPendingOrgs = async (req, res) => {
  try {
    const orgs = await User.find({ role: "organisation", verificationStatus: "pending" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json({ success: true, orgs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/admin/orgs/:id/verify
export const verifyOrg = async (req, res) => {
  try {
    const { action } = req.body; // "approve" | "reject"
    const update = action === "approve"
      ? { verificationStatus: "approved", isVerified: true }
      : { verificationStatus: "rejected", isVerified: false };
    const org = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select("-password");
    if (!org) return res.status(404).json({ success: false, message: "Organisation not found" });
    res.json({ success: true, org });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/admin/users/:id/toggle
export const toggleUserActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/reports/summary
export const getReportsSummary = async (req, res) => {
  try {
    const [campaignsByDistrict, donationsByType, monthlyDonations] = await Promise.all([
      Campaign.aggregate([
        { $group: { _id: "$district", count: { $sum: 1 }, raised: { $sum: "$raisedAmount" } } },
        { $sort: { raised: -1 } },
      ]),
      Donation.aggregate([
        { $group: { _id: "$type", count: { $sum: 1 }, total: { $sum: "$amount" } } },
      ]),
      Donation.aggregate([
        { $match: { type: "Cash" } },
        {
          $group: {
            _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
        { $limit: 12 },
      ]),
    ]);
    res.json({ success: true, campaignsByDistrict, donationsByType, monthlyDonations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/map/data  — district-level for disaster map
export const getMapData = async (req, res) => {
  try {
    const data = await Campaign.aggregate([
      { $match: { status: { $in: ["active", "urgent"] } } },
      {
        $group: {
          _id: "$district",
          campaigns: { $sum: 1 },
          urgentCount: { $sum: { $cond: [{ $eq: ["$status", "urgent"] }, 1, 0] } },
          raised: { $sum: "$raisedAmount" },
          target: { $sum: "$targetAmount" },
          types: { $addToSet: "$type" },
        },
      },
    ]);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
