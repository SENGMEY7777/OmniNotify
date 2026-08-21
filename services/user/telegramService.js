const crypto = require("crypto");
const authModel = require("../../models/user/authModel");

const createLink = async (userId) => {
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await authModel.saveTelegramLinkToken(userId, token, expiresAt);

    const username = process.env.TELEGRAM_BOT_USERNAME;
    if (!username) throw new Error("TELEGRAM_BOT_USERNAME is not configured");

    return {
        expires_at: expiresAt,
        link: `https://t.me/${username}?start=link_${token}`
    };
};

module.exports = { createLink };
