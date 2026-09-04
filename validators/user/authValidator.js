const Joi = require("joi");

const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{12,128}$/;

const registerSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(100).pattern(/^[\p{L}\p{M} .'-]+$/u).required().messages({
    "string.empty": "Full name is required",
    "string.min": "Full name must be at least 2 characters",
    "string.max": "Full name must not exceed 100 characters",
    "string.pattern.base": "Full name contains invalid characters",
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

  phone_number: Joi.string()
    .trim()
    .custom((val, helpers) => {
      const cleaned = String(val || '').replace(/[\s\-()]/g, '');
      if (/^(?:0[1-9]\d{7,8}|\+855[1-9]\d{7,8})$/.test(cleaned)) {
        return cleaned;
      }
      if (/^[1-9]\d{7,8}$/.test(cleaned)) {
        return '0' + cleaned;
      }
      return helpers.error('string.pattern.base');
    })
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.pattern.base": "Invalid Cambodian phone number. Use 9-10 local digits starting with 0 or the +855 format.",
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

}).unknown(false);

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
}).unknown(false);

const verificationQuerySchema = Joi.object({
  token: Joi.string().trim().hex().length(64).required().messages({
    "string.hex": "Verification token must be hexadecimal",
    "string.length": "Verification token is invalid",
    "any.required": "Verification token is required",
  }),
}).unknown(false);

const resendVerificationSchema = Joi.object({
  email: Joi.string().trim().lowercase().pattern(emailRegex).max(254).required(),
}).unknown(false);

const verifyOtpSchema = Joi.object({
  email: Joi.string().trim().lowercase().pattern(emailRegex).max(254).required(),
  otp: Joi.string().trim().pattern(/^[A-Za-z0-9]{6}$/).required().messages({
    "string.pattern.base": "OTP must be exactly 6 letters or numbers",
    "any.required": "OTP is required",
  }),
}).unknown(false);

const resetPasswordSchema = Joi.object({
  email: Joi.string().trim().lowercase().pattern(emailRegex).max(254).required(),
  otp: Joi.string().trim().pattern(/^[A-Za-z0-9]{6}$/).required(),
  new_password: Joi.string().pattern(passwordRegex),
  password: Joi.string().pattern(passwordRegex),
  password_hash: Joi.string().pattern(passwordRegex),
  confirm_password: Joi.string(),
}).or("new_password", "password", "password_hash").custom((value, helpers) => {
  const newPassword = value.new_password || value.password || value.password_hash;
  if (value.confirm_password !== undefined && value.confirm_password !== newPassword) {
    return helpers.error("any.only");
  }
  return value;
}).messages({
    "object.missing": "New password is required",
    "any.only": "Passwords do not match",
    "string.pattern.base": "Password must be 12-128 characters and contain uppercase, lowercase, number, and special character",
  }).unknown(false);

module.exports = {
  registerSchema,
  loginSchema,
  verificationQuerySchema,
  resendVerificationSchema,
  verifyOtpSchema,
  resetPasswordSchema,
};
