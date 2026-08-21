const notificationModel = require("../../models/user/notificationModel");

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
    if (!(await notificationModel.deleteForUser(notificationId, userId))) {
        throw new Error("Notification not found");
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    remove,
    getPreferences: notificationModel.getPreferences,
    updatePreferences: notificationModel.updatePreferences,
};
