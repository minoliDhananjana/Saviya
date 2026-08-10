import jwt from "jsonwebtoken";
import User from "../model/User.js";

// Protect routes — must be logged in
export const protect = async (req, res, next) => {
  let token;

  // Check Authorization header first, then cookie
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (user?.isActive && !(
      (user.role === "organisation" || user.role === "volunteer") &&
      user.verificationStatus !== "approved"
    )) {
      req.user = user;
    }

    if (!req.user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    if (!req.user.isActive) {
      return res.status(403).json({ success: false, message: "Account is deactivated" });
    }

    if (
      (req.user.role === "organisation" || req.user.role === "volunteer") &&
      req.user.verificationStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        pendingApproval: req.user.verificationStatus === "pending",
        message: req.user.verificationStatus === "pending"
          ? "Your registration is pending admin review."
          : "Your registration was not approved.",
      });
    }

    next();
  } catch {
    return res.status(401).json({ success: false, message: "Not authorized, token invalid" });
  }
};

// Like protect, but doesn't reject when there's no/invalid token — just
// leaves req.user unset. Used on otherwise-public routes that reveal a
// little more (e.g. an org's bank details) once a donor is logged in.
export const protectOptional = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
  } catch {
    // ignore invalid/expired token — proceed as anonymous
  }
  next();
};

// Restrict to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized for this action",
      });
    }

    // Orgs/volunteers can't act until admin-approved — checked here too (not
    // just at login) so a token issued before approval, or any other future
    // path to a token, can't be used to bypass the approval workflow.
    if (
      (req.user.role === "organisation" || req.user.role === "volunteer") &&
      req.user.verificationStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        pendingApproval: true,
        message: "Your registration is pending admin review.",
      });
    }

    next();
  };
};
