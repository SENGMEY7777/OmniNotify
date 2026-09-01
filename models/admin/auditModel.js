const pool = require("../../configs/db");

const createAuditLog = async ({
    user_id = null, action, entity_type, entity_id = null,
    old_value = null, new_value = null, ip_address = null, user_agent = null,
}) => {
    const [result] = await pool.query(
        `INSERT INTO audit_logs
            (audit_id, user_id, action, entity_type, entity_id, old_value, new_value,
             ip_address, user_agent, created_at)
         VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [user_id, action, entity_type, entity_id, old_value, new_value, ip_address, user_agent]
    );
    return result;
};

const findAllAuditLogs = async () => {
    const [result] = await pool.query(
        "SELECT * FROM audit_logs ORDER BY created_at DESC"
    );

    return result;
};

const findAuditById = async (audit_id) => {
    const [result] = await pool.query(
        "SELECT * FROM audit_logs WHERE audit_id = ? LIMIT 1",
        [audit_id]
    );

    return result[0];
}

const getAllAuditLogs = async (page, limit) => {
    const offset = (page - 1) * limit;
    const [result] = await pool.query(
        "SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ? OFFSET ?",
        [limit, offset]
    );

    return result[0];
}

module.exports = {
    createAuditLog,
    findAllAuditLogs,
    findAuditById,
    getAllAuditLogs
};
