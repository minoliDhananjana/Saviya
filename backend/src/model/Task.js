import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title:         { type: String, required: true, trim: true },
    skill:         { type: String },
    location:      { type: String },
    scheduledTime: { type: String },
    notes:         { type: String },
    status:        { type: String, enum: ["Upcoming","Confirmed","Checked in","Completed","Urgent"], default: "Upcoming" },
    volunteer:     { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    organisation:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    campaign:      { type: mongoose.Schema.Types.ObjectId, ref: "Campaign" },
    checkedIn:     { type: Boolean, default: false },
    hoursLogged:   { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);
