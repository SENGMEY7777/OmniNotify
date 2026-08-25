const pool = require("../../configs/db");
const { v4: uuidv4 } = require("uuid");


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

const getOptTemplate = async (templateCode = "OPT") => {
    const [rows] = await pool.query(
        "SELECT * FROM notification_templates WHERE event_type = ? LIMIT 1",
        [templateCode]
    );

    return rows[0];
}

const checkUserReference = async (
  user_id,
  channel
) => {
  const preferenceColumn = {
    TELEGRAM: "enable_push",
    PUSH: "enable_push",
    EMAIL: "enable_email",
    SMS: "enable_sms",
    IN_APP: "enable_in_app",
  }[String(channel).toUpperCase()];

  if (!preferenceColumn) {
    throw new Error(`Unsupported notification channel: ${channel}`);
  }

  const [preferences] = await pool.query(
    `
      SELECT *
      FROM user_notification_preferences
      WHERE user_id = ?
        AND ${preferenceColumn} = 1
      LIMIT 1
    `,
    [user_id]
  );

  return preferences[0] || null;
};

const createOptNotification = async ({
    template_id,
    user_id,
    title,
    body,
    channel = 'TELEGRAM',
    otp_code,
    expires_in_minutes = 5,
    metadata = {}
}) => {
    const notification_id = uuidv4();
    const notificationMetadata = {
        ...metadata,
        otp_code,
        expires_in_minutes
    };

    await pool.query(
    `
      INSERT INTO notifications (
        notification_id,
        template_id,
        user_id,
        event_type,
        title,
        body,
        channel,
        status,
        metadata,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, 'OTP_VERIFICATION', ?, ?, ?, 'PENDING', ?, NOW(), NOW())
    `,
    [notification_id, template_id, user_id, title, body, channel, JSON.stringify(notificationMetadata)]
    );

    return { notification_id };
}

const logNotificationDelivery = async () => {
    const arr = [logId, notificationId, channel, status, response_payload, response_payload];
    const logId = uuidv4();
    const [rows] = await pool.query(
        `INSERT INTO notification_logs (log_id, notification_id, channel, status, response_payload, response_payload) VALUES (?, ?, ?, ?, ?, ?)`, arr
    )

    return rows[0];
};


module.exports = {
    findNotifyById,
    createEventNotification,
    getOptTemplate,
    checkUserReference,
    createOptNotification,
    logNotificationDelivery,
}
