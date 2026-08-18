const Joi = require("joi");

const eventSchema = Joi.object({
  event_type: Joi.string()
    .trim()
    .uppercase()
    .valid(
      "TRANSACTION_DEPOSIT",
      "TRANSACTION_TRANSFER",
      "TRANSACTION_WITHDRAW",
      "PAYMENT_BILL",
      "PAYMENT_FAILED"
    )
    .required()
    .messages({
      "string.empty": "event_type is required",
      "any.only":
        "event_type must be one of TRANSACTION_DEPOSIT, TRANSACTION_TRANSFER, TRANSACTION_WITHDRAW, PAYMENT_BILL, PAYMENT_FAILED",
      "any.required": "event_type is required",
    }),

  title_template: Joi.string()
    .trim()
    .min(1)
    .max(255)
    .required()
    .messages({
      "string.empty": "title_template is required",
      "string.min": "title_template cannot be empty",
      "string.max": "title_template must not exceed 255 characters",
      "any.required": "title_template is required",
    }),

  body_template: Joi.string()
    .trim()
    .min(1)
    .max(2000)
    .required()
    .messages({
      "string.empty": "body_template is required",
      "string.min": "body_template cannot be empty",
      "string.max": "body_template must not exceed 2000 characters",
      "any.required": "body_template is required",
    }),

  default_channel: Joi.string()
    .trim()
    .uppercase()
    .valid("IN_APP", "SMS", "EMAIL")
    .required()
    .messages({
      "string.empty": "default_channel is required",
      "any.only": "default_channel must be IN_APP or SMS",
      "any.required": "default_channel is required",
    }),

  is_active: Joi.number()
    .integer()
    .valid(0, 1)
    .required()
    .messages({
      "number.base": "is_active must be a number",
      "number.integer": "is_active must be an integer",
      "any.only": "is_active must be either 0 or 1",
      "any.required": "is_active is required",
    }),
});

module.exports = { eventSchema };