require('dotenv').config();
const { verifyHmac } = require('../utils/hmacHelper');
const sendResponse = require('../utils/responeHelper');

const verifyM2MAuthentication = (req, res, next) => {
  const secret = process.env.SERVICE_SECRET || 'banking_service_secret_2026';

  const signature = req.headers['x-signature'];
  const timestamp = req.headers['x-timestamp'];
  const serviceToken = req.headers['x-service-token'];

  if (signature && timestamp) {
    const result = verifyHmac(signature, timestamp, req.body, secret);

    if (!result.valid) {
      const status = result.error.includes('timestamp') ? 401 : 403;
      return sendResponse(res, status, false, `Unauthorized: ${result.error}`, null, {
        code: status === 401 ? 'INVALID_M2M_TIMESTAMP' : 'INVALID_M2M_SIGNATURE',
      });
    }

    req.m2m_auth_type = 'HMAC_SHA256';
    return next();
  }


  if (serviceToken) {
    if (serviceToken !== secret) {
      return sendResponse(res, 403, false, 'Forbidden: Invalid X-Service-Token', null, {
        code: 'INVALID_SERVICE_TOKEN',
      });
    }

    req.m2m_auth_type = 'SERVICE_TOKEN';
    return next();
  }


  return sendResponse(res, 401, false, 'Unauthorized: Missing X-Signature or X-Service-Token header', null, {
    code: 'M2M_CREDENTIALS_REQUIRED',
  });
};

module.exports = {
  verifyM2MAuthentication
};
