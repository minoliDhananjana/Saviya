import { body, validationResult } from "express-validator";

export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
};

export const validateLogin = [
  body("email").isString().trim().notEmpty().withMessage("Email is required").isEmail().withMessage("Enter a valid email"),
  body("password").isString().notEmpty().withMessage("Password is required"),
  handleValidation,
];

export const validateRegister = [
  body("email").isString().trim().notEmpty().withMessage("Email is required").isEmail().withMessage("Enter a valid email"),
  body("password").isString().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("role").isString().isIn(["donor", "organisation", "volunteer"]).withMessage("Invalid role"),
  handleValidation,
];

export const validateForgotPassword = [
  body("email").optional({ values: "falsy" }).isString().trim().isEmail().withMessage("Enter a valid email"),
  handleValidation,
];

export const validateResetPassword = [
  body("token").isString().notEmpty().withMessage("Token is required"),
  body("password").isString().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  handleValidation,
];
