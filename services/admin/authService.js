const authModel = require("../../models/admin/authModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const jwtConfig = require("../../configs/jwt");
const { v4: uuidv4 } = require("uuid");
const sessionModel = require("../../models/sessionModel");

const login = async (email, password, requestMeta = {}) => {
    if (!email || !password) {
        throw new Error("Invalid email or password");
    }

    const admin = await authModel.findAdminByEmail(email);
    if (!admin || !admin.status) {
        throw new Error("Invalid email or password");
    }

    
    const isBcryptHash = typeof admin.password_hash === 'string' && /^\$2[aby]?\$\d{2}\$/.test(admin.password_hash);
    const isPasswordMatch = isBcryptHash
        ? await bcrypt.compare(password, admin.password_hash)
        : password === admin.password_hash;
    if (!isPasswordMatch) {
        throw new Error("Invalid email or password");
    }

    if (!isBcryptHash) {
        const upgradedHash = await bcrypt.hash(password, 12);
        await authModel.updatePasswordHash(admin.user_id, upgradedHash);
    }
    
    const token = jwt.sign(
        { id: admin.user_id, role: admin.role },
        jwtConfig.secret,
        { expiresIn: jwtConfig.expiresIn }
    );
    await authModel.setToken(admin.user_id, token);
    const decodedToken = jwt.decode(token);
    await sessionModel.create({
        sessionId: uuidv4(),
        userId: admin.user_id,
        token,
        ipAddress: requestMeta.ip,
        userAgent: requestMeta.userAgent,
        expiresAt: new Date(decodedToken.exp * 1000),
    });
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
    if (!token || !(await sessionModel.removeByToken(token))) {
        throw new Error("Invalid token");
    }
}


module.exports = {
    login,
    logout,
};
