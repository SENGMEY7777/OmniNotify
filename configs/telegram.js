const TELEGRAM_API_TIMEOUT_MS = 30000;
const authModel = require("../models/user/authModel");

const telegramRequest = async (token, method, payload = {}) => {
    const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(TELEGRAM_API_TIMEOUT_MS)
    });

    const result = await response.json();
    if (!response.ok || !result.ok) {
        throw new Error(result.description || `Telegram ${method} failed`);
    }
    return result.result;
};

const bootTelegramBot = async () => {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
        console.warn("Telegram bot disabled: TELEGRAM_BOT_TOKEN is not configured");
        return null;
    }

    const bot = {
        token,
        offset: 0,
        stopped: false,
        polling: false
    };

    const identity = await telegramRequest(token, "getMe");
    await telegramRequest(token, "deleteWebhook", { drop_pending_updates: false });
    console.log(`Telegram bot connected: @${identity.username}`);

    const poll = async () => {
        if (bot.stopped || bot.polling) return;
        bot.polling = true;

        try {
            const updates = await telegramRequest(token, "getUpdates", {
                offset: bot.offset,
                timeout: 25,
                allowed_updates: ["message"]
            });

            for (const update of updates) {
                bot.offset = update.update_id + 1;
                const message = update.message;
                if (!message?.chat?.id || !message.text) continue;

                if (message.text.trim().toLowerCase() === "/start") {
                    await telegramRequest(token, "sendMessage", {
                        chat_id: message.chat.id,
                        text: `Your Telegram chat ID is ${message.chat.id}. Use this value as metadata.telegram_chat_id.`
                    });
                } else if (message.text.trim().toLowerCase().startsWith("/start link_")) {
                    const linkToken = message.text.trim().slice("/start link_".length);
                    const userId = await authModel.linkTelegramChat(linkToken, message.chat.id);
                    await telegramRequest(token, "sendMessage", {
                        chat_id: message.chat.id,
                        text: userId
                            ? "Telegram account linked successfully."
                            : "This Telegram link is invalid or expired."
                    });
                }
            }
        } catch (error) {
            if (!bot.stopped) {
                if (error.message.startsWith("Conflict:")) {
                    bot.stopped = true;
                    // console.error("Telegram polling stopped: another bot instance is already running");
                } else {
                    console.error(`Telegram polling failed: ${error.message}`);
                }
            }
        } finally {
            bot.polling = false;
            if (!bot.stopped) {
                setImmediate(poll);
            }
        }
    };

    bot.stop = () => {
        bot.stopped = true;
    };

    poll();
    return bot;
};

module.exports = { bootTelegramBot };
