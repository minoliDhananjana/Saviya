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
    providerAmountUsd: { type: Number, min: 0 },
    creditedAt: { type: Date },
    status:        { type: String, enum: ["Pending","Confirmed","Delivered"], default: "Confirmed" },
    receiptNo:     { type: String },
    isAnonymous:   { type: Boolean, default: false },
    delivery: {
      method: { type: String, enum: ["dropoff", "pickup"] },
      centre: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      pickupAddress: { type: String, trim: true },
      pickupDate: { type: Date },
      pickupTime: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

donationSchema.index({ donor: 1 });
donationSchema.index({ campaign: 1 });
donationSchema.index({ organisation: 1 });
donationSchema.index({ paypalOrderId: 1 }, { unique: true, sparse: true });
donationSchema.index({ stripePaymentIntentId: 1 }, { unique: true, sparse: true });
donationSchema.index({ receiptNo: 1 }, { unique: true, sparse: true });

donationSchema.pre("save", function () {
  if (this.isNew) {
    this.receiptNo = `RCP-${this._id.toString().slice(-10).toUpperCase()}`;
  }
});

export default mongoose.model("Donation", donationSchema);
