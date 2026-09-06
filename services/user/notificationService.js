const { v4: uuidv4 } = require("uuid");
const authModel = require("../../models/user/authModel");
const notificationModel = require("../../models/user/notificationModel");
const { sendTelegram } = require("../notificationDeliveryService");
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
    const user = await authModel.findUserById(userId);
    if (!user) throw new Error("User not found");

    const channel = String(data.channel || "IN_APP").toUpperCase();
    const title = data.title || "Developer Sandbox Notification";
    const body = data.body || "This is a test notification from Developer Sandbox.";
    const event_type = data.event_type || "SYSTEM_ALERT";
    const priority = String(data.priority || "HIGH").toUpperCase();

    const targetChatId = user.telegram_chat_id || process.env.TELEGRAM_LOGIN_CHAT_ID;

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
        user_id: userId,
        event_type,
        title,
        body,
        channel: channel === "IN_APP" ? "PUSH" : channel,
        priority,
        status: "DELIVERED",
        metadata: {
            is_sandbox_simulation: true,
            ...(targetChatId ? { telegram_chat_id: targetChatId } : {})
        }
    };

    // 1. Dispatch to real channel
    if (channel === "TELEGRAM" && targetChatId) {
        await sendTelegram(targetChatId, `${title}\n\n${body}`);
    } else if (channel === "EMAIL" && user.email) {
        try {
            const { sendNotificationEmail } = require("../../utils/mailService");
            await sendNotificationEmail(user.email, title, body, notification.metadata);
        } catch (_) {}
    } else if (channel === "SMS" && user.phone_number) {
        try {
            const { sendPlasgateSms } = require("../plasgateSmsService");
            if ((process.env.SMS_MODE || "mock").toLowerCase() !== "mock") {
                await sendPlasgateSms(user.phone_number, `${title}: ${body}`);
            }
        } catch (_) {}
    }

    // 2. Persist to DB
    try {
        const adminNotifModel = require("../../models/admin/notificationModel");
        await adminNotifModel.create(notification);
    } catch (_) {}

    // 3. Emit via socket to client
    emitNotification(global.appIo, userId, notification);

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
