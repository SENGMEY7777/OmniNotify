const eventModel = require("../../models/banking/eventModel");
const { v4: uuidv4 } = require("uuid");
const { enqueueNotification } = require("../notificationQueueService");
const notificationModel = require("../../models/admin/notificationModel");
const templateModel = require("../../models/admin/templateModel");
const authModel = require("../../models/user/authModel");
const { emitNotification } = require("../../configs/socked");
const { findAccountOwner } = require("../../models/banking/accountModel");

const escapeTelegramHtml = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const getTransactionIcon = (eventType, amount) => {
    const icons = {
        TRANSACTION_DEPOSIT: "💵",
        TRANSACTION_WITHDRAW: "💸",
        TRANSACTION_TRANSFER: "🔄",
        PAYMENT_BILL: "🧾",
        PAYMENT_FAILED: "⚠️",
    };
    return icons[String(eventType || "").toUpperCase()] || (amount >= 0 ? "💵" : "🔔");
};

const processTransactionEvent = async (data) => {
    const {
        user_id: requestedUserId,
        template_id,
        amount,
        currency = data.cuurrency || "USD",
        account_number,
        remaining_balance,
        ref_id,
        event_type = "TRANSACTION_DEPOSIT",
        channel = "TELEGRAM",
        priority = "NORMAL",
        title,
        body,
        metadata = {},
    } = data;

    if (amount === undefined || amount === null) {
        throw new Error("amount is required");
    }

    let user_id = requestedUserId;
    let accountOwner = null;
    if (account_number) {
        accountOwner = await findAccountOwner(account_number);
        if (!accountOwner) throw new Error("Active account was not found");
        if (user_id && user_id !== accountOwner.user_id) {
            throw new Error("Account does not belong to the specified user");
        }
        user_id = accountOwner.user_id;
    }
    if (!user_id) throw new Error("user_id or account_number is required");

    const template = template_id
        ? await templateModel.findTemplateById(template_id)
        : await templateModel.findByEventType(event_type);
    if (!template) {
        throw new Error(`Template for event '${event_type}' not found`);
    }
    const resolvedTemplateId = template.template_id;

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount)) {
        throw new Error("amount must be a valid number");
    }

    const normalizedCurrency = String(currency).trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
        throw new Error("currency must be a valid 3-letter code");
    }

    const numericBalance = remaining_balance === undefined
        ? undefined
        : Number(remaining_balance);
    if (numericBalance !== undefined && !Number.isFinite(numericBalance)) {
        throw new Error("remaining_balance must be a valid number");
    }

    const maskedAccount = account_number
        ? `****${String(account_number).slice(-4)}`
        : "Unknown account";
    const accountLast4 = account_number ? maskedAccount.slice(-4) : "----";
    const amountSign = numericAmount < 0 ? "-" : "+";
    const referenceId = ref_id || `TXN-${Date.now()}`;
    const now = new Date();
    const transactionDate = now.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Phnom_Penh",
    });
    const transactionClock = now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Phnom_Penh",
    }).toLowerCase();
    const transactionTime = `${transactionDate}, ${transactionClock}`;
    const transactionIcon = getTransactionIcon(event_type, numericAmount);
    const transactionTitle = title || (numericAmount >= 0
        ? `${transactionIcon} Money Received (${amountSign}${Math.abs(numericAmount).toFixed(2)} ${normalizedCurrency})`
        : `${transactionIcon} Transaction Alert`);
    const transactionBody = body || [
        `${transactionIcon} <b>${numericAmount >= 0 ? "You have received" : "Transaction amount"} ${amountSign}${Math.abs(numericAmount).toFixed(2)} ${normalizedCurrency}</b> into account <b>•••• ${accountLast4}</b> via <b>${escapeTelegramHtml(metadata.source || "Bakong KHQR")}</b>.`,
        "",
        "<b>Transaction Details:</b>",
        `💰 <b>Amount:</b> ${amountSign}${Math.abs(numericAmount).toFixed(2)} ${normalizedCurrency}`,
        `🏦 <b>To Account:</b> •••• ${accountLast4} (${escapeTelegramHtml(metadata.account_type || "USD Savings")})`,
        `📤 <b>From:</b> ${escapeTelegramHtml(metadata.from || "Transfer / KHQR Payment")}`,
        `💸 <b>Fee:</b> ${Number(metadata.fee || 0).toFixed(2)} ${normalizedCurrency}`,
        `🕒 <b>Date & Time:</b> ${transactionTime}`,
        `🧾 <b>Txn ID:</b> <code>${escapeTelegramHtml(referenceId)}</code>`,
        "",
        "Thank you for banking with <b>OmniNotify Bank</b>!",
    ].join("\n");

    const notification = {
        notification_id: uuidv4(),
        template_id: resolvedTemplateId,
        user_id,
        event_type,
        title: transactionTitle,
        body: transactionBody,
        channel: String(channel).toUpperCase(),
        priority: String(priority).toUpperCase(),
        status: "PENDING",
        metadata: {
            ...metadata,
            amount: numericAmount,
            currency: normalizedCurrency,
            ref_id: referenceId,
            transaction_time: transactionTime,
            ...(numericBalance !== undefined ? { remaining_balance: numericBalance } : {}),
            ...(account_number ? { account_number: maskedAccount } : {}),
            ...(accountOwner?.telegram_chat_id ? { telegram_chat_id: accountOwner.telegram_chat_id } : {}),
        },
    };

    await eventModel.createEventNotification(notification);
    emitNotification(global.appIo, user_id, notification);
    await enqueueNotification(notification);
    await notificationModel.updateStatus(notification.notification_id, "QUEUED");

    return { ...notification, status: "QUEUED" };
};

const getOptTemplate = async ({
    user_id,
    otp_code,
    expires_in_minutes = 5,
    channel = 'TELEGRAM',
    metadata = {}
}) => {
    if (!user_id || !otp_code || !channel) {
        throw new Error("user_id, otp_code and channel are required");
    }

    const isAllowed = await eventModel.checkUserReference(user_id, channel);
    if(!isAllowed) {
        throw new Error(`User has not enabled OTP notifications for channel: ${channel}`);
    }

    const user = await authModel.findUserById(user_id);
    if (!user) {
        throw new Error(`User '${user_id}' not found`);
    }
    const telegramChatId = metadata.telegram_chat_id || user.telegram_chat_id;
    if (channel.toUpperCase() === 'TELEGRAM' && !telegramChatId) {
        throw new Error('User has not linked a Telegram chat');
    }

    const template = await eventModel.getOptTemplate('OTP_VERIFICATION');
    if (!template) {
        throw new Error("OTP_VERIFICATION template not found");
    }
    let title = 'Your verification otp code';
    let body = `Your verification otp code is: ${otp_code}, expires in ${expires_in_minutes} minutes`;
    if (template) {
        title = template.title_template;
        if (template.body_template) {
            body = template.body_template
            .replace(/{{otp_code}}/g, otp_code)
            .replace(/{{expires_in_minutes}}/g, expires_in_minutes);
        }
    }

    title = 'Your verification OTP code';
    const securityWarning = 'Do not share this code with anyone, including bank staff.';
    if (!body.includes(securityWarning)) {
        body = `${body}\n\n${securityWarning}`;
    }
    const notification = await eventModel.createOptNotification({
        template_id: template.template_id,
        user_id,
        title,
        body,
        channel,
        otp_code,
        expires_in_minutes,
        metadata: channel.toUpperCase() === 'TELEGRAM'
            ? { telegram_chat_id: telegramChatId }
            : {}
    });

    const queuedNotification = {
        notification_id: notification.notification_id,
        template_id: template.template_id,
        user_id,
        event_type: 'OTP_VERIFICATION',
        title,
        body,
        channel: channel.toUpperCase(),
        metadata: channel.toUpperCase() === 'TELEGRAM'
            ? { telegram_chat_id: telegramChatId, otp_code, expires_in_minutes }
            : { otp_code, expires_in_minutes }
    };

    emitNotification(global.appIo, user_id, queuedNotification);
    await enqueueNotification(queuedNotification);
    await notificationModel.updateStatus(notification.notification_id, 'QUEUED');

    return {
        event_id: notification.notification_id,
        event_type: 'OTP_VERIFICATION',
        channel,
        status: 'ACCEPTED',
        title: 'Your verification OTP code',
        body: `Your verification OTP code is: ${otp_code}. It expires in ${expires_in_minutes} minutes.\n\nDo not share this code with anyone, including bank staff.`
    }
}


module.exports = {
    processTransactionEvent,
    getOptTemplate,
}
