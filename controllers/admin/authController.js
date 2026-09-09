const authService = require("../../services/admin/authService");
const auditService = require("../../services/admin/auditService");
const  sendResponse = require("../../utils/responeHelper");
const { getClientIp } = require("../../utils/requestIp");

const login = async (req, res) => {
    try {
        const body = req.body || {};
        const password = body.password ?? body.password_hash ?? body.passwordHash;
        let result = await authService.login(body.email, password, {
            ip: getClientIp(req),
            userAgent: req.get("user-agent"),
        });
        await auditService.writeAuditLog({
            user_id: result.user.user_id, action: "LOGIN_SUCCESS", entity_type: "USER",
            entity_id: result.user.user_id, ip_address: getClientIp(req), user_agent: req.get("user-agent")
        });
        sendResponse(res, 200, true, "Login successfully", result);
    }catch (error) {
        sendResponse(res, 401, false, error.message);
    }
};

const logout = async (req, res) => {
    try {
        await authService.logout(req.token);
        await auditService.writeAuditLog({
            user_id: req.user.id, action: "LOGOUT", entity_type: "USER",
            entity_id: req.user.id, ip_address: getClientIp(req), user_agent: req.get("user-agent")
        });
        sendResponse(res, 200, true, "Logout successfully");
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

module.exports = {
    login,
    logout
};
