import Shortage from "../model/Shortage.js";
import serverError from "../utils/serverError.js";

// GET /api/shortages/org/mine  — org only
export const getOrgShortages = async (req, res) => {
  try {
    const shortages = await Shortage.find({ organisation: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, shortages });
  } catch (err) {
    serverError(res, err);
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
    serverError(res, err);
  }
};

// POST /api/shortages  — org only
export const createShortage = async (req, res) => {
  try {
    const { item, type, zone, haveQuantity, needQuantity, unit = "items" } = req.body;
    if (!item?.trim() || !zone?.trim()) {
      return res.status(400).json({ success: false, message: "Supply item and zone are required" });
    }
    if (Number(haveQuantity) < 0 || !(Number(needQuantity) > 0)) {
      return res.status(400).json({ success: false, message: "Quantities must be valid positive values" });
    }
    const shortage = await Shortage.create({
      item, type, zone, unit,
      haveQuantity: Number(haveQuantity),
      needQuantity: Number(needQuantity),
      organisation: req.user._id,
    });
    res.status(201).json({ success: true, shortage });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/shortages/:id  — org only
export const updateShortage = async (req, res) => {
  try {
    const { item, type, zone, haveQuantity, needQuantity, unit } = req.body;
    const update = {};
    if (item !== undefined) update.item = item;
    if (type !== undefined) update.type = type;
    if (zone !== undefined) update.zone = zone;
    if (unit !== undefined) update.unit = unit;
    if (haveQuantity !== undefined) update.haveQuantity = Number(haveQuantity);
    if (needQuantity !== undefined) update.needQuantity = Number(needQuantity);

    const shortage = await Shortage.findOneAndUpdate(
      { _id: req.params.id, organisation: req.user._id },
      update,
      { new: true, runValidators: true }
    );
    if (!shortage) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, shortage });
  } catch (err) {
    serverError(res, err);
  }
};

// DELETE /api/shortages/:id  — org only
export const deleteShortage = async (req, res) => {
  try {
    const shortage = await Shortage.findOneAndDelete({ _id: req.params.id, organisation: req.user._id });
    if (!shortage) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true });
  } catch (err) {
    serverError(res, err);
  }
};
