// 使用Node.js初始化数据库
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDatabase() {
  let connection;
  
  try {
    console.log('正在连接MySQL服务器...');
    
    // 连接到MySQL服务器（不指定数据库）
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '123456'
    });
    
    console.log('✓ MySQL连接成功');
    
    // 读取SQL文件
    const sqlFile = path.join(__dirname, 'server', 'init-db.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // 分割SQL语句（按分号分割，但保留多行语句）
    const statements = sql
      .split(/;\s*\n/)
      .map(s => s.trim())
      .filter(s => {
        // 过滤空语句和纯注释
        const cleaned = s.replace(/--.*$/gm, '').trim();
        return cleaned.length > 0 && !cleaned.startsWith('--');
      });
    
    console.log(`\n正在执行 ${statements.length} 条SQL语句...\n`);
    
    // 执行每条SQL语句
    for (let i = 0; i < statements.length; i++) {
      let statement = statements[i];
      
      // 移除行内注释
      statement = statement.replace(/--.*$/gm, '').trim();
      
      if (statement.length === 0) {
        continue;
      }
      
      try {
        // 特殊处理USE语句
        if (statement.toUpperCase().startsWith('USE')) {
          await connection.query(statement);
          console.log(`✓ [${i + 1}/${statements.length}] ${statement.substring(0, 30)}...`);
        } else {
          await connection.query(statement);
          console.log(`✓ [${i + 1}/${statements.length}] 执行成功`);
        }
      } catch (error) {
        // 如果数据库或表已存在，忽略错误
        if (error.code === 'ER_DB_CREATE_EXISTS' || 
            error.code === 'ER_TABLE_EXISTS_ERROR' ||
            error.code === 'ER_DBACCESS_DENIED_ERROR') {
          console.log(`⚠ [${i + 1}/${statements.length}] 已存在，跳过`);
        } else {
          console.error(`✗ [${i + 1}/${statements.length}] 执行失败:`, error.message);
          console.error(`   语句: ${statement.substring(0, 100)}...`);
        }
      }
    }
    
    // 验证数据库和表
    console.log('\n正在验证数据库...');
    await connection.query('USE reminder_app');
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`✓ 数据库 'reminder_app' 已创建`);
    console.log(`✓ 找到 ${tables.length} 个表:`, tables.map(t => Object.values(t)[0]).join(', '));
    
    // 检查示例数据
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM reminders');
    console.log(`✓ reminders表中有 ${rows[0].count} 条记录`);
    
    console.log('\n========================================');
    console.log('  数据库初始化完成！');
    console.log('========================================\n');
    
  } catch (error) {
    console.error('\n✗ 数据库初始化失败:');
    console.error('错误信息:', error.message);
    console.error('\n请检查:');
    console.error('1. MySQL服务是否运行');
    console.error('2. .env文件中的数据库配置是否正确');
    console.error('3. MySQL用户权限是否足够');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// 运行初始化
initDatabase();
