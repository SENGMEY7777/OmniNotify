const crypto = require("crypto");
const pool = require("../configs/db");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const create = async ({ sessionId, userId, token, ipAddress, userAgent, expiresAt }) => {
    await pool.query(
        `INSERT INTO sessions
            (session_id, user_id, token_hash, ip_address, user_agent, expires_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [sessionId, userId, hashToken(token), ipAddress || "unknown", userAgent || null, expiresAt]
    );
};

const findUserByToken = async (token) => {
    const [rows] = await pool.query(
        `SELECT u.user_id, u.role, u.status, u.is_verified, u.is_active
           FROM sessions s
           JOIN users u ON u.user_id = s.user_id
          WHERE s.token_hash = ? AND s.expires_at > NOW()
            AND u.status = 1 AND u.is_active = 1
          LIMIT 1`,
        [hashToken(token)]
    );
    return rows[0];
};

const removeByToken = async (token) => {
    const [result] = await pool.query("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
    return result.affectedRows > 0;
};

module.exports = { create, findUserByToken, removeByToken };
