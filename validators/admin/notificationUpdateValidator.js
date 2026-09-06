const Joi = require("joi");
const { eventTypes, channels, priorities } = require("../common");

module.exports = Joi.object({
  event_type: Joi.string().trim().uppercase().valid(...eventTypes),
  title: Joi.string().trim().min(1).max(255),
  body: Joi.string().trim().min(1).max(5000),
  channel: Joi.string().trim().uppercase().valid(...channels),
  priority: Joi.string().trim().uppercase().valid(...priorities),
  status: Joi.string().trim().uppercase().valid("PENDING", "QUEUED", "DELIVERED", "FAILED", "READ", "CANCELLED"),
  metadata: Joi.object().max(20).unknown(false),
}).min(1).unknown(false);
