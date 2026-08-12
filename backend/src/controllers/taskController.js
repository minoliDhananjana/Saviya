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
    const scheduledAt = scheduledTime ? new Date(scheduledTime) : null;
    if (scheduledTime && Number.isNaN(scheduledAt.getTime())) {
      return res.status(400).json({ success: false, message: "Enter a valid scheduled date and time" });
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
      title, skill, location, scheduledTime: scheduledAt || undefined, notes,
      campaign: campaignId || undefined,
      volunteer: volunteerId || undefined,
      organisation: req.user._id,
    });
    res.status(201).json({ success: true, task });
  } catch (err) {
    serverError(res, err);
  }
};

export const respondToTask = async (req, res) => {
  try {
    const { action } = req.body;
    if (!["accept", "decline"].includes(action)) {
      return res.status(400).json({ success: false, message: "Action must be accept or decline" });
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, volunteer: req.user._id, status: "Pending acceptance" },
      { status: action === "accept" ? "Confirmed" : "Declined" },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Pending task not found" });
    res.json({ success: true, task });
  } catch (err) {
    serverError(res, err);
  }
};

// PATCH /api/tasks/:id/checkin  — volunteer only
export const checkIn = async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, volunteer: req.user._id, status: { $in: ["Upcoming", "Confirmed", "Urgent"] } },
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
    const hours = Number(hoursLogged);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
      return res.status(400).json({ success: false, message: "Hours must be between 0 and 24" });
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: "Completed" }, $or: [{ volunteer: req.user._id, checkedIn: true }, { organisation: req.user._id }] },
      { status: "Completed", hoursLogged: hours },
      { new: true, runValidators: true }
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
    if (status !== "Urgent") return res.status(400).json({ success: false, message: "Use the task workflow to change this status" });
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, organisation: req.user._id, status: { $in: ["Upcoming", "Confirmed"] } },
      { status },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, task });
  } catch (err) {
    serverError(res, err);
  }
};
