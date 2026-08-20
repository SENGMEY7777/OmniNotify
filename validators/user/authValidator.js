const Joi = require("joi");

const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9-]+\.)+com$/i;

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{12,128}$/;

const registerSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(100).required().messages({
    "string.empty": "Full name is required",
    "string.min": "Full name must be at least 2 characters",
    "string.max": "Full name must not exceed 100 characters",
    "any.required": "Full name is required",
  }),

  email: Joi.string()
    .trim()
    .lowercase()
    .pattern(emailRegex)
    .max(254)
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.pattern.base": "Please provide a valid email address",
      "string.max": "Email must not exceed 254 characters",
      "any.required": "Email is required",
    }),

  phone_number: Joi.string().trim().min(7).max(20).required().messages({
    "string.empty": "Phone number is required",
    "string.min": "Phone number must be at least 7 characters",
    "string.max": "Phone number must not exceed 20 characters",
    "any.required": "Phone number is required",
  }),

  password_hash: Joi.string()
    .pattern(passwordRegex)
    .required()
    .messages({
      "string.empty": "Password is required",
      "string.pattern.base":
        "Password must be 12-128 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character",
      "any.required": "Password is required",
    }),

  role: Joi.string().valid("user", "admin", "service").optional(),
  status: Joi.number().valid(0, 1).optional(),
}).unknown(true);

const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .pattern(emailRegex)
    .max(254)
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.pattern.base": "Please provide a valid email address",
      "string.max": "Email must not exceed 254 characters",
      "any.required": "Email is required",
    }),

  password_hash: Joi.string().min(1).required().messages({
    "string.empty": "Password is required",
    "any.required": "Password is required",
  }),
}).unknown(true);

module.exports = {
  registerSchema,
  loginSchema,
};
