const notifyModel = require('../../models/admin/notificationModel');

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
    return result;
}

const getState = async () => {
    let result = await notifyModel.getLogStats();

    return result;
}

module.exports = {
    getAllNotification,
    getAllDeliveryLogs,
    getNotificationById,
    getState
}