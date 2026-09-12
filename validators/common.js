const Joi = require("joi");

const uuid = Joi.string().guid({ version: ["uuidv1", "uuidv4", "uuidv5"] });
const eventTypes = [
  "SYSTEM_ALERT",
  "USER_LOGIN",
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

const auditQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  action: Joi.string().trim().max(64),
}).unknown(false);

const dateQuery = Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((value, helpers) => {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return helpers.error("date.invalid");
  }
  return value;
}).messages({
  "string.pattern.base": "Date must use YYYY-MM-DD format",
  "date.invalid": "Date must be a valid calendar date",
});

const notificationQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().trim().uppercase().valid("PENDING", "QUEUED", "DELIVERED", "FAILED", "READ", "CANCELLED"),
  channel: Joi.string().trim().uppercase().valid(...channels),
  priority: Joi.string().trim().uppercase().valid(...priorities),
  event_type: Joi.string().trim().uppercase().valid(...eventTypes),
  search: Joi.string().trim().max(100),
}).unknown(false);

const deliveryLogQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().trim().uppercase().max(30),
  provider: Joi.string().trim().max(50),
  channel: Joi.string().trim().uppercase().valid(...channels),
  notification_id: uuid,
  search: Joi.string().trim().max(100),
}).unknown(false);

const dashboardQuerySchema = Joi.object({
  days: Joi.number().integer().min(1).max(366).default(7),
  from: dateQuery,
  to: dateQuery,
}).custom((value, helpers) => {
  if (value.from && value.to && value.from > value.to) {
    return helpers.error("date.order");
  }
  return value;
}).messages({
  "date.order": "from must be before or equal to to",
});

module.exports = {
  uuid,
  eventTypes,
  channels,
  priorities,
  idParamsSchema,
  pageQuerySchema,
  auditQuerySchema,
  notificationQuerySchema,
  deliveryLogQuerySchema,
  dashboardQuerySchema,
};
