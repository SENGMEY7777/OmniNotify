const express = require('express');
require('dotenv').config();
const http = require('http');
const setupSocked = require('./configs/socked');
const { bootTelegramBot } = require('./configs/telegram');
const compression = require('compression');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');

const app = express();

const port = process.env.PORT || 3000;

// CORS must run before rate-limit responses so the frontend can read 429 errors.
app.use(cors({
  exposedHeaders: ['Retry-After', 'RateLimit'],
}));

const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
});

app.use('/api', apiRateLimiter);
app.post([
  '/api/auth/admin/login',
  '/api/auth/user/login',
  '/api/auth/users/login',
], loginRateLimiter);

app.use(compression({
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }

    return compression.filter(req, res);
  },
}));

app.use(express.json({ limit: '1mb' }));
const httpServer = http.createServer(app);


const authRoutes = require('./routes/admin/authRoute');
const templateRoutes = require('./routes/admin/templateRoute');
const notificationRoutes = require('./routes/admin/notificationRoute');
const userRoutes = require('./routes/user/authRoutes');
const userNotificationRoutes = require('./routes/user/notificationRoutes');
const telegramRoutes = require('./routes/user/telegramRoutes');
const profileRoutes = require('./routes/user/profielRoute');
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
app.use('/api/banking', bankingEventRoutes);
app.use('/api/events', loginEventRoutes);
app.use('/api/banking/audit', bankingEventRoutes);
app.use('/api/admin/audit', auditLogRoutes);
app.use('/api/auth/admin/profile', adminProfileRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Endpoint not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.statusCode || error.status || 500;
  res.status(status).json({
    success: false,
    message: status >= 500 ? "Internal server error" : error.message,
  });
});


const io = setupSocked(httpServer);

app.set('io', io);
global.appIo = io;

const startServer = async () => {
  const pool = require('./configs/db');
  try {
    await pool.query("ALTER TABLE notifications MODIFY COLUMN status VARCHAR(32) NOT NULL DEFAULT 'PENDING'");
  } catch (_) {
    try {
      await pool.query("ALTER TABLE notifications MODIFY COLUMN status ENUM('PENDING', 'QUEUED', 'DELIVERED', 'FAILED', 'READ', 'CANCELLED') NOT NULL DEFAULT 'PENDING'");
    } catch (_) {}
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
