import Shortage from "../model/Shortage.js";

// GET /api/shortages/org/mine  — org only
export const getOrgShortages = async (req, res) => {
  try {
    const shortages = await Shortage.find({ organisation: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, shortages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/shortages  — admin/public
export const getAllShortages = async (req, res) => {
  try {
    const shortages = await Shortage.find()
      .populate("organisation", "orgName district")
      .sort({ createdAt: -1 });
    res.json({ success: true, shortages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/shortages  — org only
export const createShortage = async (req, res) => {
  try {
    const { item, type, zone, haveQuantity, needQuantity } = req.body;
    const shortage = await Shortage.create({
      item, type, zone,
      haveQuantity: Number(haveQuantity),
      needQuantity: Number(needQuantity),
      organisation: req.user._id,
    });
    res.status(201).json({ success: true, shortage });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/shortages/:id  — org only
export const updateShortage = async (req, res) => {
  try {
    const shortage = await Shortage.findOneAndUpdate(
      { _id: req.params.id, organisation: req.user._id },
      req.body,
      { new: true }
    );
    if (!shortage) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, shortage });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/shortages/:id  — org only
export const deleteShortage = async (req, res) => {
  try {
    const shortage = await Shortage.findOneAndDelete({ _id: req.params.id, organisation: req.user._id });
    if (!shortage) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
