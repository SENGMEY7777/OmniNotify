const pool = require("../../configs/db");

const findNotifyById = async (id) => {
    let [rows] = await pool.query("SELECT * FROM notifications WHERE notification_id = ? LIMIT 1", [id]);

    return rows[0];
}

const getAll = async (page = 1, limit = 20) => {
    const offset = (page - 1) * limit;

    const [countResult] = await pool.query(`
        SELECT COUNT(*) AS total
        FROM notifications n
        INNER JOIN users u ON u.user_id = n.user_id
        WHERE n.deleted_at IS NULL
    `);

    const total = countResult[0].total; 

    const [rows] = await pool.query(   
        `
        SELECT
            n.notification_id,
            n.event_type,
            n.title,
            n.body,
            n.channel,
            n.priority,
            n.status,
            n.metadata,
            n.read_at,
            n.created_at,
            u.user_id,
            u.full_name,
            u.email
        FROM notifications n
        INNER JOIN users u ON u.user_id = n.user_id
        WHERE n.deleted_at IS NULL
        ORDER BY n.created_at DESC
        LIMIT ? OFFSET ?
        `,
        [limit, offset]                
    );

    return {
        data: rows,
        pagination: {
            page,
            limit,
            total,
            total_pages: Math.ceil(total / limit)
        }
    };
};

module.exports = {
    findNotifyById,
    getAll
}