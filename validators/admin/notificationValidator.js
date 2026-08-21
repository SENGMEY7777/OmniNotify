const Joi = require("joi");

const notificationSchema = Joi.object({
  template_id: Joi.string()
    .guid({
      version: ["uuidv4", "uuidv5"],
    })
    .required()
    .messages({
      "string.guid": "template_id must be a valid UUID",
      "any.required": "template_id is required",
    }),

  user_id: Joi.string()
    .guid({
      version: ["uuidv1", "uuidv4", "uuidv5"],
    })
    .required()
    .messages({
      "string.guid": "user_id must be a valid UUID",
      "any.required": "user_id is required",
    }),

  event_type: Joi.string()
    .trim()
    .uppercase()
    .valid(
      "SYSTEM_ALERT",
      "TRANSACTION_DEPOSIT",
      "TRANSACTION_TRANSFER",
      "TRANSACTION_WITHDRAW",
      "PAYMENT_BILL",
      "PAYMENT_FAILED"
    )
    .required()
    .messages({
      "string.empty": "event_type is required",
      "any.only": "Invalid event_type",
      "any.required": "event_type is required",
    }),

  title: Joi.string()
    .trim()
    .min(1)
    .max(255)
    .required()
    .messages({
      "string.empty": "title is required",
      "string.min": "title cannot be empty",
      "string.max": "title must not exceed 255 characters",
      "any.required": "title is required",
    }),

  body: Joi.string()
    .trim()
    .min(1)
    .max(5000)
    .required()
    .messages({
      "string.empty": "body is required",
      "string.min": "body cannot be empty",
      "string.max": "body must not exceed 5000 characters",
      "any.required": "body is required",
    }),

  channel: Joi.string()
    .trim()
    .uppercase()
    .valid(
      "IN_APP",
      "SMS",
      "EMAIL",
      "TELEGRAM",
      "PUSH"
    )
    .required()
    .messages({
      "string.empty": "channel is required",
      "any.only": "Invalid notification channel",
      "any.required": "channel is required",
    }),

  priority: Joi.string()
    .trim()
    .uppercase()
    .valid("LOW", "NORMAL", "HIGH", "CRITICAL")
    .default("NORMAL")
    .messages({
      "any.only":
        "priority must be LOW, NORMAL, HIGH, or CRITICAL",
    }),

  metadata: Joi.object({
    telegram_chat_id: Joi.string()
      .trim()
      .min(1)
      .required()
      .messages({
        "string.empty": "telegram_chat_id is required",
        "any.required": "telegram_chat_id is required",
      }),
  })
    .optional()
    .default({}),
})
  .options({
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: false,
  });

module.exports = notificationSchema;
