const notificationModel = require("../../models/user/notificationModel");

const getNotifications = (userId, query) => notificationModel.getForUser(userId, query);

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
