const pool = require("../../configs/db");

const getForUser = async (userId, { page = 1, limit = 20, unread } = {}) => {
    const parsedLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const offset = Math.max(Number(page) - 1, 0) * parsedLimit;
    let where = "WHERE n.user_id = ? AND n.deleted_at IS NULL";
    const params = [userId];

    if (String(unread) === "true") where += " AND n.read_at IS NULL";

    const [rows] = await pool.query(
        `SELECT n.notification_id, n.event_type, n.title, n.body, n.channel,
                n.priority, n.status, n.metadata, n.read_at, n.created_at
           FROM notifications n ${where}
          ORDER BY n.created_at DESC LIMIT ? OFFSET ?`,
        [...params, parsedLimit, offset]
    );
    return rows;
};

const markRead = async (notificationId, userId) => {
    const [result] = await pool.query(
        `UPDATE notifications SET read_at = NOW(), status = 'READ'
          WHERE notification_id = ? AND user_id = ? AND deleted_at IS NULL`,
        [notificationId, userId]
    );
    return result.affectedRows > 0;
};

const deleteForUser = async (notificationId, userId) => {
    const [result] = await pool.query(
        `UPDATE notifications SET deleted_at = NOW()
          WHERE notification_id = ? AND user_id = ? AND deleted_at IS NULL`,
        [notificationId, userId]
    );
    return result.affectedRows > 0;
};

const getLatestUnreadLogin = async (userId) => {
    const [rows] = await pool.query(
        `SELECT notification_id, template_id, user_id, event_type, title, body,
                channel, priority, status, metadata, read_at, created_at
           FROM notifications
          WHERE user_id = ? AND event_type = 'USER_LOGIN'
            AND channel IN ('PUSH', 'ALL')
            AND read_at IS NULL AND deleted_at IS NULL
          ORDER BY created_at DESC
          LIMIT 1`,
        [userId]
    );
    return rows[0] || null;
};

const getPreferences = async (userId) => {
    const [rows] = await pool.query(
        "SELECT * FROM user_preferences WHERE user_id = ? LIMIT 1", [userId]
    );
    return rows[0] || null;
};

const updatePreferences = async (userId, values) => {
    const allowed = ["email_enabled", "push_enabled", "sms_enabled"];
    const updates = allowed.filter((key) => values[key] !== undefined);
    if (!updates.length) return getPreferences(userId);

    const assignments = updates.map((key) => `${key} = ?`).join(", ");
    await pool.query(
        `INSERT INTO user_preferences (user_id, ${updates.join(", ")})
         VALUES (?, ${updates.map(() => "?").join(", ")})
         ON DUPLICATE KEY UPDATE ${assignments}`,
        [userId, ...updates.map((key) => Boolean(values[key])),
            ...updates.map((key) => Boolean(values[key]))]
    );
    return getPreferences(userId);
};

module.exports = { getForUser, markRead, deleteForUser, getLatestUnreadLogin, getPreferences, updatePreferences };
