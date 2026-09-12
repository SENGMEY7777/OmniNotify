const sendResponse = (res, statusCode, success, message, data = null, error = null, meta = {}) => {
    const requestId = res?.req?.requestId || null;
    const body = {
        success: Boolean(success),
        message,
        data,
        meta,
        request_id: requestId,
    };

    if (!success) {
        body.error = error || {
            code: statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR',
        };
    }

    return res.status(statusCode).json(body);
};

module.exports = sendResponse;
