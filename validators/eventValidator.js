const Joi = require("joi");
const { uuid, channels, priorities } = require("./common");

const metadata = Joi.object().max(20).unknown(false).default({});

const transactionSchema = Joi.object({
  user_id: uuid,
  template_id: uuid,
  amount: Joi.number().precision(2).min(-999999999999).max(999999999999).required(),
  currency: Joi.string().trim().uppercase().pattern(/^[A-Z]{3}$/).default("USD"),
  account_number: Joi.string().trim().max(32).pattern(/^[A-Za-z0-9 -]+$/),
  remaining_balance: Joi.number().precision(2).min(-999999999999).max(999999999999),
  ref_id: Joi.string().trim().max(100).pattern(/^[A-Za-z0-9._:/-]+$/),
  event_type: Joi.string().trim().uppercase().valid(
    "TRANSACTION_DEPOSIT", "TRANSACTION_TRANSFER", "TRANSACTION_WITHDRAW", "PAYMENT_BILL", "PAYMENT_FAILED"
  ).default("TRANSACTION_DEPOSIT"),
  channel: Joi.string().trim().uppercase().valid(...channels).default("TELEGRAM"),
  priority: Joi.string().trim().uppercase().valid(...priorities).default("NORMAL"),
  title: Joi.string().trim().min(1).max(255),
  body: Joi.string().trim().min(1).max(5000),
  metadata,
}).or("user_id", "account_number").unknown(false);

const otpSchema = Joi.object({
  user_id: uuid.required(),
  otp_code: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
    "string.pattern.base": "Banking OTP must be exactly 6 digits",
    "any.required": "Banking OTP is required",
  }),
  expires_in_minutes: Joi.number().integer().min(1).max(30).default(5),
  channel: Joi.string().trim().uppercase().valid("TELEGRAM", "PUSH", "EMAIL", "SMS", "IN_APP").default("TELEGRAM"),
  metadata: Joi.object({
    telegram_chat_id: Joi.string().trim().max(64).pattern(/^-?\d+$/),
  }).max(5).unknown(false).default({}),
}).unknown(false);

const loginEventSchema = Joi.object({
  user_id: uuid.required(),
  status: Joi.string().trim().uppercase().valid("SUCCESS", "SUCCEEDED", "LOGIN_SUCCESS", "FAILED", "FAILURE", "LOGIN_FAILED"),
  login_status: Joi.string().trim().uppercase().valid("SUCCESS", "SUCCEEDED", "LOGIN_SUCCESS", "FAILED", "FAILURE", "LOGIN_FAILED"),
  ip_address: Joi.string().trim().max(45).ip({ version: ["ipv4", "ipv6"] }).required(),
  device_type: Joi.string().trim().min(1).max(100).required(),
  location: Joi.string().trim().min(1).max(255).required(),
  datetime: Joi.date().iso().required(),
  new_device: Joi.boolean().truthy("true").falsy("false"),
  new_ip: Joi.boolean().truthy("true").falsy("false"),
  is_new_device: Joi.boolean().truthy("true").falsy("false"),
  is_new_ip: Joi.boolean().truthy("true").falsy("false"),
}).or("status", "login_status").unknown(false);

module.exports = { transactionSchema, otpSchema, loginEventSchema };
