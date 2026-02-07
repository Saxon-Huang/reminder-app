const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./db');
const scheduler = require('./scheduler');
const remindersRouter = require('./routes/reminders');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname, '../public')));

// API 路由
app.use('/api/reminders', remindersRouter);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 启动服务器
async function startServer() {
  try {
    // 测试数据库连接
    const connected = await db.testConnection();
    if (!connected) {
      console.error('无法连接到数据库，请检查配置');
      process.exit(1);
    }
    
    // 启动HTTP服务器
    app.listen(PORT, () => {
      console.log(`\n========================================`);
      console.log(`  提醒事项工具服务已启动`);
      console.log(`========================================`);
      console.log(`  访问地址: http://localhost:${PORT}`);
      console.log(`  API地址:  http://localhost:${PORT}/api`);
      console.log(`========================================\n`);
    });
    
    // 加载所有提醒调度
    await scheduler.loadAllSchedules();
    
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
}

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n正在关闭服务器...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n正在关闭服务器...');
  process.exit(0);
});

startServer();
