import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title:         { type: String, required: true, trim: true },
    skill:         { type: String },
    location:      { type: String },
    scheduledTime: { type: Date },
    notes:         { type: String },
    status:        { type: String, enum: ["Pending acceptance","Upcoming","Confirmed","Checked in","Completed","Urgent","Declined"], default: "Pending acceptance" },
    volunteer:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    organisation:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    campaign:      { type: mongoose.Schema.Types.ObjectId, ref: "Campaign" },
    checkedIn:     { type: Boolean, default: false },
    hoursLogged:   { type: Number, min: 0, max: 24, default: 0 },
    reminderSentAt:{ type: Date },
  },
  { timestamps: true }
);

taskSchema.index({ volunteer: 1, createdAt: -1 });
taskSchema.index({ organisation: 1, createdAt: -1 });
taskSchema.index({ campaign: 1 });

export default mongoose.model("Task", taskSchema);
