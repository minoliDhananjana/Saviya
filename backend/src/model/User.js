import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 12,
      select: false,
    },
    role: {
      type: String,
      enum: ["donor", "organisation", "volunteer", "admin"],
      required: true,
    },

    // --- Donor fields ---
    nic: { type: String, trim: true },
    mobile: { type: String, trim: true },
    dob: { type: Date },
    district: { type: String, trim: true },
    address: { type: String, trim: true },
    givingPreferences: {
      taxReceiptName: { type: String },
      defaultType: { type: String, enum: ["cash", "food", "medicine", "clothes"] },
      causes: [{ type: String }],
      donateAnonymously: { type: Boolean, default: false },
    },
    emailNotifications: {
      confirmations: { type: Boolean, default: true },
      milestones: { type: Boolean, default: true },
      closure: { type: Boolean, default: true },
    },

    // --- Organisation fields ---
    orgName: {
      type: String,
      trim: true,
      required() { return this.role === "organisation"; },
    },
    registrationNo: {
      type: String,
      trim: true,
      required() { return this.role === "organisation"; },
    },
    contactPerson: {
      type: String,
      trim: true,
      required() { return this.role === "organisation"; },
    },
    documents: [{ type: String }],
    isVerified: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    bankDetails: {
      bankName: { type: String, trim: true },
      accountName: { type: String, trim: true },
      accountNumber: { type: String, trim: true },
      branch: { type: String, trim: true },
    },
    // GeoJSON location of the org's relief centre, set via the browser's
    // geolocation API — used to find the nearest orgs for in-kind donations.
    // No defaults here: a 2dsphere index requires this to be either fully
    // absent or a complete { type, coordinates } pair, never partial.
    location: {
      type: { type: String, enum: ["Point"] },
      coordinates: { type: [Number] },
    },

    // --- Volunteer fields ---
    skills: [{ type: String }],
    availability: [{ type: String }],
    emergencyContact: { type: String, trim: true },
    volunteerTaskReminders: { type: Boolean, default: true },

    // --- Password reset ---
    resetPasswordToken:  { type: String, select: false },
    resetPasswordExpire: { type: Date, select: false },

    // --- Common ---
    avatar: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ location: "2dsphere" });
userSchema.index(
  { registrationNo: 1 },
  { unique: true, partialFilterExpression: { role: "organisation", registrationNo: { $type: "string" } } }
);

// Hash password before save
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare entered password with hashed
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
