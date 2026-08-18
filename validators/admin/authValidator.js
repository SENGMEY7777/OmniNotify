const Joi = require("joi");

const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]).{12,128}$/;

const userSchema = Joi.object({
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

  password: Joi.string()
    .pattern(passwordRegex)
    .max(128)
    .messages({
      "string.empty": "Password is required",
      "string.pattern.base":
        "Password must be 12-128 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character",
      "string.max": "Password must not exceed 128 characters",
    }),

  password_hash: Joi.string().min(1).max(128),
  passwordHash: Joi.string().min(1).max(128),
})
  .or("password", "password_hash", "passwordHash")
  .messages({
    "object.missing": "Password is required",
  })
  .unknown(true);


module.exports = {
  userSchema,
};
