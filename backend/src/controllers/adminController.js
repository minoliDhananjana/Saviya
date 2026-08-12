import User from "../model/User.js";
import Campaign from "../model/Campaign.js";
import Donation from "../model/Donation.js";
import { sendEmail } from "../services/emailService.js";
import serverError from "../utils/serverError.js";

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
    serverError(res, err);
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
    serverError(res, err);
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
    serverError(res, err);
  }
};

// PATCH /api/admin/registrations/:id/approve  — unified approve/reject
export const approveRegistration = async (req, res) => {
  try {
    const { action } = req.body; // "approve" | "reject"
    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ success: false, message: "Action must be 'approve' or 'reject'" });
    }
    const update = action === "approve"
      ? { verificationStatus: "approved", isVerified: true,  isActive: true }
      : { verificationStatus: "rejected", isVerified: false, isActive: false };

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: { $in: ["organisation", "volunteer"] }, verificationStatus: "pending" },
      update,
      { new: true, runValidators: true }
    ).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Send approval/rejection email (async — don't wait)
    let notificationSent = false;
    if (action === "approve") {
      if (user.role === "organisation") {
        notificationSent = await sendEmail(user.email, "orgApproved", user);
      } else if (user.role === "volunteer") {
        notificationSent = await sendEmail(user.email, "volunteerApproved", user);
      }
    }
    // Note: rejection emails can be added later if needed

    res.json({
      success: true,
      user,
      notificationSent,
      message: action === "approve"
        ? notificationSent
          ? "Account approved and notification email sent"
          : "Account approved; email notification is not configured"
        : "Registration rejected",
    });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/admin/orgs/:id/verify  (kept for backwards compat)
export const verifyOrg = async (req, res) => {
  try {
    const { action } = req.body;
    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ success: false, message: "Action must be 'approve' or 'reject'" });
    }
    const update = action === "approve"
      ? { verificationStatus: "approved", isVerified: true }
      : { verificationStatus: "rejected", isVerified: false };
    const org = await User.findOneAndUpdate(
      { _id: req.params.id, role: "organisation", verificationStatus: "pending" },
      update,
      { new: true, runValidators: true }
    ).select("-password");
    if (!org) return res.status(404).json({ success: false, message: "Organisation not found" });
    res.json({ success: true, org });
  } catch (err) {
    serverError(res, err);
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
    serverError(res, err);
  }
};

// PATCH /api/admin/users/:id/toggle
export const toggleUserActive = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.role === "admin") {
      return res.status(403).json({ success: false, message: "Admin accounts cannot be changed here" });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, isActive: user.isActive });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/admin/reports/summary
export const getReportsSummary = async (req, res) => {
  try {
    const [campaignsByDistrict, donationsByType, monthlyDonations, donorRows, campaignRows] = await Promise.all([
      Campaign.aggregate([
        { $match: { status: { $ne: "pending" } } },
        { $group: { _id: "$district", count: { $sum: 1 }, raised: { $sum: "$raisedAmount" } } },
        { $sort: { raised: -1 } },
      ]),
      Donation.aggregate([
        { $match: { status: { $in: ["Confirmed", "Delivered"] } } },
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
        { $sort: { "_id.year": -1, "_id.month": -1 } },
        { $limit: 12 },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      Donation.aggregate([
        { $match: { type: "Cash", status: "Confirmed" } },
        { $group: { _id: "$donor", donationCount: { $sum: 1 }, donated: { $sum: "$amount" } } },
      ]),
      Campaign.aggregate([
        { $match: { status: { $ne: "pending" } } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: { $sum: { $cond: [{ $in: ["$status", ["active", "urgent"]] }, 1, 0] } },
            closed: { $sum: { $cond: [{ $eq: ["$status", "closed"] }, 1, 0] } },
            funded: { $sum: { $cond: [{ $gte: ["$raisedAmount", "$targetAmount"] }, 1, 0] } },
            totalTarget: { $sum: "$targetAmount" },
            totalRaised: { $sum: "$raisedAmount" },
          },
        },
      ]),
    ]);

    const totalDonationValue = donorRows.reduce((sum, donor) => sum + donor.donated, 0);
    const totalDonationCount = donorRows.reduce((sum, donor) => sum + donor.donationCount, 0);
    const campaign = campaignRows[0] || { total: 0, active: 0, closed: 0, funded: 0, totalTarget: 0, totalRaised: 0 };
    const donorStats = {
      uniqueDonors: donorRows.length,
      repeatDonors: donorRows.filter((donor) => donor.donationCount > 1).length,
      averageDonation: totalDonationCount ? totalDonationValue / totalDonationCount : 0,
      totalDonationCount,
      totalDonationValue,
    };
    const campaignStats = {
      ...campaign,
      successRate: campaign.total ? (campaign.funded / campaign.total) * 100 : 0,
      fundingRate: campaign.totalTarget ? (campaign.totalRaised / campaign.totalTarget) * 100 : 0,
    };

    res.json({ success: true, campaignsByDistrict, donationsByType, monthlyDonations, donorStats, campaignStats });
  } catch (err) {
    serverError(res, err);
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
    serverError(res, err);
  }
};

// GET /api/admin/fraud-alerts — live, explainable rules over persisted data.
export const getFraudAlerts = async (_req, res) => {
  try {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const [duplicateReferences, frequentDonors, largeDonations, campaigns] = await Promise.all([
      Donation.aggregate([
        { $match: { type: "Cash", depositReference: { $type: "string", $ne: "" } } },
        { $group: { _id: { $toLower: "$depositReference" }, count: { $sum: 1 }, donationIds: { $push: "$_id" } } },
        { $match: { count: { $gte: 2 } } },
        { $limit: 20 },
      ]),
      Donation.aggregate([
        { $match: { createdAt: { $gte: twoHoursAgo } } },
        { $group: { _id: "$donor", count: { $sum: 1 }, total: { $sum: "$amount" } } },
        { $match: { count: { $gte: 5 } } },
        { $limit: 20 },
      ]),
      Donation.find({ type: "Cash", amount: { $gte: 500000 } })
        .populate("campaign", "title")
        .populate("organisation", "orgName")
        .sort({ createdAt: -1 })
        .limit(20),
      Campaign.find({ "fundUsage.0": { $exists: true } })
        .populate("organisation", "orgName")
        .select("title raisedAmount fundUsage organisation updatedAt"),
    ]);

    const alerts = [];
    for (const row of duplicateReferences) {
      alerts.push({
        id: `duplicate-reference-${row._id}`,
        severity: "Critical",
        title: "Repeated bank deposit reference",
        organisation: "Multiple donation records",
        detail: `Reference ${row._id} appears on ${row.count} donations. Confirm the bank transaction before crediting funds.`,
        detectedAt: new Date(),
      });
    }
    for (const row of frequentDonors) {
      alerts.push({
        id: `frequency-${row._id}`,
        severity: "High",
        title: "High-frequency donation activity",
        organisation: "Donation monitoring",
        detail: `${row.count} donations were submitted by one donor within two hours.`,
        detectedAt: new Date(),
      });
    }
    for (const donation of largeDonations) {
      alerts.push({
        id: `large-donation-${donation._id}`,
        severity: "Medium",
        title: "Large cash donation requires review",
        organisation: donation.organisation?.orgName || "Organisation",
        detail: `Rs ${donation.amount.toLocaleString("en-LK")} was recorded for ${donation.campaign?.title || "a campaign"}.`,
        detectedAt: donation.createdAt,
      });
    }
    for (const campaign of campaigns) {
      const spent = campaign.fundUsage.reduce((sum, entry) => sum + (entry.amount || 0), 0);
      if (spent > campaign.raisedAmount) {
        alerts.push({
          id: `overspend-${campaign._id}`,
          severity: "Critical",
          title: "Recorded fund usage exceeds confirmed funds",
          organisation: campaign.organisation?.orgName || "Organisation",
          detail: `${campaign.title}: Rs ${spent.toLocaleString("en-LK")} recorded as used against Rs ${campaign.raisedAmount.toLocaleString("en-LK")} raised.`,
          detectedAt: campaign.updatedAt,
        });
      }
    }

    const rank = { Critical: 0, High: 1, Medium: 2 };
    alerts.sort((a, b) => rank[a.severity] - rank[b.severity] || new Date(b.detectedAt) - new Date(a.detectedAt));
    res.json({ success: true, alerts });
  } catch (err) {
    serverError(res, err);
  }
};
