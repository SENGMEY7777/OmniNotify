const { v4: uuidv4 } = require("uuid");
const authModel = require("../../models/user/authModel");
const notificationModel = require("../../models/user/notificationModel");
const { enqueueNotification } = require("../notificationQueueService");
const { emitNotification } = require("../../configs/socked");

const getNotifications = async (userId, query) => {
    const notifications = await notificationModel.getForUser(userId, query);

    return notifications.map(({ read_at, created_at, ...notification }) => ({
        ...notification,
        is_read: read_at !== null,
        read_at,
        created_at,
    }));
};

const markAsRead = async (notificationId, userId) => {
    if (!(await notificationModel.markRead(notificationId, userId))) {
        throw new Error("Notification not found");
    }
};

const remove = async (notificationId, userId) => {
    const result = await notificationModel.deleteForUser(notificationId, userId);
    if (!result) {
        throw new Error("Notification not found");
    }
    return result;
};

const simulateNotification = async (userId, data = {}) => {
    const targetUserId = String(data.recipient_user_id || "").trim();
    const targetPhone = String(data.phone_number || "").trim();
    const [sender, user] = await Promise.all([
        authModel.findUserById(userId),
        targetUserId
            ? authModel.findUserById(targetUserId)
            : (targetPhone ? authModel.findUserByPhoneNumber(targetPhone) : Promise.resolve(null)),
    ]);
    if (!sender) throw new Error("User not found");

    const channel = String(data.channel || "IN_APP").toUpperCase();
    const target = user || sender;
    if (!target) throw new Error(`No user found with phone number '${targetPhone}'`);
    if (targetUserId && String(target.role || '').toLowerCase() !== 'user') {
        throw new Error('Developer Sandbox can target user accounts only');
    }
    const title = data.title || "Developer Sandbox Notification";
    const body = data.body || "This is a test notification from Developer Sandbox.";
    const event_type = data.event_type || "SYSTEM_ALERT";
    const requestedPriority = String(data.priority || "HIGH").toUpperCase();
    const validPriorities = new Set(["LOW", "NORMAL", "HIGH", "CRITICAL"]);
    if (!validPriorities.has(requestedPriority)) {
        throw new Error("priority must be LOW, NORMAL, HIGH, or CRITICAL");
    }
    const priority = requestedPriority;

    const targetChatId = target.telegram_chat_id || process.env.TELEGRAM_LOGIN_CHAT_ID;

    if (channel === "TELEGRAM" && !targetChatId) {
        throw new Error("Telegram is not linked yet. Please click 'Link Bot' above and tap START in Telegram.");
    }

    let templateId = data.template_id;
    if (!templateId) {
        try {
            const templateModel = require("../../models/admin/templateModel");
            const t = await templateModel.findByEventType(event_type);
            if (t?.template_id) {
                templateId = t.template_id;
            } else {
                const all = await templateModel.getAll();
                templateId = all?.[0]?.template_id || "00000000-0000-0000-0000-000000000000";
            }
        } catch (_) {
            templateId = "00000000-0000-0000-0000-000000000000";
        }
    }

    const notificationId = uuidv4();
    const notification = {
        notification_id: notificationId,
        template_id: templateId,
        user_id: target.user_id,
        event_type,
        title,
        body,
        channel: channel === "IN_APP" ? "PUSH" : channel,
        priority,
        status: "PENDING",
        metadata: {
            is_sandbox_simulation: true,
            ...(targetPhone ? { phone_number: targetPhone } : {}),
            ...(targetChatId ? { telegram_chat_id: targetChatId } : {})
        }
    };

    // Persist and enqueue before returning. External providers can be slow or
    // temporarily unavailable, so the sandbox request must not wait on them.
    notification.status = "QUEUED";
    const adminNotifModel = require("../../models/admin/notificationModel");
    await adminNotifModel.create(notification);

    // The dashboard gets the event immediately; the worker handles Telegram,
    // email, and SMS delivery in the background.
    emitNotification(global.appIo, target.user_id, notification);
    await enqueueNotification(notification);

    return notification;
};

module.exports = {
    getNotifications,
    markAsRead,
    remove,
    simulateNotification,
    getPreferences: notificationModel.getPreferences,
    updatePreferences: notificationModel.updatePreferences,
};
