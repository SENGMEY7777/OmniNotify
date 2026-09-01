const Joi = require("joi");
const { eventTypes } = require("./common");

const preferenceValue = Joi.alternatives().try(Joi.boolean(), Joi.number().integer().valid(0, 1));

const preferencesSchema = Joi.object({
  event_type: Joi.string().trim().uppercase().valid(...eventTypes).default("SYSTEM_ALERT"),
  enable_in_app: preferenceValue,
  enable_email: preferenceValue,
  enable_sms: preferenceValue,
  enable_push: preferenceValue,
  in_app_enabled: preferenceValue,
  email_enabled: preferenceValue,
  sms_enabled: preferenceValue,
  push_enabled: preferenceValue,
}).unknown(false);

module.exports = { preferencesSchema };
