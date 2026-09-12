const auditService = require('../../services/admin/auditService');
const sendResponse = require('../../utils/responeHelper');

const getAuditLogs = async (req, res) => {
    try {
        const auditLogs = await auditService.getAuditLogs(req.validateQuery || req.query);
        return sendResponse(res, 200, true, "Audit logs retrieved successfully", auditLogs);
    } catch (error) {
        return sendResponse(res, 500, false, "Unable to retrieve audit logs", null, {
            code: 'AUDIT_LOGS_READ_FAILED',
        });
    }
};

const getAuditLogById = async (req, res) => {
    try {
        const { id } = req.params;
        const auditLog = await auditService.getAuditLogById(id);
        return sendResponse(res, 200, true, "Audit log retrieved successfully", auditLog);
    } catch (error) {
        const status = error.message.includes('not found') ? 404 : 500;
        return sendResponse(res, status, false, error.message, null, {
            code: status === 404 ? 'AUDIT_LOG_NOT_FOUND' : 'AUDIT_LOG_READ_FAILED',
        });
    }
};

const getAuditLogStats = async (req, res) => {
    try {
        const stats = await auditService.getAuditLogStats();
        return sendResponse(res, 200, true, "Audit log statistics retrieved successfully", stats);
    } catch (error) {
        return sendResponse(res, 500, false, "Unable to retrieve audit log statistics", null, {
            code: 'AUDIT_STATS_READ_FAILED',
        });
    }
};

module.exports = {
    getAuditLogs,
    getAuditLogById,
    getAuditLogStats
}
