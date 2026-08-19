const notifyModel = require('../../models/admin/notificationModel');

const getAllNotification = async () => {
    let result = await notifyModel.getAll();

    return result;
}

const  getAllDeliveryLogs = async (queryParams) => {
    const resutl = await notifyModel.getAllLogs(queryParams);

    return resutl;
}

module.exports = {
    getAllNotification,
    getAllDeliveryLogs
}