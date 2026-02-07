# 提醒事项管理工具

一个基于 Node.js + MySQL + Electron 的本地提醒事项管理工具，支持单次提醒、重复提醒和截止提醒。

## 功能特性

- ✅ **单次提醒**: 指定日期时间提醒一次
- 🔄 **重复提醒**: 支持多种重复模式
  - 每天（全部/仅工作日/仅周末）
  - 每周（可选周几）
  - 每月（按日期）
  - 每年
  - 间隔（每隔N天/周/月）
- ⏱️ **截止提醒**: 支持多个提前提醒点
- 🔔 **弹窗提醒**: Electron独立窗口提醒
- 💾 **MySQL存储**: 可靠的数据持久化

## 技术栈

- **后端**: Node.js + Express
- **数据库**: MySQL
- **任务调度**: node-cron
- **前端**: 原生 HTML/CSS/JavaScript
- **弹窗**: Electron

## 快速开始

### 1. 环境要求

- Node.js 16+
- MySQL 5.7+

### 2. 配置数据库

编辑 `.env` 文件（已配置为本地MySQL）：

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=123456
DB_NAME=reminder_app
PORT=3000
```

### 3. 初始化数据库

在命令行中执行：

```bash
mysql -u root -p123456 < server/init-db.sql
```

或者登录MySQL执行：

```bash
mysql -u root -p
# 输入密码: 123456
mysql> source server/init-db.sql;
```

### 4. 安装依赖

```bash
npm install
```

### 5. 启动服务

```bash
npm start
```

### 6. 访问应用

打开浏览器访问: `http://localhost:3000`

## 使用说明

### 创建提醒

1. 点击"+ 新增提醒"按钮
2. 填写标题和描述
3. 选择提醒类型（单次/重复/截止）
4. 根据类型配置相应参数
5. 点击"保存"

### 提醒类型说明

#### 单次提醒
选择一个日期和时间，到时间后弹出提醒并自动标记为完成。

**示例**:
- 2026年2月10日 14:00 开会

#### 重复提醒
根据规则周期性触发提醒。

**示例**:
- 每天早上9点晨会
- 每周一、三、五 19:00 健身
- 每月1号 10:00 还信用卡
- 每年3月15日生日提醒
- 每隔3天 10:00 浇花

#### 截止提醒
设置截止时间，可配置多个提前提醒点。

**示例**:
- 截止: 2026-02-20 23:59
- 提醒: 提前1天、提前2小时

## 项目结构

```
reminder-app/
├── package.json              # 项目配置
├── .env                      # 环境变量（MySQL密码等）
├── .env.example             # 环境变量模板
├── README.md                # 说明文档
├── server/                  # 后端服务
│   ├── index.js            # Express服务入口
│   ├── db.js               # MySQL数据库操作
│   ├── init-db.sql         # 数据库初始化脚本
│   ├── scheduler.js        # 任务调度器
│   └── routes/
│       └── reminders.js    # 提醒事项API路由
├── public/                  # 前端资源
│   ├── index.html          # 主页面
│   ├── style.css           # 样式表
│   └── app.js              # 前端逻辑
└── popup/                   # Electron弹窗
    ├── main.js             # Electron主进程
    ├── preload.js          # 预加载脚本
    └── reminder.html       # 弹窗页面
```

## API接口

### 提醒事项API

- `GET /api/reminders` - 获取所有提醒
- `GET /api/reminders/:id` - 获取单个提醒
- `POST /api/reminders` - 创建提醒
- `PUT /api/reminders/:id` - 更新提醒
- `PATCH /api/reminders/:id/complete` - 标记完成
- `DELETE /api/reminders/:id` - 删除提醒

## 常见问题

### Q: 数据库连接失败？
A: 检查 `.env` 文件中的数据库配置是否正确，确保MySQL服务已启动。

### Q: 弹窗不显示？
A: 检查 Electron 是否正确安装：`npm list electron`

### Q: 提醒没有触发？
A: 检查服务器日志，确认任务调度器已加载提醒。

## 开发模式

使用 nodemon 自动重启服务：

```bash
npm run dev
```

## 许可证

MIT License
