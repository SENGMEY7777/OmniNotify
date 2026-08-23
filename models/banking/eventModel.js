const pool = require("../../configs/db");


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
             channel, priority, status, metadata, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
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
};

// const getOptTemplate = async (templateCode = "OPT") => {
//     const [rows] = await pool.query("SELECT * FROM notification_templates WHERE template_code = ? OR event_type = ? LIMIT 1 ", [templateCode, templateCode]);

//     return rows[0];
// }

// const checkUserPreference = async (user_id, channel) => {
//     const [rows] = await pool.query("SELECT * FROM notification_preferences WHERE user_id = ? AND channel = ? LIMIT 1", [user_id, channel]);
// }

// const createOtpNotification = async ({
//     templateCode,user_id,title,body,channel = "TELEGRAM", otp_code, exprires_in_minutes = 5
// }) => {
//     const notificationId = crypto.randomUUID();
//     const metadata = JSON.stringify({
//         otp_code,
//         exprires_in_minutes,
//         purpose: "AUTHENTICATION"
//     });

//     const [rows] = await pool.query(`INSERT INTO notifications (notification_id,
//       template_id,
//       user_id,
//       event_type,
//       title,
//       body,
//       channel,
//       priority,
//       status,
//       metadata,
//       created_at,
//       updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,NOW(),NOW())`, )
// }
module.exports = {
    findNotifyById,
    createEventNotification,
}
