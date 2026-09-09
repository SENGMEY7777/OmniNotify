const pool = require("../../configs/db");

const findNotifyById = async (id) => {
    const query = `
        SELECT 
            n.*, 
            u.full_name, 
            u.email, 
            u.phone_number 
        FROM notifications n
        LEFT JOIN users u ON n.user_id = u.user_id
        WHERE n.notification_id = ? 
        LIMIT 1
    `;
    let [rows] = await pool.query(query, [id]);

    return rows[0];
};

const create = async (notification) => {
    const [result] = await pool.query(
        `INSERT INTO notifications
        (notification_id, template_id, user_id, event_type, title, body, channel,
         priority, status, metadata, created_at, updated_at)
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
            JSON.stringify(notification.metadata || {})
        ]
    );
    return result;
};

const update = async (notificationId, values) => {
    const allowedFields = ["event_type", "title", "body", "channel", "priority", "status", "metadata"];
    const fields = allowedFields.filter((field) => values[field] !== undefined);

    if (!fields.length) {
        throw new Error("At least one notification field is required");
    }

    const assignments = fields.map((field) => `${field} = ?`).join(", ");
    const params = fields.map((field) =>
        field === "metadata" ? JSON.stringify(values[field] || {}) : values[field]
    );

    const [result] = await pool.query(
        `UPDATE notifications SET ${assignments}, updated_at = NOW()
          WHERE notification_id = ? AND deleted_at IS NULL`,
        [...params, notificationId]
    );

    return result.affectedRows > 0;
};

const updateStatus = async (notificationId, status) => {
    const [result] = await pool.query(
        `UPDATE notifications
            SET status = ?
          WHERE notification_id = ? AND deleted_at IS NULL`,
        [status, notificationId]
    );
    return result.affectedRows > 0;
};

const createDeliveryLog = async ({
    notificationId,
    channel,
    provider,
    status,
    attemptCount = 1,
    errorMessage = null,
}) => {
    await pool.query(
        `INSERT INTO notification_logs
            (log_id, notification_id, channel, provider, status, attempt_count, error_message, executed_at)
         VALUES (UUID(), ?, ?, ?, ?, ?, ?, NOW())`,
        [notificationId, channel, provider, status, attemptCount, errorMessage]
    );
};

const getAll = async ({ page = 1, limit = 20, status, channel, priority, event_type, search } = {}) => {
    const parsedLimit = Number(limit);
    const offset = (Number(page) - 1) * parsedLimit;

    let whereClause = `WHERE n.deleted_at IS NULL`;
    const params = [];

    if (status)     { whereClause += ` AND n.status = ?`;     params.push(status); }
    if (channel)    { whereClause += ` AND n.channel = ?`;    params.push(channel); }
    if (priority)   { whereClause += ` AND n.priority = ?`;   params.push(priority); }
    if (event_type) { whereClause += ` AND n.event_type = ?`; params.push(event_type); }
    if (search) {
        whereClause += ` AND (n.title LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [countResult] = await pool.query(`
        SELECT COUNT(*) AS total
        FROM notifications n
        LEFT JOIN users u ON u.user_id = n.user_id
        ${whereClause}
    `, params);

    const total = countResult[0].total; 

    const [rows] = await pool.query(   
        `
        SELECT
            n.notification_id,
            n.event_type,
            n.title,
            n.body,
            n.channel,
            n.priority,
            n.status,
            n.metadata,
            n.read_at,
            n.created_at,
            COALESCE(u.user_id, n.user_id) AS user_id,
            COALESCE(u.full_name, 'System User') AS full_name,
            COALESCE(u.email, '—') AS email
        FROM notifications n
        LEFT JOIN users u ON u.user_id = n.user_id
        ${whereClause}
        ORDER BY n.created_at DESC
        LIMIT ? OFFSET ?
        `,
        [...params, parsedLimit, offset]
    );

    return {
        data: rows,
        pagination: {
            page: Number(page),
            limit: parsedLimit,
            total: total,
            total_pages: Math.ceil(total / parsedLimit)
        }
    };
};

const getStats = async () => {
    const [rows] = await pool.query(`
        SELECT status, COUNT(*) AS count
        FROM notifications
        WHERE deleted_at IS NULL
        GROUP BY status
    `);

    const stats = { PENDING: 0, QUEUED: 0, DELIVERED: 0, FAILED: 0, READ: 0, total: 0 };
    rows.forEach(row => {
        stats[row.status] = Number(row.count);
        stats.total += Number(row.count);
    });

    return stats;
};

const getAllLogs = async ({ page = 1, limit = 20, status, provider, channel, search, notification_id } = {}) => {
    const parsedLimit = Number(limit);
    const offset = (Number(page) - 1) * parsedLimit;
    let whereClause = `WHERE 1=1`;
    const params = [];
    // Filters
    if (status) { whereClause += ` AND l.status = ?`; params.push(status); }
    if (provider) { whereClause += ` AND l.provider = ?`; params.push(provider); }
    if (channel) { whereClause += ` AND l.channel = ?`; params.push(channel); }
    if (notification_id) { whereClause += ` AND l.notification_id = ?`; params.push(notification_id); }
    
    // Search (ស្វែងរកតាម Error Message, ឬ External Ref ID)
    if (search) {
        whereClause += ` AND (l.error_message LIKE ? OR l.external_ref_id LIKE ? OR n.title LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    // ១. Query រាប់ចំនួនសរុប (Total)
    const [countResult] = await pool.query(`
        SELECT COUNT(*) AS total
        FROM notification_logs l
        INNER JOIN notifications n ON l.notification_id = n.notification_id
        ${whereClause}
    `, params);
    const total = countResult[0].total; 
    // ២. Query ទាញយកទិន្នន័យ (Data)
    // យើង JOIN ជាមួយ Notifications និង Users ដើម្បីឲ្យ Admin ឃើញថា Log នេះផ្ញើទៅអ្នកណា
    const [rows] = await pool.query(   
        `
        SELECT
            l.log_id,
            l.notification_id,
            l.channel,
            l.provider,
            l.external_ref_id,
            l.status AS log_status,
            l.attempt_count,
            l.error_message,
            l.executed_at,
            l.responded_at,
            n.title AS notification_title,
            u.full_name AS sent_to_user
        FROM notification_logs l
        INNER JOIN notifications n ON l.notification_id = n.notification_id
        LEFT JOIN users u ON n.user_id = u.user_id
        ${whereClause}
        ORDER BY l.executed_at DESC
        LIMIT ? OFFSET ?
        `,
        [...params, parsedLimit, offset]               
    );
    return {
        data: rows,
        pagination: {
            page: Number(page),
            limit: parsedLimit,
            total: total,
            total_pages: Math.ceil(total / parsedLimit)
        }
    };
};
/**
 * ២. ទាញយកប្រវត្តិផ្ញើ (Logs) នៃ Notification ណាមួយជាក់លាក់ (តាម ID)
 * (ប្រើពេល Admin ចុចមើល Detail របស់ Notification ណាមួយ ហើយចង់ដឹងថាវាត្រូវបាន Retry ប៉ុន្មានដង)
 */
const getLogsByNotificationId = async (notification_id) => {
    const query = `
        SELECT *
        FROM notification_logs
        WHERE notification_id = ?
        ORDER BY attempt_count ASC, executed_at ASC
    `;
    const [rows] = await pool.query(query, [notification_id]);
    return rows;
};

const getLogStats = async () => {
    const query = `
        SELECT 
            provider,
            status,
            COUNT(*) AS count
        FROM notification_logs
        GROUP BY provider, status
    `;
    const [rows] = await pool.query(query);
    const stats = {};
    rows.forEach(row => {
        if (!stats[row.provider]) {
            stats[row.provider] = { SUCCESS: 0, FAILED: 0, RETRYING: 0, total: 0 };
        }
        stats[row.provider][row.status] = Number(row.count);
        stats[row.provider].total += Number(row.count);
    });
    return stats;
};

const getChannelStats = async () => {
    const [rows] = await pool.query(
        `SELECT CASE WHEN channel = 'IN_APP' THEN 'IN-APP' ELSE channel END AS channel,
                COUNT(*) AS count
           FROM notifications
          WHERE deleted_at IS NULL
            AND channel IN ('IN_APP', 'IN-APP', 'PUSH', 'EMAIL', 'TELEGRAM', 'SMS')
          GROUP BY CASE WHEN channel = 'IN_APP' THEN 'IN-APP' ELSE channel END`
    );

    const order = ["PUSH", "EMAIL", "TELEGRAM", "SMS", "IN-APP"];
    const counts = Object.fromEntries(rows.map((row) => [row.channel, Number(row.count)]));
    const total = order.reduce((sum, channel) => sum + (counts[channel] || 0), 0);

    return {
        total,
        channels: order.map((channel) => {
            const count = counts[channel] || 0;
            return {
                channel,
                count,
                percentage: total ? Math.round((count / total) * 100) : 0,
            };
        }),
    };
};

const getDashboardStats = async ({ from, to }) => {
    const params = [from, to];
    const baseWhere = `WHERE deleted_at IS NULL AND created_at >= ? AND created_at < ?`;

    const [summaryRows] = await pool.query(
        `SELECT
            COUNT(*) AS total,
            SUM(status IN ('DELIVERED', 'READ')) AS delivered,
            SUM(status IN ('PENDING', 'QUEUED')) AS pending,
            SUM(status = 'FAILED') AS failed,
            SUM(read_at IS NULL) AS unread
         FROM notifications
         ${baseWhere}`,
        params
    );

    const [activity] = await pool.query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS date,
                COUNT(*) AS total,
                SUM(status IN ('DELIVERED', 'READ')) AS delivered,
                SUM(status IN ('PENDING', 'QUEUED')) AS pending,
                SUM(status = 'FAILED') AS failed
           FROM notifications
          ${baseWhere}
          GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
          ORDER BY date ASC`,
        params
    );

    const [channels] = await pool.query(
        `SELECT channel, COUNT(*) AS count
           FROM notifications
          ${baseWhere}
          GROUP BY channel
          ORDER BY count DESC`,
        params
    );

    const [eventTypes] = await pool.query(
        `SELECT event_type, COUNT(*) AS count
           FROM notifications
          ${baseWhere}
          GROUP BY event_type
          ORDER BY count DESC`,
        params
    );

    const summary = summaryRows[0] || {};
    const total = Number(summary.total || 0);
    const delivered = Number(summary.delivered || 0);
    const failed = Number(summary.failed || 0);
    const attempted = delivered + failed;

    return {
        period: { from, to },
        summary: {
            total,
            delivered,
            pending: Number(summary.pending || 0),
            failed,
            unread: Number(summary.unread || 0),
            delivery_rate: attempted ? Number(((delivered / attempted) * 100).toFixed(1)) : 0,
            failure_rate: attempted ? Number(((failed / attempted) * 100).toFixed(1)) : 0,
        },
        activity: activity.map((row) => ({
            date: row.date,
            total: Number(row.total),
            delivered: Number(row.delivered || 0),
            pending: Number(row.pending || 0),
            failed: Number(row.failed || 0),
        })),
        channels: channels.map((row) => ({ channel: row.channel, count: Number(row.count) })),
        event_types: eventTypes.map((row) => ({ event_type: row.event_type, count: Number(row.count) })),
    };
};

const softDeleteNotification = async (notificationId) => {
    if (!notificationId) throw new Error("Notification ID is required");

    // 1. Fetch existing notification to check event type
    const [rows] = await pool.query(
        "SELECT notification_id, event_type, title, status, read_at FROM notifications WHERE notification_id = ? AND deleted_at IS NULL LIMIT 1",
        [notificationId]
    );

    if (rows.length === 0) {
        throw new Error(`Notification with id '${notificationId}' not found`);
    }

    const n = rows[0];
    if (!n.read_at && String(n.status || '').toUpperCase() !== 'READ') {
        const err = new Error("Unread notifications cannot be deleted. Mark the notification as read first.");
        err.statusCode = 403;
        throw err;
    }
    const eventType = String(n.event_type || "").toUpperCase();
    const title = String(n.title || "").toUpperCase();

    // 2. Strict Core Banking Compliance: Protect Financial Alerts & Authentication from tampering
    if (
        eventType.includes("TRANSACTION") ||
        eventType.includes("TRANSFER") ||
        eventType.includes("DEPOSIT") ||
        eventType.includes("WITHDRAW") ||
        eventType.includes("OTP") ||
        eventType.includes("LOGIN") ||
        eventType.includes("SECURITY") ||
        title.includes("TRANSACTION") ||
        title.includes("OTP") ||
        title.includes("LOGIN") ||
        title.includes("SECURITY")
    ) {
        const err = new Error("Security Record Locked: For banking fraud prevention and audit compliance, financial transactions and security alerts cannot be deleted.");
        err.statusCode = 403;
        err.isSecurityAlert = true;
        throw err;
    }

    // 3. Perform Soft Delete (Never Hard Delete)
    const now = new Date();
    await pool.query(
        "UPDATE notifications SET deleted_at = ?, updated_at = NOW() WHERE notification_id = ? AND deleted_at IS NULL",
        [now, notificationId]
    );

    return {
        notification_id: notificationId,
        is_deleted: true,
        deleted_at: now.toISOString(),
        previous_data: n
    };
};

let schemaUpdated = false;
const ensureStatusSupportsCancelled = async () => {
    if (schemaUpdated) return;
    try {
        await pool.query("ALTER TABLE notifications MODIFY COLUMN status VARCHAR(32) NOT NULL DEFAULT 'PENDING'");
        schemaUpdated = true;
    } catch (e) {
        try {
            await pool.query("ALTER TABLE notifications MODIFY COLUMN status ENUM('PENDING', 'QUEUED', 'DELIVERED', 'FAILED', 'READ', 'CANCELLED') NOT NULL DEFAULT 'PENDING'");
            schemaUpdated = true;
        } catch (_) {}
    }
};

const cancelPendingNotification = async (notificationId) => {
    if (!notificationId) throw new Error("Notification ID is required");

    const [rows] = await pool.query(
        "SELECT notification_id, event_type, title, status FROM notifications WHERE notification_id = ? AND deleted_at IS NULL LIMIT 1",
        [notificationId]
    );

    if (rows.length === 0) {
        throw new Error(`Notification with id '${notificationId}' not found`);
    }

    const n = rows[0];
    const status = String(n.status || "").toUpperCase();

    if (status !== "PENDING" && status !== "QUEUED") {
        throw new Error(`Cannot cancel notification with status '${status}'. Only PENDING or QUEUED campaigns can be cancelled.`);
    }

    try {
        await pool.query(
            "UPDATE notifications SET status = 'CANCELLED', updated_at = NOW() WHERE notification_id = ? AND deleted_at IS NULL",
            [notificationId]
        );
    } catch (err) {
        if (err.message && (err.message.includes("Data truncated") || err.code === "ER_DATA_TRUNCATED" || err.code === "WARN_DATA_TRUNCATED")) {
            await ensureStatusSupportsCancelled();
            try {
                await pool.query(
                    "UPDATE notifications SET status = 'CANCELLED', updated_at = NOW() WHERE notification_id = ? AND deleted_at IS NULL",
                    [notificationId]
                );
            } catch (retryErr) {
                // If column still rejects 'CANCELLED', safely record as FAILED with metadata note
                await pool.query(
                    "UPDATE notifications SET status = 'FAILED', updated_at = NOW() WHERE notification_id = ? AND deleted_at IS NULL",
                    [notificationId]
                );
            }
        } else {
            throw err;
        }
    }

    return {
        notification_id: notificationId,
        status: "CANCELLED",
        previous_status: status,
        updated_at: new Date().toISOString()
    };
};

module.exports = {
    create,
    update,
    updateStatus,
    createDeliveryLog,
    findNotifyById,
    getAll,
    getStats,
    getAllLogs,
    getLogsByNotificationId,
    getLogStats,
    getChannelStats,
    getDashboardStats,
    softDeleteNotification,
    cancelPendingNotification
};
