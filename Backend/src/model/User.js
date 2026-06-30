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
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["donor", "organisation", "volunteer", "admin"],
      required: true,
    },

    // --- Donor fields ---
    nic: { type: String, trim: true },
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
    orgName: { type: String, trim: true },
    registrationNo: { type: String, trim: true },
    contactPerson: { type: String, trim: true },
    documents: [{ type: String }],
    isVerified: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // --- Volunteer fields ---
    skills: [{ type: String }],
    availability: [{ type: String }],

    // --- Admin fields ---
    accessCode: { type: String, select: false },

    // --- Common ---
    avatar: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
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
