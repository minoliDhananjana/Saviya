import User from "../model/User.js";
import Campaign from "../model/Campaign.js";
import Donation from "../model/Donation.js";
import { sendEmail } from "../services/emailService.js";

// GET /api/admin/dashboard
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalDonors,
      totalVolunteers,
      totalOrganisations,
      pendingApprovals,
      activeCampaigns,
      donations,
    ] = await Promise.all([
      User.countDocuments({ role: "donor",        verificationStatus: "approved" }),
      User.countDocuments({ role: "volunteer",    verificationStatus: "approved" }),
      User.countDocuments({ role: "organisation", verificationStatus: "approved" }),
      User.countDocuments({ role: { $in: ["volunteer", "organisation"] }, verificationStatus: "pending" }),
      Campaign.countDocuments({ status: { $in: ["active", "urgent"] } }),
      Donation.find({ type: "Cash", status: "Confirmed" }),
    ]);

    const totalRaised        = donations.reduce((s, d) => s + (d.amount || 0), 0);
    const totalDonationCount = donations.length;

    res.json({
      success: true,
      stats: {
        totalDonors,
        totalVolunteers,
        totalOrganisations,
        totalRaised,
        totalDonationCount,
        activeCampaigns,
        pendingApprovals,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/admin/orgs/pending  (kept for backwards compat — orgs only)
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

// GET /api/admin/registrations/pending  — unified queue: orgs + volunteers
export const getPendingRegistrations = async (req, res) => {
  try {
    const pending = await User.find({
      role: { $in: ["organisation", "volunteer"] },
      verificationStatus: "pending",
    })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json({ success: true, registrations: pending });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/admin/registrations/:id/approve  — unified approve/reject
export const approveRegistration = async (req, res) => {
  try {
    const { action } = req.body; // "approve" | "reject"
    const update = action === "approve"
      ? { verificationStatus: "approved", isVerified: true,  isActive: true }
      : { verificationStatus: "rejected", isVerified: false, isActive: false };

    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Send approval/rejection email (async — don't wait)
    if (action === "approve") {
      if (user.role === "organisation") {
        sendEmail(user.email, "orgApproved", user);
      } else if (user.role === "volunteer") {
        sendEmail(user.email, "volunteerApproved", user);
      }
    }
    // Note: rejection emails can be added later if needed

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/admin/orgs/:id/verify  (kept for backwards compat)
export const verifyOrg = async (req, res) => {
  try {
    const { action } = req.body;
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
        { $match: { type: "Cash", status: "Confirmed" } },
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
