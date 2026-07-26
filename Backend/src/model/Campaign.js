import mongoose from "mongoose";

const campaignSchema = new mongoose.Schema(
  {
    title:        { type: String, required: [true, "Title is required"], trim: true },
    description:  { type: String, required: [true, "Description is required"] },
    location:     { type: String, required: true },
    district:     { type: String, required: true },
    type:         { type: String, enum: ["Flood","Landslide","Cyclone","Drought","Storm"], required: true },
    targetAmount: { type: Number, required: true, min: 1 },
    raisedAmount: { type: Number, default: 0 },
    deadline:     { type: Date, required: true },
    needTypes:    [{ type: String }],
    coverImage:   { type: String },
    documents:    [{ type: String }],
    status:       { type: String, enum: ["pending","active","urgent","closed"], default: "pending" },
    organisation: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    donorCount:   { type: Number, default: 0 },
    trackingStages: [
      {
        label: { type: String },
        date:  { type: String },
        done:  { type: Boolean, default: false },
      },
    ],
    fundUsage: [
      {
        text:   { type: String },
        zone:   { type: String },
        amount: { type: Number },
        date:   { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

campaignSchema.index({ status: 1 });
campaignSchema.index({ organisation: 1 });

export default mongoose.model("Campaign", campaignSchema);
