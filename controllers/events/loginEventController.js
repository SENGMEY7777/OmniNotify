const loginEventService = require("../../services/events/loginEventService");
const sendResponse = require("../../utils/responeHelper");

const createLoginEvent = async (req, res) => {
    try {
        const result = await loginEventService.createLoginEvent(req.body || {});
        sendResponse(res, 202, true, "Login event accepted", result);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

module.exports = { createLoginEvent };
