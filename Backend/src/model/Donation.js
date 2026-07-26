import mongoose from "mongoose";

const donationSchema = new mongoose.Schema(
  {
    donor:         { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    campaign:      { type: mongoose.Schema.Types.ObjectId, ref: "Campaign", required: true },
    organisation:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    type:          { type: String, enum: ["Cash","Food","Medicine","Clothes"], required: true },
    amount:        { type: Number, default: 0 },
    paymentMethod: { type: String },
    depositReference: { type: String, trim: true }, // slip/reference no. for bank deposits
    paypalOrderId: { type: String }, // links a Pending PayPal donation to its order for capture verification
    stripePaymentIntentId: { type: String }, // links a Pending Stripe donation to its PaymentIntent for verification
    status:        { type: String, enum: ["Pending","Confirmed","Delivered"], default: "Confirmed" },
    receiptNo:     { type: String },
    isAnonymous:   { type: Boolean, default: false },
  },
  { timestamps: true }
);

donationSchema.index({ donor: 1 });
donationSchema.index({ campaign: 1 });
donationSchema.index({ organisation: 1 });

donationSchema.pre("save", function () {
  if (this.isNew) {
    this.receiptNo = `RCP-${Date.now().toString().slice(-6)}`;
  }
});

export default mongoose.model("Donation", donationSchema);
