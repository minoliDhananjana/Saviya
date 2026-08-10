import User from "../model/User.js";
import serverError from "../utils/serverError.js";

// GET /api/organisations/volunteers — approved volunteers visible to organisations
export const getApprovedVolunteers = async (req, res) => {
  try {
    const volunteers = await User.find({
      role: "volunteer",
      verificationStatus: "approved",
      isActive: true,
    })
      .select("name district skills availability avatar")
      .sort({ name: 1 });

    res.json({ success: true, volunteers });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/organisations/bank-details — org only
export const updateBankDetails = async (req, res) => {
  try {
    const { bankName, accountName, accountNumber, branch } = req.body;
    const org = await User.findByIdAndUpdate(
      req.user._id,
      { bankDetails: { bankName, accountName, accountNumber, branch } },
      { new: true }
    ).select("-password");
    res.json({ success: true, bankDetails: org.bankDetails });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/organisations/location — org only
// Called with the org's own coordinates, captured via the browser's geolocation API.
export const updateLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (typeof lat !== "number" || typeof lng !== "number") {
      return res.status(400).json({ success: false, message: "lat and lng are required" });
    }
    const org = await User.findByIdAndUpdate(
      req.user._id,
      { location: { type: "Point", coordinates: [lng, lat] } },
      { new: true }
    ).select("-password");
    res.json({ success: true, location: org.location });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/organisations/nearby?lat=&lng=&radius= — public
// Finds verified organisations near a donor's location for in-kind drop-off.
export const getNearbyOrganisations = async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radiusKm = Number(req.query.radius) || 50;

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ success: false, message: "lat and lng query params are required" });
    }

    const organisations = await User.aggregate([
      {
        $geoNear: {
          near: { type: "Point", coordinates: [lng, lat] },
          distanceField: "distanceMeters",
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: { role: "organisation", isVerified: true },
        },
      },
      {
        $project: {
          orgName: 1,
          district: 1,
          contactPerson: 1,
          location: 1,
          distanceKm: { $round: [{ $divide: ["$distanceMeters", 1000] }, 1] },
        },
      },
    ]);

    res.json({ success: true, organisations });
  } catch (err) {
    serverError(res, err);
  }
};
