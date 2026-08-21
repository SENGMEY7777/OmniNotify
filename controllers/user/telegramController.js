const telegramService = require("../../services/user/telegramService");
const sendResponse = require("../../utils/responeHelper");

const createLink = async (req, res) => {
    try {
        const result = await telegramService.createLink(req.user.id);
        sendResponse(res, 200, true, "Telegram link created successfully", result);
    } catch (error) {
        sendResponse(res, 500, false, error.message);
    }
};

module.exports = { createLink };
