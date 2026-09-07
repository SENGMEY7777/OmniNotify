const crypto = require('crypto');

/**
 * Enterprise HMAC Utility Helper
 * Provides Sender & Receiver Cryptographic Functions
 */

/**
 * Compute HMAC-SHA256 signature for a given payload and timestamp
 */
const serializePayload = (payload) => {
  if (Buffer.isBuffer(payload)) return payload.toString('utf8');
  if (typeof payload === 'string') return payload;

  const serialized = JSON.stringify(payload);
  return serialized === undefined ? '' : serialized;
};

const computeHmacSignature = (timestamp, payload, secretKey) => {
  const data = `${timestamp}.${serializePayload(payload)}`;
  return crypto.createHmac('sha256', secretKey).update(data).digest('hex');
};

/**
 * 1. SENDER: Generate HMAC Headers for outgoing Webhook requests (Core Banking Side)
 */
const generateHmacHeaders = (payload, secretKey = process.env.SERVICE_SECRET || 'banking_service_secret_2026') => {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = computeHmacSignature(timestamp, payload, secretKey);

  return {
    'Content-Type': 'application/json',
    'X-Signature': signature,
    'X-Timestamp': timestamp.toString()
  };
};

/**
 * 2. RECEIVER: Verify HMAC signature with Timestamp Expiry and Timing Attack protection
 */
const verifyHmac = (
  signature,
  timestamp,
  payload,
  secretKey = process.env.SERVICE_SECRET || 'banking_service_secret_2026',
  maxAgeSeconds = 300
) => {
  if (typeof signature !== 'string' || typeof timestamp !== 'string') {
    return { valid: false, error: 'Missing X-Signature or X-Timestamp header' };
  }

  const currentTimestamp = Math.floor(Date.now() / 1000);
  const requestTimestamp = Number(timestamp);

  // Check timestamp validity & replay window (5 mins)
  if (!Number.isSafeInteger(requestTimestamp) || Math.abs(currentTimestamp - requestTimestamp) > maxAgeSeconds) {
    return { valid: false, error: 'Request timestamp expired (Replay Attack protection)' };
  }

  // Compute expected signature
  const expectedSignature = computeHmacSignature(timestamp, payload, secretKey);

  // Constant-time comparison to eliminate side-channel timing vulnerabilities
  const provided = Buffer.from(signature, 'utf8');
  const expected = Buffer.from(expectedSignature, 'utf8');
  const isValid = provided.length === expected.length && crypto.timingSafeEqual(provided, expected);

  if (!isValid) {
    return { valid: false, error: 'Invalid cryptographic signature' };
  }

  return { valid: true };
};

module.exports = {
  computeHmacSignature,
  serializePayload,
  generateHmacHeaders,
  verifyHmac
};
