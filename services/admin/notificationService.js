const notifyModel = require('../../models/admin/notificationModel');

const getAllNotification = async () => {
    let result = await notifyModel.getAll();

    return result;
}

module.exports = {
    getAllNotification
}