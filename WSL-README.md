# WSL部署指南

本指南说明如何在WSL（Windows Subsystem for Linux）环境中部署和运行提醒事项工具。

## 前置要求

### 1. WSL已安装并配置
确保已安装WSL 2，并安装了Ubuntu或其他Linux发行版。

### 2. 在WSL中安装Node.js
```bash
# 更新包列表
sudo apt update

# 安装Node.js (使用NodeSource仓库)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 验证安装
node --version
npm --version
```

### 3. 在WSL中安装MySQL客户端
```bash
sudo apt install mysql-client
```

### 4. 确保Windows端MySQL服务运行
WSL可以连接到Windows的MySQL服务。确保：
- Windows上的MySQL服务正在运行
- MySQL允许从localhost连接（默认配置即可）

## 快速部署

### 方法1: 使用部署脚本（推荐）

在WSL终端中执行：

```bash
# 进入项目目录
cd /mnt/d/CursorProjs/reminder-app

# 给脚本添加执行权限
chmod +x setup-wsl.sh

# 运行部署脚本
./setup-wsl.sh
```

### 方法2: 手动部署

```bash
# 1. 进入项目目录
cd /mnt/d/CursorProjs/reminder-app

# 2. 初始化数据库
mysql -u root -p123456 < server/init-db.sql

# 3. 安装依赖（使用国内镜像加速）
npm install --registry=https://registry.npmmirror.com

# 4. 启动服务
npm start
```

## 启动服务

### 使用启动脚本
```bash
chmod +x start-wsl.sh
./start-wsl.sh
```

### 或直接使用npm
```bash
npm start
```

## 访问应用

在Windows浏览器中打开：`http://localhost:3000`

## WSL环境特殊说明

### 1. Electron弹窗处理

在WSL环境中，Electron弹窗需要特殊处理：
- 系统会自动检测WSL环境
- 弹窗会通过Windows端的Electron显示
- 确保Windows端已安装Node.js和Electron

### 2. 文件路径

WSL中的Windows路径映射：
- Windows: `D:\CursorProjs\reminder-app`
- WSL: `/mnt/d/CursorProjs/reminder-app`

### 3. MySQL连接

WSL连接到Windows的MySQL：
- 主机: `localhost` 或 `127.0.0.1`
- 端口: `3306`
- 用户: `root`
- 密码: `123456`

如果连接失败，尝试：
```bash
# 检查MySQL服务是否运行（在Windows PowerShell中）
Get-Service MySQL*

# 或在WSL中测试连接
mysql -h localhost -u root -p123456 -e "SELECT 1"
```

## 常见问题

### Q: npm install 很慢？
A: 使用国内镜像：
```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### Q: 数据库连接失败？
A: 
1. 检查Windows端MySQL服务是否运行
2. 确认`.env`文件中的配置正确
3. 尝试使用`127.0.0.1`而不是`localhost`

### Q: Electron弹窗不显示？
A: 
1. 确保Windows端已安装Node.js
2. 确保Windows端已安装Electron: `npm install -g electron`
3. 检查WSL环境变量是否正确

### Q: 如何在Cursor中打开WSL终端？
A: 
1. 在Cursor中按 `Ctrl + Shift + `` (反引号) 打开终端
2. 点击终端右上角的下拉菜单
3. 选择 "WSL" 或 "Ubuntu"

或者使用命令：
```bash
wsl
```

## 开发模式

使用nodemon自动重启：

```bash
npm run dev
```

## 停止服务

在运行服务的终端中按 `Ctrl + C`
