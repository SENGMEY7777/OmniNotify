// Values returned to clients or written to audit logs must be sanitized.
// Do not use these helpers for actual email/SMS delivery addresses.
const REMOVED_KEYS = new Set([
  'password', 'password_hash', 'confirm_password', 'token', 'access_token',
  'refresh_token', 'verification_token', 'verification_expires', 'otp',
  'otp_code', 'password_reset_otp', 'password_reset_expires', 'secret',
  'api_key', 'authorization', 'telegram_chat_id'
]);

const normalizeKey = (key) => String(key).toLowerCase().replace(/[-\s]/g, '_');

const maskAccount = (accountNumber) => {
  if (accountNumber === null || accountNumber === undefined || accountNumber === '') return '****';
  const digits = String(accountNumber).replace(/\D/g, '');
  return digits.length <= 4 ? '****' : `****${digits.slice(-4)}`;
};

const maskPhone = (phoneNumber) => {
  if (phoneNumber === null || phoneNumber === undefined || phoneNumber === '') return '****';
  const value = String(phoneNumber).trim();
  const digits = value.replace(/\D/g, '');
  if (digits.length < 8) return '****';
  const prefix = value.startsWith('+') ? `+${digits.slice(0, 3)}` : digits.slice(0, 4);
  return `${prefix}******${digits.slice(-4)}`;
};

const maskEmail = (email) => {
  const value = String(email || '').trim();
  const at = value.indexOf('@');
  if (at <= 0) return '****';
  const local = value.slice(0, at);
  return `${local[0]}***${local.length > 1 ? local.slice(-1) : ''}${value.slice(at)}`;
};

const maskValueForKey = (key, value) => {
  const normalized = normalizeKey(key);
  if (normalized === 'email' || normalized.endsWith('_email')) return maskEmail(value);
  if (normalized === 'phone' || normalized.includes('phone') || normalized === 'mobile') return maskPhone(value);
  if (normalized.includes('account') || normalized === 'pan' || normalized.includes('card_number') || normalized === 'iban') {
    return maskAccount(value);
  }
  return value;
};

const sanitizeSensitiveData = (value) => {
  const walk = (current, parentKey = '') => {
    if (Array.isArray(current)) return current.map((item) => walk(item, parentKey));
    if (!current || typeof current !== 'object') return maskValueForKey(parentKey, current);

    return Object.entries(current).reduce((result, [key, child]) => {
      const normalized = normalizeKey(key);
      if (REMOVED_KEYS.has(normalized) || normalized.includes('password') || normalized.includes('token')) return result;
      result[key] = child && typeof child === 'object'
        ? walk(child, key)
        : maskValueForKey(key, child);
      return result;
    }, {});
  };

  return walk(value);
};

const sanitizeNotificationResponse = (notification) => sanitizeSensitiveData(notification);

module.exports = {
  maskAccount,
  maskPhone,
  maskEmail,
  sanitizeSensitiveData,
  sanitizeNotificationResponse
};
