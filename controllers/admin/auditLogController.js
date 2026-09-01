const auditService = require('../../services/admin/auditService');

const getAuditLogs = async (req, res) => {
    try {
        const auditLogs = await auditService.getAuditLogs();
        res.status(200).json({
            success: true,
            message: "Audit logs retrieved successfully",
            data: {
                total: auditLogs.length,
                audit_logs: auditLogs
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

const getAuditLogById = async (req, res) => {
    try {
        const { id } = req.params;
        const auditLog = await auditService.getAuditLogById(id);
        res.status(200).json({
            success: true,
            message: "Audit log retrieved successfully",
            data: auditLog
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

const getAuditLogStats = async (req, res) => {
    try {
        const stats = await auditService.getAuditLogStats();
        res.status(200).json({
            success: true,
            message: "Audit log statistics retrieved successfully",
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

module.exports = {
    getAuditLogs,
    getAuditLogById,
    getAuditLogStats
}
