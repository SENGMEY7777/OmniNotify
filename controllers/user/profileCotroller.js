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

const updateAvatar = async (req, res) => {
    try {
        const avatarUrl = req.body?.avatar_url;
        const result = await profileService.updateAvatar(req.user.id, {
            file: req.file,
            avatarUrl,
        });
        sendResponse(res, 200, true, "Avatar updated successfully", result);
    } catch (error) {
        const statusCode = error.message === "User not found" ? 404
            : error.message === "Avatar file or avatar_url is required" ? 400 : 500;
        sendResponse(res, statusCode, false, error.message);
    }
};

const deleteAvatar = async (req, res) => {
    try {
        await profileService.deleteAvatar(req.user.id);
        return sendResponse(res, 200, true, "Avatar deleted successfully");
    } catch (error) {
        const statusCode = ["User not found", "Avatar does not exist"].includes(error.message)
            ? 404
            : 500;
        sendResponse(res, statusCode, false, error.message);
    }
};

module.exports = {
    updateProfile,
    updateAvatar,
    deleteAvatar
};
