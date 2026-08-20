const authModel = require("../../models/user/authModel");
const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");
const crypto = require("crypto");
const { sendVerificationEmail } = require("../../utils/mailService");

const register = async (body = {}) => {
    const full_name = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone_number = String(body.phone_number || "").trim();
    const password = String(body.password || "");
    const role = body.role || "user";
    const status = body.status ?? 1;

    if (!full_name || !email || !phone_number || !password) {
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

    const password_hash = await bcrypt.hash(password, 12);
    const user_id = uuidv4();
    const verification_token = crypto.randomBytes(32).toString("hex");
    const verification_expires = new Date(Date.now() + 15 * 60 * 1000);

    const user = await authModel.register({
        user_id,
        full_name,
        email,
        password_hash,
        phone_number,
        role,
        status,
        verification_token,
        verification_expires,
    });

    await sendVerificationEmail(email, verification_token);

    return { user_id, full_name, email, phone_number, role, status };
};

const verifyEmail = async (token) => {
    if (!token) {
        throw new Error("Verification token is required");
    }

    const user = await authModel.findByVerificationToken(token);
    if (!user) {
        throw new Error("Verification token is invalid or expired");
    }

    await authModel.verifyEmail(user.user_id);
};

module.exports = {
    register,
    verifyEmail,
};
