import express from "express";
import rateLimit from "express-rate-limit";
import { register, login, logout, getMe, updateProfile, forgotPassword, resetPassword } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateLogin, validateRegister, validateForgotPassword, validateResetPassword } from "../middleware/validators.js";

const router = express.Router();

// Credential-guessing / brute-force protection on the endpoints an attacker
// would actually hammer. Keyed by IP (express-rate-limit default).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts. Please try again later." },
});

router.post("/register", authLimiter, validateRegister, register);
router.post("/login", authLimiter, validateLogin, login);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);
router.patch("/me", protect, updateProfile);
router.post("/forgot-password", authLimiter, validateForgotPassword, forgotPassword);
router.post("/reset-password", authLimiter, validateResetPassword, resetPassword);

export default router;
