import crypto from "node:crypto";
import User from "../model/User.js";
import generateToken from "../utils/generateToken.js";
import { sendEmail } from "../services/emailService.js";
import serverError from "../utils/serverError.js";

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
  verificationStatus: user.verificationStatus,
  orgName: user.orgName,
  registrationNo: user.registrationNo,
  district: user.district,
  skills: user.skills,
  availability: user.availability,
  bankDetails: user.bankDetails,
  location: user.location,
  nic: user.nic,
  dob: user.dob,
  mobile: user.mobile,
  address: user.address,
  givingPreferences: user.givingPreferences,
  emailNotifications: user.emailNotifications,
  emergencyContact: user.emergencyContact,
  volunteerTaskReminders: user.volunteerTaskReminders,
});

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({ success: false, message: "Role is required" });
    }

    // Admin accounts are provisioned directly (see AdminLoginPage) — never
    // through public self-registration.
    if (!["donor", "organisation", "volunteer"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    // Build user data based on role
    let userData = {
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role,
    };

    if (role === "donor") {
      // Donors are auto-approved — no admin review needed
      userData = { ...userData, verificationStatus: "approved", isVerified: true };
    }

    if (role === "organisation") {
      // Use contactPerson or orgName as the account name if name not supplied
      userData = {
        ...userData,
        name: req.body.name || req.body.contactPerson || req.body.orgName,
        orgName: req.body.orgName,
        registrationNo: req.body.registrationNo,
        contactPerson: req.body.contactPerson,
        documents: Array.isArray(req.body.documents) ? req.body.documents.slice(0, 5) : [],
        verificationStatus: "pending",
        isVerified: false,
      };
    }

    if (role === "volunteer") {
      userData = {
        ...userData,
        district: req.body.district,
        skills: req.body.skills || [],
        availability: req.body.availability || [],
        verificationStatus: "pending",
        isVerified: false,
      };
    }

    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const user = await User.create(userData);

    // Send confirmation email based on role (async — don't wait)
    if (role === "donor") {
      sendEmail(user.email, "donorRegistrationConfirm", user);
    } else if (role === "organisation") {
      sendEmail(user.email, "orgRegistrationConfirm", user);
    } else if (role === "volunteer") {
      sendEmail(user.email, "volunteerRegistrationConfirm", user);
    }

    // Orgs/volunteers need admin approval first — don't hand out a working
    // session token yet (mirrors the pending check in login()). Without this,
    // a newly-registered, unapproved account could call the real API directly,
    // making the approval step purely cosmetic.
    if (user.verificationStatus === "pending") {
      return res.status(201).json({
        success: true,
        pendingApproval: true,
        message: "Registration submitted! Your account is pending admin review.",
        user: formatUser(user),
      });
    }

    generateToken(res, user._id);
    res.status(201).json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    serverError(res, error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: "Account is deactivated" });
    }

    // Block volunteers and orgs (not donors) that haven't been approved yet
    if ((user.role === "volunteer" || user.role === "organisation") && user.verificationStatus === "pending") {
      return res.status(403).json({
        success: false,
        pendingApproval: true,
        message: "Your registration is pending admin review. You'll receive an email once approved.",
      });
    }
    if ((user.role === "volunteer" || user.role === "organisation") && user.verificationStatus === "rejected") {
      return res.status(403).json({
        success: false,
        message: "Your registration was not approved. Please contact support@saviya.lk.",
      });
    }

    generateToken(res, user._id);

    res.json({
      success: true,
      message: user.role === "organisation"
        ? "Your organisation has been approved. Welcome to Saviya!"
        : user.role === "volunteer"
          ? "Your volunteer account has been approved. Welcome to Saviya!"
          : "Welcome back!",
      user: formatUser(user),
    });
  } catch (error) {
    serverError(res, error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logout = (req, res) => {
  res.cookie("jwt", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(0),
  });
  res.json({ success: true, message: "Logged out successfully" });
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (error) {
    serverError(res, error);
  }
};

// @desc    Update the logged-in user's own editable profile fields
// @route   PATCH /api/auth/me
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    // Whitelist per role — never let a user touch verification/role/account fields.
    const ALLOWED = {
      donor: ["name", "nic", "dob", "mobile", "district", "address", "givingPreferences", "emailNotifications"],
      volunteer: ["name", "mobile", "nic", "emergencyContact", "district", "skills", "availability", "volunteerTaskReminders"],
      organisation: ["contactPerson"],
      admin: ["name"],
    };
    const allowed = ALLOWED[req.user.role] || [];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
    res.json({ success: true, user: formatUser(user) });
  } catch (error) {
    serverError(res, error);
  }
};

// @desc    Request a password reset link
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = email ? await User.findOne({ email }) : null;

    // Always respond the same way whether or not the email exists, so this
    // endpoint can't be used to find out which emails are registered.
    const genericResponse = { success: true, message: "If that email is registered, a reset link has been sent." };

    if (!user) return res.json(genericResponse);

    const rawToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;
    // No email provider is configured yet (Nodemailer is installed but not
    // wired up) — log the link server-side for now instead of emailing it.
    const sent = await sendEmail(user.email, "passwordReset", { name: user.name, resetUrl });
    if (!sent) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
    }

    res.json(genericResponse);
  } catch (error) {
    serverError(res, error);
  }
};

// @desc    Reset password using a token from the forgot-password step
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ success: false, message: "Token and new password are required" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select("+resetPasswordToken +resetPasswordExpire");

    if (!user) {
      return res.status(400).json({ success: false, message: "Reset link is invalid or has expired" });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ success: true, message: "Password has been reset — you can now log in" });
  } catch (error) {
    serverError(res, error);
  }
};
