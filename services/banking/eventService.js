const eventModel = require("../../models/banking/eventModel");
const { v4: uuidv4 } = require("uuid");
const { enqueueNotification } = require("../notificationQueueService");
const notificationModel = require("../../models/admin/notificationModel");
const templateModel = require("../../models/admin/templateModel");

const processTransactionEvent = async (data) => {
    const {
        user_id,
        template_id,
        amount,
        currency = data.cuurrency || "USD",
        account_number,
        remaining_balance,
        ref_id,
        event_type = "TRANSACTION_DEPOSIT",
        channel = "PUSH",
        priority = "NORMAL",
        title,
        body,
        metadata = {},
    } = data;

    if (!user_id || !template_id || amount === undefined || amount === null) {
        throw new Error("user_id, template_id and amount are required");
    }

    const template = await templateModel.findTemplateById(template_id);
    if (!template) {
        throw new Error(`Template with id '${template_id}' not found`);
    }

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
    const amountSign = numericAmount < 0 ? "-" : "";
    const amountIcon = numericAmount < 0 ? "🔴" : "🟢";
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
    const transactionTitle = title || "🔔 Transaction Alert";
    const transactionBody = body || [
        `💵 Amount: ${amountIcon} ${amountSign}${Math.abs(numericAmount).toFixed(2)} ${normalizedCurrency}`,
        `💳 Account: ${maskedAccount}`,
        ...(numericBalance !== undefined
            ? [`💰 Remaining Balance: ${numericBalance.toFixed(2)} ${normalizedCurrency}`]
            : []),
        `🧾 Ref ID: ${referenceId}`,
        `⏰ Time: ${transactionTime}`,
        "",
        "If you did not authorize this transaction, please lock your card or contact support immediately.",
    ].join("\n");

    const notification = {
        notification_id: uuidv4(),
        template_id,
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
        },
    };

    await eventModel.createEventNotification(notification);
    await enqueueNotification(notification);
    await notificationModel.updateStatus(notification.notification_id, "QUEUED");

    return { ...notification, status: "QUEUED" };
};

// const getOptTemplate = async () => {

// }

module.exports = {
    processTransactionEvent,
    // getOptTemplate
}
