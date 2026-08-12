import mongoose from "mongoose";

const shortageSchema = new mongoose.Schema(
  {
    organisation: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    item:         { type: String, required: true, trim: true },
    type:         { type: String, enum: ["Food", "Medicine", "Clothing", "Shelter", "Water"], required: true },
    zone:         { type: String, required: true },
    haveQuantity: { type: Number, required: true, min: 0 },
    needQuantity: { type: Number, required: true, min: 1 },
    unit:         { type: String, enum: ["kg", "packs", "boxes", "litres", "items"], default: "items" },
  },
  { timestamps: true }
);

shortageSchema.index({ organisation: 1, createdAt: -1 });

export default mongoose.model("Shortage", shortageSchema);
