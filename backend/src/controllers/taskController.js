import Task from "../model/Task.js";
import User from "../model/User.js";
import Campaign from "../model/Campaign.js";
import serverError from "../utils/serverError.js";

// GET /api/tasks/vol/mine  — volunteer only
export const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ volunteer: req.user._id })
      .populate("campaign", "title district")
      .populate("organisation", "orgName")
      .sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (err) {
    serverError(res, err);
  }
};

// GET /api/tasks/org/mine  — org only
export const getOrgTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ organisation: req.user._id })
      .populate("volunteer", "name email skills")
      .populate("campaign", "title")
      .sort({ createdAt: -1 });
    res.json({ success: true, tasks });
  } catch (err) {
    serverError(res, err);
  }
};

// POST /api/tasks  — org only
export const createTask = async (req, res) => {
  try {
    const { title, skill, location, scheduledTime, notes, campaignId, volunteerId } = req.body;
    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: "Task title is required" });
    }
    if (!volunteerId) {
      return res.status(400).json({ success: false, message: "Select a volunteer" });
    }
    if (volunteerId) {
      const volunteer = await User.exists({
        _id: volunteerId,
        role: "volunteer",
        isActive: true,
        verificationStatus: "approved",
      });
      if (!volunteer) {
        return res.status(400).json({ success: false, message: "Selected volunteer is not active and approved" });
      }
    }
    if (campaignId) {
      const campaign = await Campaign.exists({ _id: campaignId, organisation: req.user._id });
      if (!campaign) {
        return res.status(400).json({ success: false, message: "Campaign does not belong to your organisation" });
      }
    }
    const task = await Task.create({
      title, skill, location, scheduledTime, notes,
      campaign: campaignId || undefined,
      volunteer: volunteerId || undefined,
      organisation: req.user._id,
    });
    res.status(201).json({ success: true, task });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/tasks/:id/checkin  — volunteer only
export const checkIn = async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, volunteer: req.user._id },
      { checkedIn: true, status: "Checked in" },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, task });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/tasks/:id/complete  — org or volunteer
export const completeTask = async (req, res) => {
  try {
    const { hoursLogged } = req.body;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, $or: [{ volunteer: req.user._id }, { organisation: req.user._id }] },
      { status: "Completed", hoursLogged: Number(hoursLogged) || 0 },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, task });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/tasks/:id/status  — org only
export const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, organisation: req.user._id },
      { status },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, task });
  } catch (err) {
    serverError(res, err);
  }
};
