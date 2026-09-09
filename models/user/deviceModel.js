const pool = require('../../configs/db');

const listByUser = async (userId) => {
    const [rows] = await pool.query(
        `SELECT device_id, user_id, socket_id, device_type, is_active,
                last_seen_at, created_at
           FROM user_devices
          WHERE user_id = ?
          ORDER BY is_active DESC, last_seen_at DESC`,
        [userId]
    );
    return rows;
};

const upsert = async ({ deviceId, userId, socketId, deviceType }) => {
    await pool.query(
        `INSERT INTO user_devices
            (device_id, user_id, socket_id, device_type, is_active, last_seen_at, created_at)
         VALUES (?, ?, ?, ?, 1, NOW(), NOW())
         ON DUPLICATE KEY UPDATE
            user_id = VALUES(user_id),
            socket_id = VALUES(socket_id),
            device_type = VALUES(device_type),
            is_active = 1,
            last_seen_at = NOW()`,
        [deviceId, userId, socketId || null, deviceType || 'Unknown device']
    );
};

const markInactiveBySocket = async (socketId) => {
    if (!socketId) return;
    await pool.query(
        `UPDATE user_devices
            SET is_active = 0, last_seen_at = NOW()
          WHERE socket_id = ?`,
        [socketId]
    );
};

const revoke = async (deviceId, userId) => {
    const [result] = await pool.query(
        `UPDATE user_devices
            SET is_active = 0, socket_id = NULL, last_seen_at = NOW()
          WHERE device_id = ? AND user_id = ?`,
        [deviceId, userId]
    );
    return result.affectedRows > 0;
};

module.exports = { listByUser, upsert, markInactiveBySocket, revoke };
