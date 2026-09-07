require("dotenv").config();

const { Worker } = require("bullmq");
const { NOTIFICATION_QUEUE, closeNotificationQueue } = require("../services/notificationQueueService");
const { createRedisConnection } = require("../configs/redis");
const { deliverNotification } = require("../services/notificationDeliveryService");
const notificationModel = require("../models/admin/notificationModel");

const worker = new Worker(
    NOTIFICATION_QUEUE,
    async (job) => {
        await notificationModel.updateStatus(job.data.notification_id, "QUEUED");
        await deliverNotification(job.data);
        await notificationModel.updateStatus(job.data.notification_id, "DELIVERED");
        await notificationModel.createDeliveryLog({
            notificationId: job.data.notification_id,
            channel: job.data.channel,
            provider: job.data.channel === "EMAIL" ? "SMTP"
                : job.data.channel === "TELEGRAM" ? "TELEGRAM"
                    : job.data.channel === "PUSH" || job.data.channel === "IN_APP" ? "SOCKET_IO"
                        : job.data.channel,
            status: "SUCCESS",
            attemptCount: job.attemptsMade + 1,
        });
        return { notification_id: job.data.notification_id, status: "DELIVERED" };
    },
    {
        connection: createRedisConnection(),
        concurrency: Number(process.env.NOTIFICATION_QUEUE_CONCURRENCY || 5),
    }
);

worker.on("completed", (job) => {
    console.log(`Notification delivered: ${job.data.notification_id}`);
});

worker.on("failed", async (job, error) => {
    if (!job) return;

    const finalAttempt = job.attemptsMade >= (job.opts.attempts || 1);
    await notificationModel.updateStatus(
        job.data.notification_id,
        finalAttempt ? "FAILED" : "QUEUED"
    );
    await notificationModel.createDeliveryLog({
        notificationId: job.data.notification_id,
        channel: job.data.channel,
        provider: job.data.channel === "EMAIL" ? "SMTP"
            : job.data.channel === "TELEGRAM" ? "TELEGRAM"
                : job.data.channel === "PUSH" || job.data.channel === "IN_APP" ? "SOCKET_IO"
                    : job.data.channel,
        status: "FAILED",
        attemptCount: job.attemptsMade,
        errorMessage: error.message,
    });
    console.error(`Notification delivery failed (${job.data.notification_id}): ${error.message}`);
});

worker.on("error", (error) => {
    console.error(`Notification worker error: ${error.message}`);
});

const shutdown = async () => {
    await worker.close();
    await closeNotificationQueue();
    process.exit(0);
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

console.log("Notification worker started");
