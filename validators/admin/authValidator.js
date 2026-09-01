const Joi = require("joi");

const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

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

  // Login must not enforce password creation policy. Existing credentials are
  // validated by the authentication service; strength rules belong to signup
  // and password-change flows.
  password: Joi.string().min(1).max(128).messages({
    "string.empty": "Password is required",
    "string.max": "Password must not exceed 128 characters",
  }),

  password_hash: Joi.string().min(1).max(128),
  passwordHash: Joi.string().min(1).max(128),
})
  .or("password", "password_hash", "passwordHash")
  .messages({
    "object.missing": "Password is required",
  })
  .unknown(false);


module.exports = {
  userSchema,
};
