const pool = require("../../configs/db");

const findUserByEmail = async (email) => {
    const [result] = await pool.query(
        "SELECT * FROM users WHERE email = ? LIMIT 1",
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
        "SELECT user_id, full_name, email, phone_number, avatar_url, role, status, is_verified, is_active, created_at, updated_at FROM users WHERE user_id = ? LIMIT 1",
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
    const [result] = await pool.query(
        "SELECT * FROM users WHERE phone_number = ? LIMIT 1",
        [phone_number]
    );

    return result[0];
}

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


module.exports = {
    findUserByEmail,
    findUserByPwd,
    findUserById,
    findAllUsers,
    findPhoneNumber,
    register,
    updateVerificationToken,
    findByVerificationToken,
    verifyEmail,
    updatePasswordHash,
    updateToken,
    findToken,
    logout
}
