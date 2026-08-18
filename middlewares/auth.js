const jwt = require("jsonwebtoken");
const jwtConfig = require("../configs/jwt");
const authModel = require("../models/admin/authModel");

const isLogin = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    
    const parts = authHeader.trim().split(/\s+/);
        if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
            return res.status(401).json({
                result: false,
                msg: "Invalid token"
            });
        }

    try {
        const token = parts[1];
        const decoded = jwt.verify(token, jwtConfig.secret);
        const storedToken = await authModel.getToken(token);

        if (!storedToken) {
            return res.status(401).json({
                result: false,
                msg: "Invalid token or token has expired"
            });
        }

        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        return res.status(401).json({
            result: false,
            msg: "Invalid token or token has expired"
        });
    }
}

module.exports = isLogin;
