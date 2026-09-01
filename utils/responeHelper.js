const sendResponse = (res, statusCode, success, message, data = undefined, error = null) => {
    return res.status(statusCode).json({
        success,
        message,
        ...(data !== null && data !== undefined && { data }),
        ...(error && {error})
    });
};

module.exports = sendResponse;
