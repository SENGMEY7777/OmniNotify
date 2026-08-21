const Redis = require("ioredis");

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

const createRedisConnection = () => new Redis(redisUrl, {
    maxRetriesPerRequest: null,
});

module.exports = { redisUrl, createRedisConnection };
