const templateService = require("../../services/admin/templateService");
const sendResponse = require("../../utils/responeHelper");

const createTemplate = async (req, res) => {
    try {
        const body = req.validateBody || {};
        const arr = [
            body.event_type,
            body.title_template,
            body.body_template,
            body.default_channel,
            body.is_active
        ];

        const [event_type, title_template, body_template, channel, is_active] = arr;
        const result = await templateService.createTemplate(event_type, title_template, body_template, channel, is_active);
        sendResponse(res, 200, true, "Create template successfully", result);

    } catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

const getAllTemplate = async (req, res) => {
    try {
        const result = await templateService.getAllTemplate();
        sendResponse(res, 200, true, "Get all template successfully", result);
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

const updateTemplate = async (req, res) => {
    
}

module.exports = {
    createTemplate,
    getAllTemplate,
    updateTemplate
}