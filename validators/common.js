const Joi = require("joi");

const uuid = Joi.string().guid({ version: ["uuidv1", "uuidv4", "uuidv5"] });
const eventTypes = [
  "SYSTEM_ALERT",
  "TRANSACTION_DEPOSIT",
  "TRANSACTION_TRANSFER",
  "TRANSACTION_WITHDRAW",
  "PAYMENT_BILL",
  "PAYMENT_FAILED",
  "OTP_VERIFICATION",
  "LOGIN_SUCCESS_ALERT",
  "LOGIN_FAILED_ALERT",
  "LOGIN_NEW_DEVICE_ALERT",
];
const channels = ["IN_APP", "SMS", "EMAIL", "TELEGRAM", "PUSH"];
const priorities = ["LOW", "NORMAL", "HIGH", "CRITICAL"];

const idParamsSchema = Joi.object({
  id: uuid.required().messages({
    "string.guid": "id must be a valid UUID",
    "any.required": "id is required",
  }),
}).unknown(false);

const pageQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  unread: Joi.boolean().truthy("true").falsy("false"),
}).unknown(false);

module.exports = { uuid, eventTypes, channels, priorities, idParamsSchema, pageQuerySchema };
