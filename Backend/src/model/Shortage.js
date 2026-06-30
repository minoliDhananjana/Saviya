import mongoose from "mongoose";

const shortageSchema = new mongoose.Schema(
  {
    organisation: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    item:         { type: String, required: true, trim: true },
    type:         { type: String, required: true },
    zone:         { type: String, required: true },
    haveQuantity: { type: Number, required: true, min: 0 },
    needQuantity: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

export default mongoose.model("Shortage", shortageSchema);
