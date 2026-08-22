const auhthenticateService = (req, res, next) => {
    const serviceToken = req.get("x-service-token");
    const expectedServiceToken = process.env.SERVICE_TOKEN;
    if(!expectedServiceToken || serviceToken !== expectedServiceToken){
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
