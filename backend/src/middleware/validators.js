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
  body("email")
    .isString().trim()
    .normalizeEmail({ gmail_remove_subaddress: false })
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Enter a valid email"),
  body("password")
    .isString().withMessage("Password is required")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 12, max: 128 }).withMessage("Password must contain between 12 and 128 characters"),
  body("role").isString().isIn(["donor", "organisation", "volunteer"]).withMessage("Invalid role"),
  body("name").custom((value, { req }) => {
    if (req.body.role !== "organisation" && (!value || !String(value).trim())) {
      throw new Error("Name is required");
    }
    return true;
  }),
  body("orgName").custom((value, { req }) => {
    if (req.body.role === "organisation" && (!value || !String(value).trim())) {
      throw new Error("Organisation name is required");
    }
    return true;
  }),
  body("registrationNo").custom((value, { req }) => {
    if (req.body.role === "organisation" && (!value || !String(value).trim())) {
      throw new Error("Registration number is required");
    }
    return true;
  }),
  body("contactPerson").custom((value, { req }) => {
    if (req.body.role === "organisation" && (!value || !String(value).trim())) {
      throw new Error("Contact person is required");
    }
    return true;
  }),
  body("district").custom((value, { req }) => {
    if (req.body.role === "volunteer" && (!value || !String(value).trim())) {
      throw new Error("District is required for volunteers");
    }
    return true;
  }),
  handleValidation,
];

export const validateForgotPassword = [
  body("email").optional({ values: "falsy" }).isString().trim().isEmail().withMessage("Enter a valid email"),
  handleValidation,
];

export const validateResetPassword = [
  body("token").isString().notEmpty().withMessage("Token is required"),
  body("password").isString().isLength({ min: 12 }).withMessage("Password must be at least 12 characters"),
  handleValidation,
];
