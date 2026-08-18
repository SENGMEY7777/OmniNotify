const template = require('../../models/admin/templateModel');
const { v4: uuidv4 } = require('uuid');


const createTemplate = async (event_type, title_template, body_template, channel, is_active = 1) => {
    
    const existingTemplate = await template.findByEventType(event_type);
    if (existingTemplate) {
       throw new Error(`Template for event '${event_type}' already exists`);
    }

    const newTemplate = {
        template_id: uuidv4(),
        event_type,
        title_template,
        body_template,
        default_channel: channel,
        is_active,
        created_at: new Date(),
        updated_at: new Date()
    };

    await template.create(newTemplate);
    return newTemplate;
}

module.exports = {
    createTemplate
}