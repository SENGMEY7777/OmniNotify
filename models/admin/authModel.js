const pool = require("../../configs/db");


const findAdminByEmail = async (email) => {
    const [rows] = await pool.query(
        "SELECT user_id, full_name, email, phone_number, password_hash, role, status, created_at, updated_at FROM users WHERE email = ? AND role = 'admin' LIMIT 1",
        [email]
    );

    return rows[0];
}


const findAdminById = async (id) => {
    const [rows] = await pool.query("SELECT user_id, full_name, email, phone_number, role, status, created_at, updated_at FROM users WHERE user_id = ? AND role = 'admin' LIMIT 1", [id]);

    return rows[0];
}

const updatePasswordHash = async (userId, passwordHash) => {
    await pool.query(
        "UPDATE users SET password_hash = ? WHERE user_id = ? AND role = 'admin'",
        [passwordHash, userId]
    );
}

const findVerifyEmail = async (token) => {
    let [rows] = await pool.query(
        "SELECT user_id, full_name, email, phone_number, role, status, token, is_verified, verification_token, verification_expires FROM users WHERE verification_token = ? AND verification_expires > NOW()",
        [token]
    );
    return rows[0];
}

const getToken = async (token) => {
    const [rows] = await pool.query("SELECT token FROM users WHERE token = ?", [token]);
    return rows[0]?.token;
}

const setToken = async (userId, token) => {
    await pool.query(
        "UPDATE users SET token = ? WHERE user_id = ? AND role = 'admin'",
        [token, userId]
    );
}

const updateToken = async (token) => {
    const [result] = await pool.query("UPDATE users SET token = NULL WHERE token = ?", [token]);

    return result.affectedRows;
};





module.exports = {            
    findAdminByEmail,
    findAdminById,                   
    updatePasswordHash,
    findVerifyEmail,
    getToken,
    setToken,
    updateToken

}
