const jwt = require("jsonwebtoken");
const jwtConfig = require("../configs/jwt");
const pool = require("../configs/db");


const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const parts = typeof authHeader === "string" ? authHeader.trim().split(/\s+/) : [];

    if (parts.length !== 2 || parts[0].toLowerCase() !== "bearer" || !parts[1]) {
        return res.status(401).json({ result: false, message: "Unauthorized" });
    }

    try {
        const token = parts[1];
        const decoded = jwt.verify(token, jwtConfig.secret);
        const [rows] = await pool.query(
            `SELECT user_id, role, status, is_verified, is_active
               FROM users
              WHERE token = ?
                AND status = 1
                AND is_active = 1
              LIMIT 1`,
            [token]
        );
        const account = rows[0];

        if (!account || account.user_id !== decoded.id) {
            return res.status(401).json({ result: false, message: "Invalid token" });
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
        return res.status(401).json({ result: false, message: "Invalid token" });
    }
};

const requireRole = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ result: false, message: "Forbidden" });
    }
    return next();
};

module.exports = { authenticate, requireRole };
