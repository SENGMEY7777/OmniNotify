const crypto = require("crypto");

const auhthenticateService = (req, res, next) => {
    const serviceToken = req.get("x-service-token");
    const expectedServiceToken = process.env.SERVICE_TOKEN;
    const provided = Buffer.from(serviceToken || "");
    const expected = Buffer.from(expectedServiceToken || "");
    const valid = expected.length > 0
        && provided.length === expected.length
        && crypto.timingSafeEqual(provided, expected);
    if(!valid){
        return res.status(401).json({
            result: false,
            message: "Unauthorized: Invalid or missing X-Service-Token header"
        });
    }
    next();
}

module.exports = {
    auhthenticateService
}
