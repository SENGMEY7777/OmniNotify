const { rateLimit } = require('express-rate-limit');

const numberFromEnv = (name, fallback) => {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

const limiter = ({ windowMs, limit, message }) => rateLimit({
  windowMs,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message },
});

const apiRateLimiter = limiter({
  windowMs: numberFromEnv('RATE_LIMIT_API_WINDOW_MS', 15 * 60 * 1000),
  limit: numberFromEnv('RATE_LIMIT_API_MAX', 300),
  message: 'Too many requests. Please try again later.',
});

const loginRateLimiter = limiter({
  windowMs: numberFromEnv('RATE_LIMIT_LOGIN_WINDOW_MS', 15 * 60 * 1000),
  limit: numberFromEnv('RATE_LIMIT_LOGIN_MAX', 10),
  message: 'Too many login attempts. Please try again later.',
});

const registrationRateLimiter = limiter({
  windowMs: numberFromEnv('RATE_LIMIT_REGISTER_WINDOW_MS', 60 * 60 * 1000),
  limit: numberFromEnv('RATE_LIMIT_REGISTER_MAX', 5),
  message: 'Too many registration attempts. Please try again later.',
});

const recoveryRateLimiter = limiter({
  windowMs: numberFromEnv('RATE_LIMIT_RECOVERY_WINDOW_MS', 15 * 60 * 1000),
  limit: numberFromEnv('RATE_LIMIT_RECOVERY_MAX', 5),
  message: 'Too many account recovery attempts. Please try again later.',
});

const coreBankingRateLimiter = limiter({
  windowMs: numberFromEnv('RATE_LIMIT_BANKING_WINDOW_MS', 60 * 1000),
  limit: numberFromEnv('RATE_LIMIT_BANKING_MAX', 120),
  message: 'Core banking request rate limit exceeded. Please retry later.',
});

module.exports = {
  apiRateLimiter,
  loginRateLimiter,
  registrationRateLimiter,
  recoveryRateLimiter,
  coreBankingRateLimiter,
};
