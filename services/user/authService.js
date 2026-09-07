const authModel = require("../../models/user/authModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const jwtConfig = require("../../configs/jwt");
const { v4: uuidv4 } = require("uuid");
const crypto = require("crypto");
const { sendVerificationEmail, sendOtpEmail } = require("../../utils/mailService");
const notificationModel = require("../../models/admin/notificationModel");
const templateModel = require("../../models/admin/templateModel");
const { emitNotification } = require("../../configs/socked");
const { enqueueNotification } = require("../notificationQueueService");
const sessionModel = require("../../models/sessionModel");


const getDeviceName = (userAgent = "") => {
    const browser = userAgent.includes("Edg/") ? "Edge"
        : userAgent.includes("Chrome/") ? "Chrome"
        : userAgent.includes("Firefox/") ? "Firefox"
        : userAgent.includes("Safari/") ? "Safari"
        : "Unknown browser";
    const os = userAgent.includes("Windows") ? "Windows"
        : userAgent.includes("Android") ? "Android"
        : userAgent.includes("iPhone") || userAgent.includes("iPad") ? "iOS"
        : userAgent.includes("Mac OS") ? "macOS"
        : userAgent.includes("Linux") ? "Linux"
        : "Unknown OS";
    return `${browser} / ${os}`;
};

const createLoginAlert = async (user, token, requestMeta = {}) => {
    try {
        const channel = String(process.env.LOGIN_ALERT_CHANNEL || "TELEGRAM").toUpperCase();
        const storedChannel = channel === "IN_APP" ? "PUSH" : channel;
        const targetChatId = user.telegram_chat_id || process.env.TELEGRAM_LOGIN_CHAT_ID;

        const loginTime = new Date().toLocaleString("en-GB", {
            timeZone: "Asia/Phnom_Penh",
            hour12: true
        });
        const device = getDeviceName(requestMeta.userAgent);
        const ip = requestMeta.ip || "Unknown IP";
        const alertBody = [
            "🔐 Security Alert: New Login Detected",
            "",
            "👤 User: " + (user.full_name || user.email),
            "📧 Email: " + user.email,
            "📱 Device: " + device,
            "🌐 IP: " + ip,
            "⏰ Time: " + loginTime,
            "",
            "If this was not you, please change your password immediately."
        ].join("\n");

        let telegramPromise = Promise.resolve();
        if ((channel === "TELEGRAM" || channel === "ALL") && targetChatId && process.env.TELEGRAM_BOT_TOKEN) {
            const { sendTelegram } = require("../notificationDeliveryService");
            telegramPromise = sendTelegram(targetChatId, alertBody).catch((tgErr) => {
                console.error("Direct Telegram login alert failed:", tgErr.message);
                return null;
            });
        }

        const notification_id = uuidv4();

        const dbOperations = (async () => {
            let template = null;
            try {
                template = (await templateModel.findByEventType("USER_LOGIN"))
                    || (await templateModel.findByEventType("LOGIN_SUCCESS_ALERT"))
                    || (await templateModel.findByEventType("SECURITY_ALERT"))
                    || ((await templateModel.getAll()) || [])[0];
            } catch (_) {}

            const notification = {
                notification_id,
                template_id: template?.template_id || "00000000-0000-0000-0000-000000000000",
                user_id: user.user_id,
                event_type: "USER_LOGIN",
                title: "Security Alert - OmniNotify",
                body: alertBody,
                channel: storedChannel,
                priority: "HIGH",
                status: "DELIVERED",
                metadata: {
                    login_method: "password",
                    token_issued: true,
                    ip_address: ip,
                    device: device,
                    ...(targetChatId ? { telegram_chat_id: targetChatId } : {})
                }
            };

            try {
                await notificationModel.create(notification);
            } catch (dbErr) {
                console.warn("Could not persist login alert notification to DB:", dbErr.message);
            }

            if (["IN_APP", "PUSH", "ALL"].includes(channel)) {
                emitNotification(global.appIo, user.user_id, notification);
            }

            return notification;
        })();

        const [_, notification] = await Promise.all([telegramPromise, dbOperations]);
        return notification;
    } catch (error) {
        console.error("Login alert delivery failed:", error.message);
        return null;
    }
};

const register = async (body) => {
    const full_name = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone_number = String(body.phone_number || "").trim();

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

    try {
        await sendVerificationEmail(email, verification_token, full_name);
    } catch (mailErr) {
        console.warn(`[Verification Email] Could not dispatch email to ${email}:`, mailErr.message);
        const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
        console.log(`\n========================================\n🔗 [DEV VERIFY LINK] ${frontendUrl}/verify-email?token=${encodeURIComponent(verification_token)}\n========================================\n`);
    }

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

    try {
        await sendVerificationEmail(email, verification_token, user.full_name);
    } catch (mailErr) {
        console.warn(`[Verification Email] Could not dispatch email to ${email}:`, mailErr.message);
        const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
        console.log(`\n========================================\n🔗 [DEV RESENT VERIFY LINK] ${frontendUrl}/verify-email?token=${encodeURIComponent(verification_token)}\n========================================\n`);
    }
};

const login = async (email, password_hash, requestMeta = {}) => {
    if (!email || !password_hash) {
        throw new Error("Invalid email or password");
    }

    const user = await authModel.findUserAccountByEmail(email);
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

    const decodedToken = jwt.decode(token);

    // ⚡ Instant dispatch: Fire Telegram alert immediately while DB operations run in parallel
    createLoginAlert(user, token, requestMeta).catch((err) => {
        console.warn("Background login alert error:", err.message);
    });

    await Promise.all([
        authModel.updateToken(user.user_id, token),
        sessionModel.create({
            sessionId: uuidv4(),
            userId: user.user_id,
            token,
            ipAddress: requestMeta.ip,
            userAgent: requestMeta.userAgent,
            expiresAt: new Date(decodedToken.exp * 1000),
        })
    ]);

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
            created_at: user.created_at
                ? new Date(user.created_at).toISOString()
                : null,
            updated_at: user.updated_at
                ? new Date(user.updated_at).toISOString()
                : null,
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
    if (!(await sessionModel.removeByToken(token))) {
        throw new Error("Invalid token");
    }
};

const sentOtp = async (email) => {
    const checkEmail = await authModel.findUserByEmail(email);
    if (!checkEmail) {
        throw new Error("Email not found");
    }

    const digits = "0123456789";
    const uppercase = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lowercase = "abcdefghijkmnopqrstuvwxyz";
    const allCharacters = digits + uppercase + lowercase;
    const randomCharacter = (characters) => characters[crypto.randomInt(characters.length)];
    const otpCharacters = [
        randomCharacter(digits),
        randomCharacter(uppercase),
        randomCharacter(lowercase),
    ];

    while (otpCharacters.length < 6) {
        otpCharacters.push(randomCharacter(allCharacters));
    }

    for (let index = otpCharacters.length - 1; index > 0; index -= 1) {
        const swapIndex = crypto.randomInt(index + 1);
        [otpCharacters[index], otpCharacters[swapIndex]] = [otpCharacters[swapIndex], otpCharacters[index]];
    }

    const otp = otpCharacters.join("");
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    await authModel.updateOtp(checkEmail.user_id, otp, otpExpires);

    try {
        await sendOtpEmail(email, otp);
    } catch (mailError) {
        console.warn(`[OTP Notification] Could not dispatch email to ${email}:`, mailError.message);
        console.log(`\n========================================\n🔑 [DEV RESET OTP] For ${email}: ${otp}\n========================================\n`);
        if (!process.env.EMAIL || !process.env.EMAIL_PASSWORD) {
            // Allow dev flow to succeed with terminal-logged OTP code
            return { dev_mode: true };
        }
        throw new Error(`Failed to send OTP email: ${mailError.message}`);
    }
}

const verifyOtp = async (email, otp) => {
    const user = await authModel.findPasswordResetOtp(email);
    if (!user) throw new Error("Email not found");

    if (!user.password_reset_otp || !user.password_reset_expires
        || new Date(user.password_reset_expires) <= new Date()) {
        throw new Error("OTP has expired or is invalid");
    }

    if (user.password_reset_otp !== otp) throw new Error("Invalid OTP");

    return { verified: true };
};

const resetPassword = async (email, otp, newPassword) => {
    const user = await authModel.findPasswordResetOtp(email);
    if (!user) throw new Error("Email not found");

    if (!user.password_reset_otp || !user.password_reset_expires
        || new Date(user.password_reset_expires) <= new Date()) {
        throw new Error("OTP has expired or is invalid");
    }

    if (user.password_reset_otp !== otp) throw new Error("Invalid OTP");

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await authModel.updatePasswordHash(user.user_id, passwordHash);
    await authModel.clearPasswordResetOtp(user.user_id);
};

module.exports = {
    register,
    verifyEmail,
    resentVerification,
    login,
    getAll,
    getMe,
    logout,
    sentOtp,
    verifyOtp,
    resetPassword
};
