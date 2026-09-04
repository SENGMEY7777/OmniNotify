const Joi = require("joi");

const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

const updateProfileSchema = Joi.object({
    full_name: Joi.string().trim().min(2).max(100)
        .pattern(/^[\p{L}\p{M} .'-]+$/u),
    email: Joi.string().trim().lowercase().pattern(emailRegex).max(254),
    phone_number: Joi.string()
        .trim()
        .custom((val, helpers) => {
            const cleaned = String(val || '').replace(/[\s\-()]/g, '');
            if (/^(?:0[1-9]\d{7,8}|\+855[1-9]\d{7,8})$/.test(cleaned)) {
                return cleaned;
            }
            if (/^[1-9]\d{7,8}$/.test(cleaned)) {
                return '0' + cleaned;
            }
            return helpers.error('string.pattern.base');
        })
        .messages({
            "string.pattern.base": "Invalid Cambodian phone number. Use 9-10 local digits starting with 0 or the +855 format.",
        }),
    gender: Joi.number().integer().valid(0, 1),
    avatar_url: Joi.string().trim().uri({ scheme: ["http", "https"] }).allow(null),
}).min(1).unknown(false);

const avatarSchema = Joi.object({
    avatar_url: Joi.string().trim().uri({ scheme: ["http", "https"] }).allow(null),
}).unknown(false);

module.exports = { updateProfileSchema, avatarSchema };
