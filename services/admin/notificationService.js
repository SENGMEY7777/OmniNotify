const notifyModel = require('../../models/admin/notificationModel');
const templateModel = require('../../models/admin/templateModel');
const { v4: uuidv4 } = require('uuid');

const sanitizeNotification = (notification) => {
    if (!notification || typeof notification !== "object") return notification;

    const metadata = notification.metadata && typeof notification.metadata === "object"
        ? { ...notification.metadata }
        : {};
    delete metadata.telegram_chat_id;

    return { ...notification, metadata };
};

const createNotification = async (body) => {
    const { template_id: requestedTemplateId, user_id, event_type, title, body: message, channel = 'PUSH', priority = 'NORMAL', metadata = {} } = body;

    if (!user_id || !title || !message) {
        throw new Error('user_id, title and body are required');
    }

    const template = requestedTemplateId
        ? await templateModel.findTemplateById(requestedTemplateId)
        : await templateModel.findByEventType(event_type || 'SYSTEM_ALERT');

    if (!template) {
        throw new Error('template_id is required, or create a template for this event_type first');
    }

    const notification = {
        notification_id: uuidv4(),
        template_id: template.template_id,
        user_id,
        event_type: event_type || 'SYSTEM_ALERT',
        title,
        body: message,
        channel,
        priority,
        status: 'PENDING',
        metadata
    };

    await notifyModel.create(notification);
    return notification;
};

const getAllNotification = async () => {
    let result = await notifyModel.getAll();

    return result;
}

const  getAllDeliveryLogs = async (queryParams) => {
    const resutl = await notifyModel.getAllLogs(queryParams);

    return resutl;
}

const getNotificationById = async (id) => {
    let result = await notifyModel.findNotifyById(id);
    if(!result) {
        throw new Error(`Notification with id '${id}' not found`);
    }
    return sanitizeNotification(result);
}

const markQueued = (id) => notifyModel.updateStatus(id, "QUEUED");

const updateNotification = async (id, body = {}) => {
    if (!(await notifyModel.update(id, body))) {
        throw new Error(`Notification with id '${id}' not found`);
    }

    return sanitizeNotification(await notifyModel.findNotifyById(id));
};

const getState = async () => {
    let result = await notifyModel.getLogStats();

    return result;
}

module.exports = {
    createNotification,
    getAllNotification,
    getAllDeliveryLogs,
    getNotificationById,
    markQueued,
    updateNotification,
    sanitizeNotification,
    getState
}
