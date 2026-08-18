const pool = require("../../configs/db");


const findTemplateById = async(template_id) => {
    let [rows] = await pool.query("SELECT * FROM notification_templates WHERE template_id = ? LIMIT 1", [template_id]);

    return rows[0];
}

const create = async(body) => {
    let arr = [
        body.template_id,
        body.event_type,
        body.title_template,
        body.body_template,
        body.default_channel,
        body.is_active
    ];

    let [result] = await pool.query(
        "INSERT INTO notification_templates (template_id, event_type, title_template, body_template, default_channel, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())",
        arr
    );

    return result;
}

const findByEventType = async (event_type) => {
    let [rows] = await pool.query("SELECT * FROM notification_templates WHERE event_type = ? LIMIT 1", [event_type]);

    return rows[0];
}

const findByEventChannel = async (event_type, channel) => {
    let [rows] = await pool.query("SELECT * FROM notification_templates WHERE event_type = ? AND default_channel = ? LIMIT 1", [event_type, channel]);

    return rows[0];
}

const getAll = async () => {
    let [rows] = await pool.query("SELECT * FROM notification_templates");

    return rows;
}

const update = async (template_id, is_active = 1) => {
    const [result] = await pool.query(
        "SELECT * FROM notification_templates WHERE template_id = ? LIMIT 1",
        [template_id]
    );

    await pool.query(
        "UPDATE notification_templates SET is_active = ? WHERE template_id = ?",
        [is_active, result[0].template_id]
    );

    return {
        ...result[0],
        is_active
    };
}
module.exports = {
    create,
    findByEventType,
    findByEventChannel,
    findTemplateById,
    getAll,
    update
}
