const jwt = require("jsonwebtoken");
const jwtConfig = require("../configs/jwt");
const sessionModel = require("../models/sessionModel");
const sendResponse = require("../utils/responeHelper");


const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const parts = typeof authHeader === "string" ? authHeader.trim().split(/\s+/) : [];

    if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer" || !parts[1]) {
        return sendResponse(res, 401, false, "Unauthorized", null, { code: 'AUTHENTICATION_REQUIRED' });
    }

    try {
        const token = parts[1];
        const decoded = jwt.verify(token, jwtConfig.secret);
        const account = await sessionModel.findUserByToken(token);

        if (!account || account.user_id !== decoded.id) {
            return sendResponse(res, 401, false, "Invalid token", null, { code: 'INVALID_TOKEN' });
        }

        req.user = {
            id: account.user_id,
            role: account.role,
            status: Boolean(account.status),
            is_verified: Boolean(account.is_verified),
            is_active: Boolean(account.is_active),
        };
        req.token = token;
        return next();
    } catch (error) {
        return sendResponse(res, 401, false, "Invalid token", null, { code: 'INVALID_TOKEN' });
    }
};

const requireRole = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return sendResponse(res, 403, false, "Forbidden", null, { code: 'FORBIDDEN' });
    }
    return next();
};

module.exports = { authenticate, requireRole };
