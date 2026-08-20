const authService = require("../../services/user/authService");
const sendResponse = require("../../utils/responeHelper");

const register = async (req, res) => {
    try {
        const body = req.validateBody || req.body || {};
        const result = await authService.register(body);
        sendResponse(res, 200, true, "Register successfully", result);
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

const verifyEmail = async (req, res) => {
    try {
        await authService.verifyEmail(req.query.token);
        sendResponse(res, 200, true, "Email verified successfully");
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

const resentVerification = async (req, res) => {
    try {
        await authService.resentVerification(req.body.email);
        sendResponse(res, 200, true, "Resent verification successfully");
    } catch (error) {
        sendResponse(res, 400, false, error.message);
    }
};

module.exports = {
    register,
    verifyEmail,
    resentVerification
};
