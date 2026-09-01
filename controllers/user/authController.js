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

const login = async (req, res) => {
    try {
        const { email, password_hash } = req.validateBody || req.body || {};
        const result = await authService.login(email, password_hash, {
            ip: req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress,
            userAgent: req.headers["user-agent"] || "Unknown"
        });
        sendResponse(res, 200, true, "Login successfully", result);
    } catch (error) {
        sendResponse(res, 401, false, error.message);
    }
};

const getAllUser = async (req, res) => {
    try {
        const users = await authService.getAll();
        sendResponse(res, 200, true, "Users retrieved successfully", {
            total: users.length,
            users
        });
    } catch (error) {
        sendResponse(res, 500, false, error.message);
    }
    
}

const getMe = async (req, res) => {
    try {
        const result = await authService.getMe(req.user.id);
        sendResponse(res, 200, true, "Get me successfully", result);
    } catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

const logout = async (req, res) => {
    try {
        await authService.logout(req.token);
        sendResponse(res, 200, true, "Logout successfully");
    } catch (error) {
        sendResponse(res, 500, false, error.message); 
    }
}

module.exports = {
    register,
    verifyEmail,
    resentVerification,
    login,
    getAllUser,
    getMe,
    logout
};
