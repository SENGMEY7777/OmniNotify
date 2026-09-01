const pool = require("../../configs/db");

const getProfile = async (userId) => {
    const [rows] = await pool.query(
        `SELECT user_id, full_name, email, phone_number, gender, avatar_url, role,
                status, is_verified, is_active, created_at, updated_at
           FROM users
          WHERE user_id = ? AND role = 'admin'
          LIMIT 1`,
        [userId]
    );
    return rows[0];
};

const findUserByEmail = async (email, userId) => {
    const [rows] = await pool.query(
        "SELECT user_id FROM users WHERE email = ? AND user_id <> ? LIMIT 1",
        [email, userId]
    );
    return rows[0];
};

const findUserByPhone = async (phoneNumber, userId) => {
    const [rows] = await pool.query(
        "SELECT user_id FROM users WHERE phone_number = ? AND user_id <> ? LIMIT 1",
        [phoneNumber, userId]
    );
    return rows[0];
};

const updateProfile = async ({ userId, fullName, email, phoneNumber, gender }) => {
    await pool.query(
        `UPDATE users
            SET full_name = ?, email = ?, phone_number = ?, gender = ?, updated_at = NOW()
          WHERE user_id = ? AND role = 'admin'`,
        [fullName, email, phoneNumber, gender, userId]
    );
};

const updateAvatar = async (userId, avatarUrl) => {
    await pool.query(
        `UPDATE users SET avatar_url = ?, updated_at = NOW()
          WHERE user_id = ? AND role = 'admin'`,
        [avatarUrl, userId]
    );
};

module.exports = { getProfile, findUserByEmail, findUserByPhone, updateProfile, updateAvatar };
