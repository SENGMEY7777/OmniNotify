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

const findAllAuditLogs = async ({ page = 1, limit = 20, action } = {}) => {
    const safePage = Math.max(Number(page) || 1, 1);
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const offset = (safePage - 1) * safeLimit;
    const where = [];
    const params = [];

    if (action) {
        where.push('action LIKE ?');
        params.push(`%${String(action).trim()}%`);
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const [[countRows], [rows]] = await Promise.all([
        pool.query(`SELECT COUNT(*) AS total FROM audit_logs ${whereClause}`, params),
        pool.query(
            `SELECT * FROM audit_logs ${whereClause}
             ORDER BY created_at DESC
             LIMIT ? OFFSET ?`,
            [...params, safeLimit, offset]
        ),
    ]);

    const total = Number(countRows[0]?.total || 0);
    return {
        audit_logs: rows,
        pagination: {
            page: safePage,
            limit: safeLimit,
            total,
            total_pages: Math.max(1, Math.ceil(total / safeLimit)),
        },
    };
};

const findAuditById = async (audit_id) => {
    const [result] = await pool.query(
        "SELECT * FROM audit_logs WHERE audit_id = ? LIMIT 1",
        [audit_id]
    );

    return result[0] || null;
}

const getAuditStats = async () => {
    const [[totalRows], [actionRows], [entityRows]] = await Promise.all([
        pool.query("SELECT COUNT(*) AS total FROM audit_logs"),
        pool.query("SELECT action, COUNT(*) AS total FROM audit_logs GROUP BY action ORDER BY total DESC"),
        pool.query("SELECT entity_type, COUNT(*) AS total FROM audit_logs GROUP BY entity_type ORDER BY total DESC"),
    ]);

    return {
        total: Number(totalRows[0]?.total || 0),
        by_action: actionRows,
        by_entity_type: entityRows,
    };
};

const getAllAuditLogs = async (page, limit) => {
    const offset = (page - 1) * limit;
    const [result] = await pool.query(
        "SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ? OFFSET ?",
        [limit, offset]
    );

    return result;
}

module.exports = {
    createAuditLog,
    findAllAuditLogs,
    findAuditById,
    getAuditStats,
    getAllAuditLogs
};
