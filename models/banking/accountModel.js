const pool = require('../../configs/db');

const findAccountOwner = async (accountNumber) => {
  const [rows] = await pool.query(
    `SELECT a.user_id, a.account_type, a.currency, u.telegram_chat_id
       FROM accounts a
       INNER JOIN users u ON u.user_id = a.user_id
      WHERE a.account_number = ? AND a.status = 'ACTIVE'
      LIMIT 1`,
    [String(accountNumber).trim()]
  );
  return rows[0] || null;
};

module.exports = { findAccountOwner };
