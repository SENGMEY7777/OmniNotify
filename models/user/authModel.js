const pool = require("../../configs/db");

const findUserByEmail = async (email) => {
    const [result] = await pool.query(
        "SELECT * FROM users WHERE email = ? LIMIT 1",
        [email]
    );

    return result[0];
}

const findUserAccountByEmail = async (email) => {
    const [result] = await pool.query(
        "SELECT * FROM users WHERE email = ? AND role = 'user' LIMIT 1",
        [email]
    );

    return result[0];
}

const findUserByPwd = async (password_hash) => {
    const [result] = await pool.query(
        "SELECT * FROM users WHERE password_hash = ? LIMIT 1",
        [password_hash]
    );

    return result[0];
}
const findUserById = async (user_id) => {
    const [result] = await pool.query(
        "SELECT user_id, full_name, email, phone_number, telegram_chat_id, avatar_url, role, status, is_verified, is_active, created_at, updated_at FROM users WHERE user_id = ? LIMIT 1",
        [user_id]
    );

    return result[0];
}

const findAllUsers = async () => {
    const [result] = await pool.query(
        "SELECT user_id, full_name, email, phone_number, avatar_url, role, status, is_verified, is_active, created_at, updated_at FROM users ORDER BY created_at DESC"
    );

    return result;
};

const findPhoneNumber = async (phone_number) => {
    const raw = String(phone_number || '').trim();
    const digits = raw.replace(/[\s()+-]/g, '');
    const candidates = new Set([raw, digits]);
    if (digits.startsWith('0')) candidates.add(`855${digits.slice(1)}`);
    if (digits.startsWith('855')) candidates.add(`0${digits.slice(3)}`);

    const [result] = await pool.query(
        `SELECT * FROM users WHERE phone_number IN (${[...candidates].map(() => '?').join(', ')}) LIMIT 1`,
        [...candidates]
    );

    return result[0];
}

const findUserByPhoneNumber = async (phone_number) => {
    const raw = String(phone_number || '').trim();
    const digits = raw.replace(/[\s()+-]/g, '');
    const candidates = new Set([raw, digits]);
    if (digits.startsWith('0')) candidates.add(`855${digits.slice(1)}`);
    if (digits.startsWith('855')) candidates.add(`0${digits.slice(3)}`);

    const [result] = await pool.query(
        `SELECT * FROM users
          WHERE role = 'user'
            AND phone_number IN (${[...candidates].map(() => '?').join(', ')})
          LIMIT 1`,
        [...candidates]
    );

    return result[0];
};

const register = async (body) => {
    const arr = [
        body.user_id,
        body.full_name,
        body.email,
        body.phone_number,
        body.password_hash,
        body.role,
        body.status,
        0,
        0,
        body.verification_token,
        body.verification_expires
    ];

    const [result] = await pool.query(
        "INSERT INTO users (user_id, full_name, email, phone_number, password_hash, role, status, is_verified, is_active, verification_token, verification_expires, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())",
        arr
    );

    return result;
}

const updateVerificationToken = async (user_id, verification_token, verification_expires) => {
    const [result] = await pool.query(
        "UPDATE users SET verification_token = ?, verification_expires = ? WHERE user_id = ?",
        [verification_token, verification_expires, user_id]
    );

    return result;
};

const findByVerificationToken = async (token) => {
    const verificationToken = String(token || '').trim();

    const [result] = await pool.query(
        "SELECT user_id, verification_expires FROM users WHERE TRIM(verification_token) = TRIM(?) AND is_verified = 0 LIMIT 1",
        [verificationToken]
    );

    return result[0];
};

const verifyEmail = async (user_id) => {
    await pool.query(
        "UPDATE users SET is_verified = 1, is_active = 1, verification_token = NULL, verification_expires = NULL, updated_at = NOW() WHERE user_id = ?",
        [user_id]
    );
};

const updatePasswordHash = async (userId, passwordHash) => {
    await pool.query(
        "UPDATE users SET password_hash = ? WHERE user_id = ?",
        [passwordHash, userId]
    );
};

const updateToken = async (userId, token) => {
    await pool.query(
        "UPDATE users SET token = ? WHERE user_id = ?",
        [token, userId]
    );
};

const updateOtp = async (userId, otp, expiresAt) => {
    await pool.query(
        `UPDATE users
            SET password_reset_otp = ?, password_reset_expires = ?, updated_at = NOW()
          WHERE user_id = ?`,
        [otp, expiresAt, userId]
    );
};

const findPasswordResetOtp = async (email) => {
    const [rows] = await pool.query(
        `SELECT user_id, password_reset_otp, password_reset_expires
           FROM users WHERE email = ? LIMIT 1`,
        [email]
    );
    return rows[0];
};

const clearPasswordResetOtp = async (userId) => {
    await pool.query(
        `UPDATE users SET password_reset_otp = NULL,
                password_reset_expires = NULL, updated_at = NOW()
          WHERE user_id = ?`,
        [userId]
    );
};

const findToken = async (token) => {
    const [rows] = await pool.query(
        "SELECT token FROM users WHERE token = ?",
        [token]
    );
    return rows[0]?.token;
}

const logout = async (token) => {
    await pool.query(
        "UPDATE users SET token = NULL WHERE token = ?",
        [token]
    );
};

const saveTelegramLinkToken = async (userId, token, expiresAt) => {
    await pool.query(
        `UPDATE users
            SET telegram_link_token = ?, telegram_link_expires = ?
          WHERE user_id = ?`,
        [token, expiresAt, userId]
    );
};

const linkTelegramChat = async (token, chatId) => {
    const [rows] = await pool.query(
        `SELECT user_id FROM users
          WHERE telegram_link_token = ?
            AND telegram_link_expires > NOW()
          LIMIT 1`,
        [token]
    );
    const user = rows[0];
    if (!user) return null;

    await pool.query(
        `UPDATE users
            SET telegram_chat_id = ?,
                telegram_link_token = NULL,
                telegram_link_expires = NULL,
                updated_at = NOW()
          WHERE user_id = ?`,
        [String(chatId), user.user_id]
    );
    return user.user_id;
};


module.exports = {
    findUserByEmail,
    findUserAccountByEmail,
    findUserByPwd,
    findUserById,
    findAllUsers,
    findPhoneNumber,
    findUserByPhoneNumber,
    register,
    updateVerificationToken,
    findByVerificationToken,
    verifyEmail,
    updatePasswordHash,
    updateToken,
    updateOtp,
    findPasswordResetOtp,
    clearPasswordResetOtp,
    findToken,
    logout
    ,saveTelegramLinkToken,
    linkTelegramChat
}
