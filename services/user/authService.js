const authModel = require("../../models/user/authModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const jwtConfig = require("../../configs/jwt");
const { v4: uuidv4 } = require("uuid");
const crypto = require("crypto");
const { sendVerificationEmail } = require("../../utils/mailService");

const register = async (body) => {
    const full_name = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone_number = String(body.phone_number || "").trim();

    if (!full_name || !email || !phone_number || !body.password_hash) {
        throw new Error("All required fields must be provided");
    }

    const checkEmail = await authModel.findUserByEmail(email);
    if (checkEmail) {
        throw new Error("Email already exists");
    }

    const checkPhoneNumber = await authModel.findPhoneNumber(phone_number);
    if (checkPhoneNumber) {
        throw new Error("Phone number already exists");
    }

    const password_hash = await bcrypt.hash(String(body.password_hash), 10);
    const user_id = uuidv4();
    const verification_token = crypto.randomBytes(32).toString("hex");
    const verification_expires = new Date(Date.now() + 5 * 60 * 60 * 1000);

    await authModel.register({
        user_id,
        full_name,
        email,
        password_hash,
        phone_number,
        role: "user",
        status: 1,
        is_verified: 0,
        is_active: 0,
        verification_token,
        verification_expires,
    });

    await authModel.updateVerificationToken(
        user_id,
        verification_token,
        verification_expires
    );

    await sendVerificationEmail(email, verification_token, full_name);

    return await authModel.findUserById(user_id);
};

const verifyEmail = async (token) => {
    const verificationToken = String(token || "").trim();

    if (!verificationToken) {
        throw new Error("Verification token is required");
    }

    const user = await authModel.findByVerificationToken(verificationToken);
    if (!user) {
        throw new Error("Verification token is invalid");
    }

    if (!user.verification_expires || new Date(user.verification_expires) <= new Date()) {
        throw new Error("Verification token has expired");
    }

    await authModel.verifyEmail(user.user_id);
};

const resentVerification = async (email) => {
    const user = await authModel.findUserByEmail(email);
    if (!user) {
        throw new Error("Email not found");
    }

    const verification_token = crypto.randomBytes(32).toString("hex");
    const verification_expires = new Date(Date.now() + 5 * 60 * 60 * 1000);

    await authModel.updateVerificationToken(
        user.user_id,
        verification_token,
        verification_expires
    );

    await sendVerificationEmail(email, verification_token, user.full_name);
};

const login = async (email, password_hash) => {
    if (!email || !password_hash) {
        throw new Error("Invalid email or password");
    }

    const user = await authModel.findUserByEmail(email);
    if (!user || !user.status) {
        throw new Error("Invalid email or password");
    }

    if (!user.is_verified) {
        throw new Error("Please verify your email before logging in");
    }

    const isBcryptHash = typeof user.password_hash === "string" && /^\$2[aby]?\$\d{2}\$/.test(user.password_hash);
    const isPasswordMatch = isBcryptHash
        ? await bcrypt.compare(password_hash, user.password_hash)
        : password_hash === user.password_hash;

    if (!isPasswordMatch) {
        throw new Error("Invalid email or password");
    }

    if (!isBcryptHash) {
        const upgradedHash = await bcrypt.hash(password_hash, 12);
        await authModel.updatePasswordHash(user.user_id, upgradedHash);
    }

    const token = jwt.sign(
        { id: user.user_id, role: user.role },
        jwtConfig.secret,
        { expiresIn: jwtConfig.expiresIn }
    );

    await authModel.updateToken(user.user_id, token);

    return {
        token,
        user: {
            user_id: user.user_id,
            full_name: user.full_name,
            email: user.email,
            phone_number: user.phone_number,
            role: user.role,
            status: Boolean(user.status),
            is_verified: Boolean(user.is_verified),
            is_active: Boolean(user.is_active),
            created_at: user.created_at,
            updated_at: user.updated_at,
        },
    };
};

const getAll = async () => {
    const result = await authModel.findAllUsers();

    return result;
}

const getMe = async (user_id) => {
    const user = await authModel.findUserById(user_id);
    if(!user){
        throw new Error("User not found");
    }

    return user;
}

const logout = async (token) => {
    const user = await authModel.findToken(token);
    if (!user) {
        throw new Error("Invalid token");
    }
    await authModel.logout(token);
}

module.exports = {
    register,
    verifyEmail,
    resentVerification,
    login,
    getAll,
    getMe,
    logout
};
