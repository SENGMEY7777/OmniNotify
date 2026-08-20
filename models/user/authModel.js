const pool = require("../../configs/db");

const findUserByEmail = async (email) => {
    const [result] = await pool.query(
        "SELECT * FROM users WHERE email = ? LIMIT 1",
        [email]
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

const findByVerificationToken = async (token) => {
    const [result] = await pool.query(
        "SELECT user_id FROM users WHERE verification_token = ? AND verification_expires > NOW() LIMIT 1",
        [token]
    );

    return result[0];
};

const verifyEmail = async (user_id) => {
    await pool.query(
        "UPDATE users SET is_verified = 1, is_active = 1, verification_token = NULL, verification_expires = NULL, updated_at = NOW() WHERE user_id = ?",
        [user_id]
    );
};

module.exports = {
    findUserByEmail,
    findUserById,
    findPhoneNumber,
    register,
    findByVerificationToken,
    verifyEmail
}
