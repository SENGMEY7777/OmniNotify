const notifyService = require("../../services/admin/notificationService");
const sendResponse = require("../../utils/responeHelper");
const { emitNotification } = require("../../configs/socked");
const { enqueueNotification } = require("../../services/notificationQueueService");

const createNotification = async (req, res) => {
    try {
        const result = await notifyService.createNotification(req.validateBody || req.body || {});
        const channel = String(result.channel || "IN_APP").toUpperCase();
        if (["IN_APP", "PUSH", "ALL"].includes(channel)) {
            emitNotification(req.app.get("io"), result.user_id, result);
        }
        await enqueueNotification(result);
        await notifyService.markQueued(result.notification_id);
        const response = notifyService.sanitizeNotification({ ...result, status: "QUEUED" });
        sendResponse(res, 201, true, "Notification queued successfully", response);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

const updateNotification = async (req, res) => {
    try {
        const result = await notifyService.updateNotification(req.params.id, req.body || {});
        sendResponse(res, 200, true, "Notification updated successfully", result);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

const getAllNotification = async (req, res) => {
    try {
        let result = await notifyService.getAllNotification(req.validateQuery || req.query);
        sendResponse(res, 200, true, "Get all notification successfully", result);
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

const getAllDeliveryLogs = async (req, res) => {
    try {
        let result = await notifyService.getAllDeliveryLogs(req.validateQuery || req.query);
        sendResponse(res, 200, true, "Get all delivery logs successfully", result);
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

const getNotificationById = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await notifyService.getNotificationById(id);
        sendResponse(res, 200, true, "Get notification by id successfully", result);
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

const getState = async (req, res) => {
    try {
        let result = await notifyService.getState();
        sendResponse(res, 200, true, "Get state successfully", result);
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }

}

const getDashboardStats = async (req, res) => {
    try {
        const result = await notifyService.getDashboardStats(req.query);
        sendResponse(res, 200, true, "Get dashboard statistics successfully", result);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

module.exports = {
    createNotification,
    updateNotification,
    getAllNotification,
    getAllDeliveryLogs,
    getNotificationById,
    getState,
    getDashboardStats
}
