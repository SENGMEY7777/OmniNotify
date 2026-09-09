const authService = require("../../services/user/authService");
const auditService = require("../../services/admin/auditService");
const sendResponse = require("../../utils/responeHelper");
const { getClientIp } = require("../../utils/requestIp");

const register = async (req, res) => {
    try {
        const body = req.validateBody || req.body || {};
        const result = await authService.register(body);
        await auditService.writeAuditLog({
            user_id: result.user_id, action: "REGISTER", entity_type: "USER", entity_id: result.user_id,
            new_value: { email: result.email, full_name: result.full_name },
            ip_address: getClientIp(req), user_agent: req.get("user-agent")
        });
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
            ip: getClientIp(req),
            userAgent: req.headers["user-agent"] || "Unknown"
        });
        sendResponse(res, 200, true, "Login successfully", result);

        // Record audit log in background
        setImmediate(() => {
            auditService.writeAuditLog({
                user_id: result.user.user_id, action: "LOGIN_SUCCESS", entity_type: "USER",
                entity_id: result.user.user_id, ip_address: getClientIp(req), user_agent: req.get("user-agent")
            }).catch(() => {});
        });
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
        await auditService.writeAuditLog({
            user_id: req.user.id, action: "LOGOUT", entity_type: "USER", entity_id: req.user.id,
            ip_address: getClientIp(req), user_agent: req.get("user-agent")
        });
        sendResponse(res, 200, true, "Logout successfully");
    } catch (error) {
        sendResponse(res, 500, false, error.message); 
    }
}

const sentOtp = async (req, res) => {
    try {
        const { email } = req.validateBody || req.body || {};
        const result = await authService.sentOtp(email);
        sendResponse(res, 200, true, "Password reset OTP sent successfully", result);
    } catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.validateBody || req.body || {};
        const result = await authService.verifyOtp(email, otp);
        sendResponse(res, 200, true, "OTP verified successfully", result);
    }catch (error) {
        sendResponse(res, error.message === "Email not found" ? 404 : 400, false, error.message);
    }
};

const resetPassword = async (req, res) => {
    try {
        const body = req.validateBody || req.body || {};
        const newPassword = body.new_password || body.password || body.password_hash;
        await authService.resetPassword(body.email, body.otp, newPassword);
        sendResponse(res, 200, true, "Password reset successfully");
    } catch (error) {
        sendResponse(res, error.message === "Email not found" ? 404 : 400, false, error.message);
    }
};

module.exports = {
    register,
    verifyEmail,
    resentVerification,
    login,
    getAllUser,
    getMe,
    logout,
    sentOtp,
    verifyOtp,
    resetPassword
};
