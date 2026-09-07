const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();


const setting = (name, fallback = '') => {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value.trim();
};



const pool = mysql.createPool({
  host: setting('DB_HOST', 'localhost'),
  port: Number(setting('DB_PORT', '3306')),
  user: setting('DB_USER', 'root'),
  password: setting('DB_PASS', setting('DB_PASSWORD')),
  database: setting('DB_NAME', 'OmniNotify'),
});



module.exports = pool;
