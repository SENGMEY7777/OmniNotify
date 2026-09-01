const auditModel = require('../../models/admin/auditModel');

const writeAuditLog = async (details) => {
    try {
        const normalize = (value) => value === null || value === undefined
            ? null : typeof value === 'string' ? value : JSON.stringify(value);
        return await auditModel.createAuditLog({
            ...details,
            old_value: normalize(details.old_value),
            new_value: normalize(details.new_value),
        });
    } catch (error) {
        console.error('Audit log write failed:', error.message);
        return null;
    }
};

const getAuditLogs = async () => {
    const result = await auditModel.findAllAuditLogs();

    return result;
}

module.exports = {
    writeAuditLog,
    getAuditLogs
}
