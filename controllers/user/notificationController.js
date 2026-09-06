const service = require("../../services/user/notificationService");
const sendResponse = require("../../utils/responeHelper");

const getNotifications = async (req, res) => {
    try {
        const data = await service.getNotifications(req.user.id, req.query);
        sendResponse(res, 200, true, "Notifications retrieved successfully", data);
    } catch (error) { sendResponse(res, 500, false, error.message); }
};

const markAsRead = async (req, res) => {
    try {
        await service.markAsRead(req.params.id, req.user.id);
        sendResponse(res, 200, true, "Notification marked as read");
    } catch (error) { sendResponse(res, 404, false, error.message); }
};

const remove = async (req, res) => {
    try {
        const data = await service.remove(req.params.id, req.user.id);
        sendResponse(res, 200, true, "Notification removed from inbox successfully", data);
    } catch (error) {
        const status = error.statusCode || 400;
        sendResponse(res, status, false, error.message);
    }
};

const preferences = async (req, res) => {
    try {
        const data = req.method === "GET"
            ? await service.getPreferences(req.user.id)
            : await service.updatePreferences(req.user.id, req.body || {});
        sendResponse(res, 200, true, "Preferences updated successfully", data);
    } catch (error) {
        sendResponse(res, 500, false, error.message);
    }
};

const simulate = async (req, res) => {
    try {
        const data = await service.simulateNotification(req.user.id, req.body || {});
        sendResponse(res, 200, true, "Simulation notification dispatched successfully", data);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    remove,
    preferences,
    simulate
};
