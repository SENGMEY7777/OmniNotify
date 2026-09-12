const express = require('express');
require('dotenv').config();
const http = require('http');
const setupSocked = require('./configs/socked');
const { bootTelegramBot } = require('./configs/telegram');
const compression = require('compression');
const cors = require('cors');
const { apiRateLimiter } = require('./middlewares/rateLimiters');
const { requestContext, securityHeaders } = require('./middlewares/securityMiddleware');
const sendResponse = require('./utils/responeHelper');

const app = express();
app.disable('x-powered-by');

// Set RATE_LIMIT_TRUST_PROXY=1 only when the API is behind one trusted proxy.
app.set('trust proxy', Number(process.env.RATE_LIMIT_TRUST_PROXY || 0));

const port = process.env.PORT || 3000;

app.use(requestContext);
app.use(securityHeaders);

// CORS must run before rate-limit responses so the frontend can read 429 errors.
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Service-Token', 'X-Signature', 'X-Timestamp', 'X-Request-Id'],
  exposedHeaders: ['Retry-After', 'RateLimit'],
}));

app.use('/api', apiRateLimiter);

app.use(compression({
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }

    return compression.filter(req, res);
  },
}));

app.use(express.json({ limit: '1mb', strict: true }));
const httpServer = http.createServer(app);


const authRoutes = require('./routes/admin/authRoute');
const templateRoutes = require('./routes/admin/templateRoute');
const notificationRoutes = require('./routes/admin/notificationRoute');
const userRoutes = require('./routes/user/authRoutes');
const userNotificationRoutes = require('./routes/user/notificationRoutes');
const telegramRoutes = require('./routes/user/telegramRoutes');
const profileRoutes = require('./routes/user/profielRoute');
const deviceRoutes = require('./routes/user/deviceRoutes');
const bankingEventRoutes = require('./routes/banking/eventRoute');
const loginEventRoutes = require('./routes/events/loginEventRoute');
const auditLogRoutes = require('./routes/admin/auditLogRoute');
const adminProfileRoutes = require('./routes/admin/profileRoute');


app.use('/api/auth/admin', authRoutes);
app.use('/api/auth/admin/notification', notificationRoutes);
app.use('/api/admin/template', templateRoutes);
app.use('/api/admin/notification', notificationRoutes);
app.use('/api/auth/user', userRoutes);
app.use('/api/auth/users', userRoutes);
app.use('/api/auth/user', userNotificationRoutes);
app.use('/api/auth/users', userNotificationRoutes);
app.use('/api/auth/user/telegram', telegramRoutes);
app.use('/api/auth/users/telegram', telegramRoutes);
app.use('/api/auth/user/profile', profileRoutes);
app.use('/api/auth/users/profile', profileRoutes);
app.use('/api/auth/user', deviceRoutes);
app.use('/api/auth/users', deviceRoutes);
app.use('/api/banking', bankingEventRoutes);
app.use('/api/events', loginEventRoutes);
app.use('/api/banking/audit', bankingEventRoutes);
app.use('/api/admin/audit', auditLogRoutes);
app.use('/api/auth/admin/profile', adminProfileRoutes);

app.use((req, res) => {
  sendResponse(res, 404, false, "Endpoint not found", null, { code: 'NOT_FOUND' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.type === 'entity.parse.failed' || error.type === 'entity.too.large'
    ? 400
    : (error.statusCode || error.status || 500);
  sendResponse(
    res,
    status,
    false,
    status >= 500 ? "Internal server error" : error.message,
    null,
    { code: status >= 500 ? 'INTERNAL_ERROR' : 'INVALID_REQUEST' }
  );
});


const io = setupSocked(httpServer);

app.set('io', io);
global.appIo = io;

const startServer = async () => {
  const pool = require('./configs/db');
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS accounts (
        account_id CHAR(36) NOT NULL PRIMARY KEY,
        user_id VARCHAR(64) NOT NULL,
        account_number VARCHAR(32) NOT NULL UNIQUE,
        account_type VARCHAR(100) NOT NULL DEFAULT 'USD Savings',
        currency CHAR(3) NOT NULL DEFAULT 'USD',
        status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_accounts_user_id (user_id),
        INDEX idx_accounts_status (status)
      )
    `);
  } catch (error) {
    console.error(`Account table initialization failed: ${error.message}`);
  }

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_devices (
        device_id VARCHAR(128) NOT NULL,
        user_id VARCHAR(64) NOT NULL,
        socket_id VARCHAR(128) NULL,
        device_type VARCHAR(160) NOT NULL DEFAULT 'Unknown device',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        last_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (device_id),
        INDEX idx_user_devices_user_id (user_id),
        INDEX idx_user_devices_active (user_id, is_active),
        INDEX idx_user_devices_socket_id (socket_id)
      )
    `);
  } catch (error) {
    console.error(`User devices table initialization failed: ${error.message}`);
  }

  try {
    await pool.query("ALTER TABLE notifications MODIFY COLUMN status VARCHAR(32) NOT NULL DEFAULT 'PENDING'");
  } catch (_) {
    try {
      await pool.query("ALTER TABLE notifications MODIFY COLUMN status ENUM('PENDING', 'QUEUED', 'DELIVERED', 'FAILED', 'READ', 'CANCELLED') NOT NULL DEFAULT 'PENDING'");
    } catch (_) {}
  }

  // Keep the database priority values aligned with the API validators and
  // Developer Sandbox. Older installations may only allow NORMAL/HIGH.
  try {
    await pool.query("ALTER TABLE notifications MODIFY COLUMN priority ENUM('LOW', 'NORMAL', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'NORMAL'");
  } catch (error) {
    console.warn(`Notification priority migration failed: ${error.message}`);
  }

  let telegramBot = null;
  try {
    telegramBot = await bootTelegramBot();
  } catch (error) {
    console.warn(`Telegram bot disabled: ${error.message}`);
  }
  app.set('telegramBot', telegramBot);

  httpServer.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });

  const shutdown = () => {
    telegramBot?.stop();
    httpServer.close();
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
};

startServer().catch((error) => {
  console.error(`Server startup failed: ${error.message}`);
  process.exitCode = 1;
});
