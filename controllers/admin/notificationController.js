const notifyService = require("../../services/admin/notificationService");
const auditService = require("../../services/admin/auditService");
const sendResponse = require("../../utils/responeHelper");
const { emitNotification } = require("../../configs/socked");
const { enqueueNotification } = require("../../services/notificationQueueService");
const { getClientIp } = require("../../utils/requestIp");

const createNotification = async (req, res) => {
    try {
        const result = await notifyService.createNotification(req.validateBody || req.body || {});
        emitNotification(req.app.get("io") || global.appIo, result.user_id, result);
        await enqueueNotification(result);
        await notifyService.markQueued(result.notification_id);
        const response = notifyService.sanitizeNotification({ ...result, status: "QUEUED" });

        await auditService.writeAuditLog({
            user_id: req.user?.id,
            action: "NOTIFICATION_CREATE",
            entity_type: "NOTIFICATION",
            entity_id: result.notification_id,
            new_value: response,
            ip_address: getClientIp(req),
            user_agent: req.get("user-agent")
        });

        sendResponse(res, 201, true, "Notification queued successfully", response);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

const updateNotification = async (req, res) => {
    try {
        const result = await notifyService.updateNotification(req.params.id, req.body || {});

        await auditService.writeAuditLog({
            user_id: req.user?.id,
            action: "NOTIFICATION_UPDATE",
            entity_type: "NOTIFICATION",
            entity_id: req.params.id,
            new_value: req.body,
            ip_address: getClientIp(req),
            user_agent: req.get("user-agent")
        });

        sendResponse(res, 200, true, "Notification updated successfully", result);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

const removeNotification = async (req, res) => {
    try {
        const result = await notifyService.softDeleteNotification(req.params.id);

        await auditService.writeAuditLog({
            user_id: req.user?.id,
            action: "NOTIFICATION_SOFT_DELETE",
            entity_type: "NOTIFICATION",
            entity_id: req.params.id,
            old_value: result.previous_data,
            ip_address: getClientIp(req),
            user_agent: req.get("user-agent")
        });

        sendResponse(res, 200, true, "Notification archived successfully", result);
    } catch (error) {
        const status = error.statusCode || 400;
        sendResponse(res, status, false, error.message);
    }
};

const cancelNotification = async (req, res) => {
    try {
        const result = await notifyService.cancelNotification(req.params.id);

        await auditService.writeAuditLog({
            user_id: req.user?.id,
            action: "NOTIFICATION_CANCEL",
            entity_type: "NOTIFICATION",
            entity_id: req.params.id,
            old_value: { status: result.previous_status },
            new_value: { status: "CANCELLED" },
            ip_address: getClientIp(req),
            user_agent: req.get("user-agent")
        });

        sendResponse(res, 200, true, "Pending notification cancelled successfully", result);
    } catch (error) {
        const status = error.statusCode || 400;
        sendResponse(res, status, false, error.message);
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
    removeNotification,
    cancelNotification,
    getAllNotification,
    getAllDeliveryLogs,
    getNotificationById,
    getState,
    getDashboardStats
}
