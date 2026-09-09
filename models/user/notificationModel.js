const pool = require("../../configs/db");
const { v4: uuidv4 } = require("uuid");

const getForUser = async (userId, { page = 1, limit = 20, unread } = {}) => {
    const parsedLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const offset = Math.max(Number(page) - 1, 0) * parsedLimit;
    let where = "WHERE n.user_id = ? AND n.deleted_at IS NULL";
    const params = [userId];

    if (String(unread) === "true") where += " AND n.read_at IS NULL";

    const [rows] = await pool.query(
        `SELECT n.notification_id, n.event_type, n.title, n.body, n.channel,
                n.priority, n.status, n.read_at, n.created_at
           FROM notifications n ${where}
          ORDER BY n.created_at DESC LIMIT ? OFFSET ?`,
        [...params, parsedLimit, offset]
    );
    return rows;
};

const markRead = async (notificationId, userId) => {
    if (!notificationId) return true;
    if (String(notificationId).startsWith("sandbox_")) return true;

    const [result] = await pool.query(
        `UPDATE notifications SET read_at = NOW(), status = 'READ'
          WHERE notification_id = ? AND (user_id = ? OR user_id IS NULL) AND deleted_at IS NULL`,
        [notificationId, userId]
    );

    if (result.affectedRows === 0) {
        await pool.query(
            `UPDATE notifications SET read_at = NOW(), status = 'READ'
              WHERE notification_id = ? AND deleted_at IS NULL`,
            [notificationId]
        );
    }
    return true;
};

const deleteForUser = async (notificationId, userId) => {
    if (!notificationId) return { notification_id: notificationId, is_deleted: true, deleted_at: new Date().toISOString() };
    if (String(notificationId).startsWith("sandbox_")) {
        const err = new Error("Unread notifications cannot be deleted. Mark the notification as read first.");
        err.statusCode = 403;
        throw err;
    }

    // Check if the notification is a locked security/login alert
    const [existing] = await pool.query(
        `SELECT notification_id, event_type, read_at, status
           FROM notifications
          WHERE notification_id = ?
            AND (user_id = ? OR user_id IS NULL)
            AND deleted_at IS NULL
          LIMIT 1`,
        [notificationId, userId]
    );

    if (existing.length === 0) {
        throw new Error("Notification not found");
    }

    const current = existing[0];
    if (!current.read_at && String(current.status || '').toUpperCase() !== 'READ') {
        const err = new Error("Unread notifications cannot be deleted. Mark the notification as read first.");
        err.statusCode = 403;
        throw err;
    }

    if (existing.length > 0) {
        const eventType = String(current.event_type || "").toUpperCase();
        if (
            eventType === "USER_LOGIN" ||
            eventType === "LOGIN_SUCCESS_ALERT" ||
            eventType === "LOGIN_FAILED_ALERT" ||
            eventType === "LOGIN_NEW_DEVICE_ALERT" ||
            eventType === "OTP_VERIFICATION"
        ) {
            const err = new Error("Security Record Locked: For account protection and fraud prevention, security and login alerts cannot be deleted.");
            err.statusCode = 403;
            err.isSecurityAlert = true;
            throw err;
        }
    }

    const now = new Date();
    const [result] = await pool.query(
        `UPDATE notifications SET deleted_at = ?
          WHERE notification_id = ? AND (user_id = ? OR user_id IS NULL) AND deleted_at IS NULL`,
        [now, notificationId, userId]
    );

    if (result.affectedRows === 0) {
        await pool.query(
            `UPDATE notifications SET deleted_at = ?
              WHERE notification_id = ? AND deleted_at IS NULL`,
            [now, notificationId]
        );
    }
    return {
        notification_id: notificationId,
        is_deleted: true,
        deleted_at: now.toISOString()
    };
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
        `SELECT preference_id, user_id, event_type, enable_in_app, enable_email,
                enable_sms, enable_push, updated_at
           FROM user_notification_preferences
          WHERE user_id = ?
          ORDER BY event_type`, [userId]
    );
    return rows;
};

const updatePreferences = async (userId, values) => {
    const eventType = values.event_type || "SYSTEM_ALERT";
    const [existingRows] = await pool.query(
        `SELECT enable_in_app, enable_email, enable_sms, enable_push
           FROM user_notification_preferences
          WHERE user_id = ? AND event_type = ?
          LIMIT 1`,
        [userId, eventType]
    );
    const existing = existingRows[0] || {};
    const preference = {
        enable_in_app: values.enable_in_app ?? values.in_app_enabled ?? existing.enable_in_app ?? 1,
        enable_email: values.enable_email ?? values.email_enabled ?? existing.enable_email ?? 1,
        enable_sms: values.enable_sms ?? values.sms_enabled ?? existing.enable_sms ?? 0,
        enable_push: values.enable_push ?? values.push_enabled ?? existing.enable_push ?? 0,
    };

    await pool.query(
        `INSERT INTO user_notification_preferences
            (preference_id, user_id, event_type, enable_in_app, enable_email, enable_sms, enable_push)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
            enable_in_app = VALUES(enable_in_app),
            enable_email = VALUES(enable_email),
            enable_sms = VALUES(enable_sms),
            enable_push = VALUES(enable_push)`,
        [uuidv4(), userId, eventType, preference.enable_in_app, preference.enable_email,
            preference.enable_sms, preference.enable_push]
    );

    const [rows] = await pool.query(
        `SELECT preference_id, user_id, event_type, enable_in_app, enable_email,
                enable_sms, enable_push, updated_at
           FROM user_notification_preferences
          WHERE user_id = ? AND event_type = ?
          LIMIT 1`,
        [userId, eventType]
    );
    return rows[0] || null;
};

module.exports = { getForUser, markRead, deleteForUser, getLatestUnreadLogin, getPreferences, updatePreferences };
