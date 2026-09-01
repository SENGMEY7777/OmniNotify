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

const getAuditLogsByUserId = async (req, res) => {
    
}

module.exports = {
    getAuditLogs
}
