require('dotenv').config();
const { verifyHmac } = require('../utils/hmacHelper');

/**
 * Enterprise M2M Webhook Authentication
 * Supports:
 *  1. HMAC-SHA256 Cryptographic Signatures (with Replay Attack protection)
 *  2. Legacy X-Service-Token (Backwards compatibility with Simulator)
 */
const verifyM2MAuthentication = (req, res, next) => {
  const secret = process.env.SERVICE_SECRET || 'banking_service_secret_2026';

  const signature = req.headers['x-signature'];
  const timestamp = req.headers['x-timestamp'];
  const serviceToken = req.headers['x-service-token'];

  // 1. High-Security Path: HMAC-SHA256 Signature Verification
  if (signature && timestamp) {
    const result = verifyHmac(signature, timestamp, req.body, secret);

    if (!result.valid) {
      const status = result.error.includes('timestamp') ? 401 : 403;
      return res.status(status).json({
        success: false,
        message: `Unauthorized: ${result.error}`
      });
    }

    req.m2m_auth_type = 'HMAC_SHA256';
    return next();
  }

  // 2. Standard Path: Static X-Service-Token
  if (serviceToken) {
    if (serviceToken !== secret) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Invalid X-Service-Token'
      });
    }

    req.m2m_auth_type = 'SERVICE_TOKEN';
    return next();
  }

  // If neither provided
  return res.status(401).json({
    success: false,
    message: 'Unauthorized: Missing X-Signature or X-Service-Token header'
  });
};

module.exports = {
  verifyM2MAuthentication
};
