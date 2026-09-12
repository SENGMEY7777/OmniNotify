const db = require('../configs/db');
const sendResponse = require('../utils/responeHelper');

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const MAX_KEY_LENGTH = 255;

const getUserId = (req) => req.user?.id ?? req.body?.user_id ?? 'SYSTEM';

const parsePayload = (payload) => {
  if (payload === null || payload === undefined) return payload;
  if (typeof payload !== 'string') return payload;

  try {
    return JSON.parse(payload);
  } catch {
    return payload;
  }
};

const checkIdempotency = async (req, res, next) => {
  if (!MUTATING_METHODS.has(req.method)) return next();

  const idempotencyKey = req.get('Idempotency-Key')?.trim();
  if (!idempotencyKey) return next();

  if (idempotencyKey.length > MAX_KEY_LENGTH) {
    return sendResponse(
      res,
      400,
      false,
      `Idempotency-Key must be ${MAX_KEY_LENGTH} characters or fewer`,
      null,
      { code: 'INVALID_IDEMPOTENCY_KEY' }
    );
  }

  const userId = getUserId(req);

  try {
    const [existing] = await db.query(
      `SELECT response_payload, status_code
       FROM idempotency_keys
       WHERE idempotency_key = ? AND user_id = ?
       LIMIT 1`,
      [idempotencyKey, userId]
    );

    if (existing.length > 0) {
      return res
        .status(existing[0].status_code || 200)
        .json(parsePayload(existing[0].response_payload));
    }
  } catch (error) {
    console.error('Idempotency lookup failed:', error.message);
    return next();
  }

  let responsePayload;
  const originalJson = res.json.bind(res);
  const originalSend = res.send.bind(res);

  res.json = (payload) => {
    responsePayload = payload;
    return originalJson(payload);
  };

  res.send = (payload) => {
    if (responsePayload === undefined) responsePayload = parsePayload(payload);
    return originalSend(payload);
  };

  res.once('finish', () => {
    if (res.statusCode < 200 || res.statusCode >= 300 || responsePayload === undefined) {
      return;
    }

    db.query(
      `INSERT INTO idempotency_keys
       (idempotency_key, user_id, response_payload, status_code, created_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [idempotencyKey, userId, JSON.stringify(responsePayload), res.statusCode]
    ).catch((error) => {
      console.error('Idempotency save failed:', error.message);
    });
  });

  return next();
};

module.exports = { checkIdempotency };
