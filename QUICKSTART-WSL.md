# WSL快速开始指南

## 前提条件

1. ✅ WSL已安装（Ubuntu推荐）
2. ✅ Windows端MySQL服务运行中
3. ✅ MySQL密码：`123456`

## 快速部署（3步）

### 1. 在Cursor中打开WSL终端

按 `Ctrl + Shift + ` ` 打开终端，然后：
- 点击终端右上角下拉菜单
- 选择 "WSL" 或 "Ubuntu"
- 或直接输入 `wsl`

### 2. 安装Node.js（如果未安装）

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### 3. 部署项目

```bash
# 进入项目目录
cd /mnt/d/CursorProjs/reminder-app

# 初始化数据库（使用Windows的MySQL）
mysql -h localhost -u root -p123456 < server/init-db.sql

# 配置npm镜像（加速）
npm config set registry https://registry.npmmirror.com

# 安装依赖
npm install

# 启动服务
npm start
```

### 4. 访问应用

在Windows浏览器中打开：**http://localhost:3000**

## 项目结构

```
reminder-app/
├── server/              # 后端服务
│   ├── index.js        # Express服务入口
│   ├── db.js           # MySQL数据库操作
│   ├── scheduler.js    # 任务调度器（支持WSL）
│   └── routes/         # API路由
├── public/              # Web前端
│   ├── index.html      # 主页面
│   ├── style.css       # 样式
│   └── app.js          # 前端逻辑
├── popup/               # Electron弹窗
└── .env                 # 数据库配置（已配置）
```

## 功能特性

- ✅ 单次提醒：指定日期时间
- ✅ 重复提醒：每天/每周/每月/每年/间隔
- ✅ 截止提醒：多个提前提醒点
- ✅ WSL环境支持
- ✅ 自动弹窗提醒

## 常用命令

```bash
# 启动服务
npm start

# 开发模式（自动重启）
npm run dev

# 查看数据库
mysql -h localhost -u root -p123456 -e "USE reminder_app; SELECT * FROM reminders;"
```

## 需要帮助？

- 详细设置：查看 [WSL-SETUP.md](WSL-SETUP.md)
- 使用说明：查看 [README.md](README.md)
- WSL部署：查看 [WSL-README.md](WSL-README.md)
