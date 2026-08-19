const notifyService = require("../../services/admin/notificationService");
const sendResponse = require("../../utils/responeHelper");

const getAllNotification = async (req, res) => {
    try {
        let result = await notifyService.getAllNotification();
        sendResponse(res, 200, true, "Get all notification successfully", result);
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

const getAllDeliveryLogs = async (req, res) => {
    try {
        let result = await notifyService.getAllDeliveryLogs(req.query);
        sendResponse(res, 200, true, "Get all delivery logs successfully", result);
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

module.exports = {
    getAllNotification,
    getAllDeliveryLogs
}