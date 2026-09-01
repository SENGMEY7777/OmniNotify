const profileService = require("../../services/admin/profileService");
const sendResponse = require("../../utils/responeHelper");

const updateProfile = async (req, res) => {
    try {
        const result = await profileService.updateProfile(req.user.id, req.validateBody || req.body || {});
        sendResponse(res, 200, true, "Admin profile updated successfully", result);
    }catch (error) {
        const statusCode = ["Email already exists", "Phone number already exists"].includes(error.message)
            ? 409 : error.message === "Admin not found" ? 404 : 500;
        sendResponse(res, statusCode, false, error.message);
    }
};

const getProfile = async (req, res) => {
    try {
        const result = await profileService.getProfile(req.user.id);
        sendResponse(res, 200, true, "Admin profile retrieved successfully", result);
    } catch (error) {
        sendResponse(res, error.message === "Admin not found" ? 404 : 500, false, error.message);
    }
};

const updateAvatar = async (req, res) => {
    try {
        const result = await profileService.updateAvatar(req.user.id, {
            file: req.file,
            avatarUrl: req.body?.avatar_url,
        });
        sendResponse(res, 200, true, "Admin avatar updated successfully", result);
    } catch (error) {
        const statusCode = error.message === "Admin not found" ? 404
            : error.message === "Avatar file or avatar_url is required" ? 400 : 500;
        sendResponse(res, statusCode, false, error.message);
    }
};

const deleteAvatar = async (req, res) => {
    try {
        await profileService.deleteAvatar(req.user.id);
        sendResponse(res, 200, true, "Admin avatar deleted successfully");
    } catch (error) {
        const statusCode = ["Admin not found", "Avatar does not exist"].includes(error.message)
            ? 404 : 500;
        sendResponse(res, statusCode, false, error.message);
    }
};

module.exports = {
    getProfile,
    updateProfile,
    updateAvatar,
    deleteAvatar
}
