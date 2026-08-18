const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Load .env here as well, so this module is safe when imported directly.
dotenv.config();

const setting = (name, fallback = '') => {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value.trim();
};

const pool = mysql.createPool({
  host: setting('DB_HOST', 'localhost'),
  user: setting('DB_USER', 'root'),
  password: setting('DB_PASS', setting('DB_PASSWORD')),
  database: setting('DB_NAME', 'OmniNotify'),
});


module.exports = pool;
