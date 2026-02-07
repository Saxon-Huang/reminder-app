const mysql = require('mysql2/promise');
require('dotenv').config();

// 创建数据库连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 测试数据库连接
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✓ MySQL 数据库连接成功');
    connection.release();
    return true;
  } catch (error) {
    console.error('✗ MySQL 数据库连接失败:', error.message);
    return false;
  }
}

// 获取所有提醒
async function getAllReminders() {
  const [rows] = await pool.query(
    'SELECT * FROM reminders ORDER BY created_at DESC'
  );
  return rows;
}

// 获取启用的提醒
async function getEnabledReminders() {
  const [rows] = await pool.query(
    'SELECT * FROM reminders WHERE enabled = TRUE AND completed = FALSE'
  );
  return rows;
}

// 根据ID获取提醒
async function getReminderById(id) {
  const [rows] = await pool.query(
    'SELECT * FROM reminders WHERE id = ?',
    [id]
  );
  return rows[0];
}

// 创建新提醒
async function createReminder(reminder) {
  const { title, description, type, config } = reminder;
  const [result] = await pool.query(
    'INSERT INTO reminders (title, description, type, config) VALUES (?, ?, ?, ?)',
    [title, description, type, JSON.stringify(config)]
  );
  return result.insertId;
}

// 更新提醒
async function updateReminder(id, reminder) {
  const { title, description, type, config, enabled, completed } = reminder;
  const [result] = await pool.query(
    'UPDATE reminders SET title = ?, description = ?, type = ?, config = ?, enabled = ?, completed = ? WHERE id = ?',
    [title, description, type, JSON.stringify(config), enabled, completed, id]
  );
  return result.affectedRows > 0;
}

// 标记提醒为完成
async function markAsCompleted(id) {
  const [result] = await pool.query(
    'UPDATE reminders SET completed = TRUE WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

// 删除提醒
async function deleteReminder(id) {
  const [result] = await pool.query(
    'DELETE FROM reminders WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

module.exports = {
  pool,
  testConnection,
  getAllReminders,
  getEnabledReminders,
  getReminderById,
  createReminder,
  updateReminder,
  markAsCompleted,
  deleteReminder
};
