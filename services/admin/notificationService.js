const notifyModel = require('../../models/admin/notificationModel');
const templateModel = require('../../models/admin/templateModel');
const { v4: uuidv4 } = require('uuid');
const { sanitizeNotificationResponse } = require('../../helpers/maskingHelper');

const sanitizeNotification = (notification) => {
    return sanitizeNotificationResponse(notification);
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

const getAllNotification = async (query = {}) => {
    let result = await notifyModel.getAll(query);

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

const getState = async () => notifyModel.getChannelStats();

const getDashboardStats = async (query = {}) => {
    const days = Math.min(Math.max(Number(query.days) || 7, 1), 366);
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const getBusinessDate = () => {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Phnom_Penh',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).formatToParts(new Date());
        const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
        return `${values.year}-${values.month}-${values.day}`;
    };
    const endDate = query.to || getBusinessDate();
    const startDate = query.from || (() => {
        const date = new Date(`${endDate}T00:00:00Z`);
        date.setUTCDate(date.getUTCDate() - (days - 1));
        return date.toISOString().slice(0, 10);
    })();
    if (!datePattern.test(startDate) || Number.isNaN(new Date(`${startDate}T00:00:00Z`).getTime())) {
        throw new Error("from must be a valid date in YYYY-MM-DD format");
    }
    if (!datePattern.test(endDate) || Number.isNaN(new Date(`${endDate}T00:00:00Z`).getTime())) {
        throw new Error("to must be a valid date in YYYY-MM-DD format");
    }
    if (startDate > endDate) throw new Error("from must be before or equal to to");

    const toExclusive = new Date(`${endDate}T00:00:00Z`);
    toExclusive.setUTCDate(toExclusive.getUTCDate() + 1);
    const formatDate = (date) => date.toISOString().slice(0, 10);
    return notifyModel.getDashboardStats({ from: startDate, to: formatDate(toExclusive) });
};

const softDeleteNotification = async (notificationId) => {
    return await notifyModel.softDeleteNotification(notificationId);
};

const cancelNotification = async (notificationId) => {
    return await notifyModel.cancelPendingNotification(notificationId);
};

module.exports = {
    createNotification,
    getAllNotification,
    getAllDeliveryLogs,
    getNotificationById,
    markQueued,
    updateNotification,
    sanitizeNotification,
    getState,
    getDashboardStats,
    softDeleteNotification,
    cancelNotification
}
