const deviceModel = require('../../models/user/deviceModel');
const sendResponse = require('../../utils/responeHelper');

const list = async (req, res) => {
    try {
        const devices = await deviceModel.listByUser(req.user.id);
        sendResponse(res, 200, true, 'User devices retrieved successfully', devices);
    } catch (error) {
        sendResponse(res, 500, false, error.message);
    }
};

const revoke = async (req, res) => {
    try {
        const revoked = await deviceModel.revoke(req.params.deviceId, req.user.id);
        if (!revoked) return sendResponse(res, 404, false, 'Device not found');
        sendResponse(res, 200, true, 'Device revoked successfully');
    } catch (error) {
        sendResponse(res, 500, false, error.message);
    }
};

module.exports = { list, revoke };
