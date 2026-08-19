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

module.exports = {
    getAllNotification
}