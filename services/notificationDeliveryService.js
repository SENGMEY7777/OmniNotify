const https = require("https");
const authModel = require("../models/user/authModel");
const { sendNotificationEmail } = require("../utils/mailService");
const { sendPlasgateSms } = require("./plasgateSmsService");

// High-performance persistent keep-alive agent to eliminate TLS/TCP handshake overhead
const telegramHttpsAgent = new https.Agent({
    keepAlive: true,
    keepAliveMsecs: 120000,
    maxSockets: 50,
    maxFreeSockets: 20,
    timeout: 10000,
});

// Pre-warm TCP/TLS connection to Telegram server
if (process.env.TELEGRAM_BOT_TOKEN) {
    try {
        const warmupReq = https.request({
            hostname: "api.telegram.org",
            port: 443,
            path: `/bot${process.env.TELEGRAM_BOT_TOKEN}/getMe`,
            method: "GET",
            agent: telegramHttpsAgent,
            timeout: 5000,
        });
        warmupReq.on("error", () => {});
        warmupReq.end();
    } catch (_) {}
}

const sendTelegram = (chatId, text, parseMode) => {
    return new Promise((resolve, reject) => {
        if (!process.env.TELEGRAM_BOT_TOKEN) {
            return reject(new Error("TELEGRAM_BOT_TOKEN is not configured"));
        }
        if (!chatId) {
            return reject(new Error("Telegram chat_id is required"));
        }

        const payload = JSON.stringify({
            chat_id: chatId,
            text,
            ...(parseMode ? { parse_mode: parseMode } : {}),
        });

        const req = https.request(
            {
                hostname: "api.telegram.org",
                port: 443,
                path: `/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
                method: "POST",
                agent: telegramHttpsAgent,
                headers: {
                    "Content-Type": "application/json",
                    "Content-Length": Buffer.byteLength(payload),
                    "Connection": "keep-alive",
                },
            },
            (res) => {
                let body = "";
                res.on("data", (chunk) => { body += chunk; });
                res.on("end", () => {
                    try {
                        const parsed = JSON.parse(body);
                        if (res.statusCode >= 200 && res.statusCode < 300 && parsed.ok) {
                            resolve(parsed);
                        } else {
                            reject(new Error(parsed.description || `Telegram error ${res.statusCode}`));
                        }
                    } catch (e) {
                        resolve({ ok: true, raw: body });
                    }
                });
            }
        );

        req.on("error", (err) => {
            reject(err);
        });

        req.setTimeout(6000, () => {
            req.destroy(new Error("Telegram request timed out"));
        });

        req.write(payload);
        req.end();
    });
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
            const telegramText = `${notification.title}\n\n${notification.body}`;
            await sendTelegram(
                chatId,
                telegramText,
                /<\/?(?:b|strong|code)>/i.test(telegramText) ? "HTML" : undefined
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
