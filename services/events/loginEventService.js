const { v4: uuidv4 } = require("uuid");
const authModel = require("../../models/user/authModel");
const templateModel = require("../../models/admin/templateModel");
const notificationModel = require("../../models/admin/notificationModel");
const { enqueueNotification } = require("../notificationQueueService");
const { emitNotification } = require("../../configs/socked");

const isTrue = (value) => [true, 1, "1", "true", "yes"].includes(value);

const createLoginEvent = async (data = {}) => {
    const {
        user_id,
        status,
        login_status,
        ip_address,
        device_type,
        location,
        datetime,
        new_device,
        new_ip,
        is_new_device,
        is_new_ip,
    } = data;

    if (!user_id || !ip_address || !device_type || !location || !datetime) {
        throw new Error("user_id, ip_address, device_type, location and datetime are required");
    }

    const normalizedStatus = String(status || login_status || "").toUpperCase();
    const success = ["SUCCESS", "SUCCEEDED", "LOGIN_SUCCESS"].includes(normalizedStatus);
    const failed = ["FAILED", "FAILURE", "LOGIN_FAILED"].includes(normalizedStatus);

    if (!success && !failed) {
        throw new Error("status must be SUCCESS or FAILED");
    }

    const user = await authModel.findUserById(user_id);
    if (!user) throw new Error(`User '${user_id}' not found`);

    const isNewDevice = isTrue(new_device) || isTrue(new_ip)
        || isTrue(is_new_device) || isTrue(is_new_ip);
    let eventType;
    let title;
    let priority;
    let channels;

    if (failed) {
        eventType = "LOGIN_FAILED_ALERT";
        title = "Login failed alert";
        priority = "HIGH";
        channels = ["IN_APP", "EMAIL"];
    } else if (isNewDevice) {
        eventType = "LOGIN_NEW_DEVICE_ALERT";
        title = "New device login alert";
        priority = "HIGH";
        channels = ["IN_APP", "EMAIL", "SMS"];
    } else {
        eventType = "LOGIN_SUCCESS_ALERT";
        title = "Login successful";
        priority = "NORMAL";
        channels = ["IN_APP"];
    }

    const template = await templateModel.findByEventType(eventType)
        || await templateModel.findByEventType("SYSTEM_ALERT")
        || (await templateModel.getAll())[0];
    if (!template) {
        throw new Error(`Template '${eventType}' not found`);
    }

    const body = [
        success ? "A login to your account was successful." : "A login attempt to your account failed.",
        `Device: ${device_type}`,
        `IP address: ${ip_address}`,
        `Location: ${location}`,
        `Date and time: ${datetime}`,
        ...(isNewDevice ? ["This login was from a new device or IP address."] : []),
        ...(failed ? ["If this was not you, please change your password immediately."] : []),
    ].join("\n");

    const notifications = [];

    for (const channel of channels) {
        const notification = {
            notification_id: uuidv4(),
            template_id: template.template_id,
            user_id,
            event_type: eventType,
            title,
            body,
            channel,
            priority,
            status: "PENDING",
            metadata: {
                ip_address,
                device_type,
                location,
                datetime,
                login_status: normalizedStatus,
                new_device: isNewDevice,
                ...(channel === "TELEGRAM" && user.telegram_chat_id
                    ? { telegram_chat_id: user.telegram_chat_id }
                    : {}),
            },
        };

        await notificationModel.create(notification);

        if (channel === "IN_APP") {
            emitNotification(global.appIo, user_id, notification);
        }

        await enqueueNotification(notification);
        await notificationModel.updateStatus(notification.notification_id, "QUEUED");
        notifications.push({
            notification_id: notification.notification_id,
            channel,
            event_type: eventType,
            priority,
            status: "QUEUED",
        });
    }

    return {
        event_type: eventType,
        login_status: normalizedStatus,
        notifications,
    };
};

module.exports = { createLoginEvent };
