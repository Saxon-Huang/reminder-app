# 安装和配置指南

## 步骤1: 安装依赖

由于Electron文件较大，下载可能需要较长时间。建议使用淘宝镜像：

```bash
# 方式1：使用淘宝镜像（推荐）
npm install --registry=https://registry.npmmirror.com

# 方式2：如果Electron下载失败，可以先安装其他依赖
npm install express mysql2 node-cron dotenv cors nodemon
```

## 步骤2: 初始化数据库

### 方法1: 使用批处理脚本（Windows）
双击运行 `setup-database.bat`

### 方法2: 手动执行
```bash
# 登录MySQL
mysql -u root -p

# 输入密码: 123456
# 然后执行以下命令：
source server/init-db.sql;

# 或者使用：
use reminder_app;
show tables;
```

### 方法3: MySQL Workbench
1. 打开MySQL Workbench
2. 连接到本地MySQL服务器
3. File -> Open SQL Script -> 选择 `server/init-db.sql`
4. 点击闪电图标执行

## 步骤3: 验证数据库

```sql
use reminder_app;
show tables;
select * from reminders;
```

应该看到 `reminders` 表和3条示例数据。

## 步骤4: 启动服务

```bash
npm start
```

## 步骤5: 访问应用

浏览器打开: http://localhost:3000

## 常见问题

### Q: npm install 一直卡在下载Electron？
A: Electron是一个大文件（~100MB），下载时间较长。可以：
1. 耐心等待
2. 使用淘宝镜像：`npm config set registry https://registry.npmmirror.com`
3. 或暂时跳过Electron安装，先测试Web界面和API功能

### Q: 数据库连接失败？
A: 检查：
1. MySQL服务是否运行：`net start mysql` 或在服务管理器中查看
2. `.env` 文件中的数据库配置是否正确
3. 密码是否为 `123456`

### Q: 如何测试弹窗功能？
A: Electron安装完成后，调度器会在提醒触发时自动启动弹窗。你也可以手动测试：
```bash
node popup/main.js
```

## 不使用Electron的替代方案

如果Electron安装困难，系统可以不使用Electron弹窗，改用：
1. 浏览器通知API
2. 系统托盘通知
3. 或在Web界面显示提醒

需要时可以修改 `server/scheduler.js` 中的 `showReminder` 函数。
