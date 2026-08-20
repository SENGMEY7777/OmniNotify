const authModel = require("../../models/user/authModel");
const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");
const crypto = require("crypto");
const { sendVerificationEmail } = require("../../utils/mailService");

const register = async (body) => {
    
    const full_name = body.full_name.trim();
    const email = body.email.trim().toLowerCase();
    const phone_number = body.phone_number.trim();
    const checkEmail = await authModel.findUserByEmail(email);
    if (checkEmail) {
        throw new Error("Email already exists");
    }

    const checkPhoneNumber = await authModel.findPhoneNumber(phone_number);
    if (checkPhoneNumber) {
        throw new Error("Phone number already exists");
    }

    const password_hash = await bcrypt.hash(body.password, 10);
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
        created_at: new Date(),
        updated_at: new Date(),
    });

    await authModel.updateVerificationToken(
        user_id,
        verification_token,
        verification_expires
    );

    await sendVerificationEmail(email, verification_token);

    return await authModel.findUserById(user_id);
};

const verifyEmail = async (token) => {
    const verificationToken = String(token || '').trim();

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

    await sendVerificationEmail(email, verification_token);
};

module.exports = {
    register,
    verifyEmail,
    resentVerification
};
