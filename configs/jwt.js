const dotenv = require('dotenv');

dotenv.config();

const secret = process.env.JWT_SECRET;
if (!secret) {
    throw new Error('JWT_SECRET is not configured');
}

const jwtConfig = {
    secret,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
};

module.exports = jwtConfig;
