const crypto = require("crypto");
const sendResponse = require("../utils/responeHelper");

const auhthenticateService = (req, res, next) => {
    const serviceToken = req.get("x-service-token");
    const expectedServiceToken = process.env.SERVICE_TOKEN;
    const provided = Buffer.from(serviceToken || "");
    const expected = Buffer.from(expectedServiceToken || "");
    const valid = expected.length > 0
        && provided.length === expected.length
        && crypto.timingSafeEqual(provided, expected);
    if(!valid){
        return sendResponse(
            res,
            401,
            false,
            "Unauthorized: Invalid or missing X-Service-Token header",
            null,
            { code: 'INVALID_SERVICE_TOKEN' }
        );
    }
    next();
}

module.exports = {
    auhthenticateService
}
