const authService = require("../../services/admin/authService");
const  sendResponse = require("../../utils/responeHelper");

const login = async (req, res) => {
    try {
        const body = req.body || {};
        const password = body.password ?? body.password_hash ?? body.passwordHash;
        let result = await authService.login(body.email, password);
        sendResponse(res, 200, true, "Login successfully", result);
    }catch (error) {
        sendResponse(res, 401, false, error.message);
    }
};

const logout = async (req, res) => {
    try {
        await authService.logout(req.token);
        sendResponse(res, 200, true, "Logout successfully");
    }catch (error) {
        sendResponse(res, 500, false, error.message);
    }
}

module.exports = {
    login,
    logout
};
