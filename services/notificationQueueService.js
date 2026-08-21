const { Queue } = require("bullmq");
const { createRedisConnection } = require("../configs/redis");

const NOTIFICATION_QUEUE = "notifications";
const queue = new Queue(NOTIFICATION_QUEUE, {
    connection: createRedisConnection(),
    defaultJobOptions: {
        attempts: Number(process.env.NOTIFICATION_QUEUE_ATTEMPTS || 3),
        backoff: {
            type: "exponential",
            delay: Number(process.env.NOTIFICATION_QUEUE_BACKOFF_MS || 5000),
        },
        removeOnComplete: 1000,
        removeOnFail: 5000,
    },
});

const enqueueNotification = (notification) => queue.add(
    "deliver-notification",
    notification,
    { jobId: notification.notification_id }
);

const closeNotificationQueue = () => queue.close();

module.exports = { NOTIFICATION_QUEUE, enqueueNotification, closeNotificationQueue };
