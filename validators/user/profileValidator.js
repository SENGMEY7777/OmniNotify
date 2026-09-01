const Joi = require("joi");

const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

const updateProfileSchema = Joi.object({
    full_name: Joi.string().trim().min(2).max(100)
        .pattern(/^[\p{L}\p{M} .'-]+$/u),
    email: Joi.string().trim().lowercase().pattern(emailRegex).max(254),
    phone_number: Joi.string().trim().pattern(/^(?:0[1-9]\d{7,13}|\+[1-9]\d{6,14})$/),
    gender: Joi.number().integer().valid(0, 1),
    avatar_url: Joi.string().trim().uri({ scheme: ["http", "https"] }).allow(null),
}).min(1).unknown(false);

const avatarSchema = Joi.object({
    avatar_url: Joi.string().trim().uri({ scheme: ["http", "https"] }).allow(null),
}).unknown(false);

module.exports = { updateProfileSchema, avatarSchema };
