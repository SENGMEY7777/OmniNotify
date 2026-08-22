const pool = require("../../configs/db");
const crypto = require("crypto");


const findNotifyById = async (id) => {
    let [rows] = await pool.query(`SELECT
            n.notification_id,
            n.template_id,
            n.user_id,
            n.event_type,
            n.title,
            n.body,
            n.channel,
            n.priority,
            n.status,
            n.metadata,
            n.read_at,
            n.created_at,
            u.full_name,
            u.email,
            u.phone_number
        FROM notifications n
        LEFT JOIN users u ON n.user_id = u.user_id
        WHERE n.notification_id = ?
        LIMIT 1`, [id]);

    return rows[0];
}

const createEventNotification = async (notification) => {
    await pool.query(
        `INSERT INTO notifications
            (notification_id, template_id, user_id, event_type, title, body,
             channel, priority, status, metadata, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
            notification.notification_id,
            notification.template_id,
            notification.user_id,
            notification.event_type,
            notification.title,
            notification.body,
            notification.channel,
            notification.priority,
            notification.status,
            JSON.stringify(notification.metadata || {}),
        ]
    );

    return findNotifyById(notification.notification_id);

}

module.exports = {
    findNotifyById,
    createEventNotification
}
