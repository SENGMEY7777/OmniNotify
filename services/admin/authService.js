const authModel = require("../../models/admin/authModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const jwtConfig = require("../../configs/jwt");

const login = async (email, password) => {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const plainPassword = String(password || '');
    if (!normalizedEmail || !plainPassword) {
        throw new Error("Invalid email or password");
    }

    const admin = await authModel.findAdminByEmail(normalizedEmail);
    if (!admin || !admin.status) {
        throw new Error("Invalid email or password");
    }

    
    const isBcryptHash = typeof admin.password_hash === 'string' && /^\$2[aby]?\$\d{2}\$/.test(admin.password_hash);
    const isPasswordMatch = isBcryptHash
        ? await bcrypt.compare(plainPassword, admin.password_hash)
        : plainPassword === admin.password_hash;
    if (!isPasswordMatch) {
        throw new Error("Invalid email or password");
    }

    if (!isBcryptHash) {
        const upgradedHash = await bcrypt.hash(plainPassword, 12);
        await authModel.updatePasswordHash(admin.user_id, upgradedHash);
    }
    
    const token = jwt.sign(
        { id: admin.user_id, role: admin.role },
        jwtConfig.secret,
        { expiresIn: jwtConfig.expiresIn }
    );
    await authModel.setToken(admin.user_id, token);
    return { token, user: {
        user_id: admin.user_id,
        full_name: admin.full_name,
        email: admin.email,
        phone_number: admin.phone_number,
        role: admin.role,
        status: Boolean(admin.status),
        created_at: admin.created_at,
        updated_at: admin.updated_at
    }};
}

const logout = async (token) => {
    if (!token) {
        throw new Error("Invalid token");
    }

    await authModel.updateToken(token);
}


module.exports = {
    login,
    logout
};
