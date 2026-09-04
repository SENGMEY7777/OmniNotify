const authModel = require("../models/user/authModel");
const { sendNotificationEmail } = require("../utils/mailService");
const { sendPlasgateSms } = require("./plasgateSmsService");

const sendTelegram = async (chatId, text) => {
    if (!process.env.TELEGRAM_BOT_TOKEN) {
        throw new Error("TELEGRAM_BOT_TOKEN is not configured");
    }
    if (!chatId) {
        throw new Error("Telegram chat_id is required");
    }

    const response = await fetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text })
        }
    );

    const result = await response.json();
    if (!response.ok || !result.ok) {
        throw new Error(result.description || "Telegram message failed");
    }
    return result;
};

const deliverNotification = async (notification) => {
    const channel = String(notification.channel || "IN_APP").toUpperCase();
    const user = ["EMAIL", "SMS", "TELEGRAM", "ALL"].includes(channel)
        ? await authModel.findUserById(notification.user_id)
        : null;

    if (channel === "IN_APP" || channel === "PUSH" || channel === "ALL") {
        // In-app delivery is emitted by the notification controller.
    }

    if (channel === "EMAIL" || channel === "ALL") {
        if (!user?.email) throw new Error("User email not found");
        await sendNotificationEmail(
            user.email,
            notification.title,
            notification.body,
            notification.metadata
        );
    }

    if (channel === "TELEGRAM" || channel === "ALL") {
        let metadata = notification.metadata;
        if (typeof metadata === "string") {
            try { metadata = JSON.parse(metadata); } catch(e) {}
        }
        const chatId = metadata?.telegram_chat_id || user?.telegram_chat_id || process.env.TELEGRAM_LOGIN_CHAT_ID;
        if (chatId) {
            await sendTelegram(
                chatId,
                `${notification.title}\n\n${notification.body}`
            );
        } else {
            console.warn("Telegram notification skipped: no chat_id found.");
        }
    }

    if (channel === "SMS" || channel === "ALL") {
        if (!user?.phone_number) throw new Error("User phone number not found");
        if ((process.env.SMS_MODE || "mock").toLowerCase() === "mock") {
            console.log("[MOCK SMS]", {
                to: user.phone_number,
                body: `${notification.title}: ${notification.body}`
            });
            return;
        }
        await sendPlasgateSms(
            user.phone_number,
            `${notification.title}: ${notification.body}`
        );
    }

};

module.exports = { deliverNotification, sendTelegram };
