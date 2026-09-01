const profileService = require("../../services/user/profileService");
const sendResponse = require("../../utils/responeHelper");

const updateProfile = async (req, res) => {
    try {
        const body = req.validateBody || req.body || {};
        const result = await profileService.updateProfile(req.user.id, body);
        sendResponse(res, 200, true, "Profile updated successfully", result);
    } catch (error) {
        const statusCode = ["Email already exists", "Phone number already exists"].includes(error.message)
            ? 409
            : error.message === "User not found" ? 404 : 500;
        sendResponse(res, statusCode, false, error.message);
    }
};

module.exports = {
    updateProfile
};
