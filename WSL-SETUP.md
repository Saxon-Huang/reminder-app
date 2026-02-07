# WSL环境完整设置指南

## 步骤1: 在WSL中安装Node.js

打开WSL终端（在Cursor中按 `Ctrl + Shift + ` ` 然后选择WSL），执行：

```bash
# 更新包列表
sudo apt update

# 安装Node.js 18.x（推荐）
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 验证安装
node --version
npm --version
```

或者使用nvm（Node Version Manager）：

```bash
# 安装nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 重新加载shell配置
source ~/.bashrc

# 安装Node.js
nvm install 18
nvm use 18

# 验证
node --version
npm --version
```

## 步骤2: 在WSL中安装MySQL客户端（可选）

如果只需要连接Windows的MySQL服务，可以安装MySQL客户端：

```bash
sudo apt install mysql-client
```

或者使用Windows的MySQL（推荐，因为MySQL服务在Windows端运行）：

```bash
# 测试连接Windows的MySQL
mysql -h localhost -u root -p123456 -e "SELECT 1"
```

## 步骤3: 初始化数据库

### 方法1: 在WSL中使用MySQL客户端

```bash
cd /mnt/d/CursorProjs/reminder-app
mysql -h localhost -u root -p123456 < server/init-db.sql
```

### 方法2: 在Windows PowerShell中执行

```powershell
cd D:\CursorProjs\reminder-app
mysql -u root -p123456 < server\init-db.sql
```

### 方法3: 使用MySQL Workbench

1. 打开MySQL Workbench
2. 连接到本地MySQL服务器
3. File -> Open SQL Script -> 选择 `server/init-db.sql`
4. 执行脚本

## 步骤4: 安装项目依赖

在WSL终端中：

```bash
cd /mnt/d/CursorProjs/reminder-app

# 配置npm使用国内镜像（加速下载）
npm config set registry https://registry.npmmirror.com

# 安装依赖
npm install
```

如果Electron下载很慢或失败，可以：

```bash
# 只安装核心依赖（不包含Electron）
npm install express mysql2 node-cron dotenv cors

# 稍后再安装Electron
npm install electron --save-dev
```

## 步骤5: 启动服务

```bash
cd /mnt/d/CursorProjs/reminder-app
npm start
```

服务启动后，在Windows浏览器中访问：`http://localhost:3000`

## 在Cursor中打开WSL终端

### 方法1: 使用快捷键
1. 按 `Ctrl + Shift + ` ` (反引号) 打开终端
2. 点击终端右上角的 `+` 旁边的下拉菜单
3. 选择 "WSL" 或 "Ubuntu"

### 方法2: 使用命令面板
1. 按 `Ctrl + Shift + P` 打开命令面板
2. 输入 "Terminal: Select Default Profile"
3. 选择 "WSL"

### 方法3: 直接在终端中输入
```bash
wsl
```

## 验证环境

在WSL终端中执行以下命令验证环境：

```bash
# 检查Node.js
node --version
npm --version

# 检查MySQL连接
mysql -h localhost -u root -p123456 -e "USE reminder_app; SHOW TABLES;"

# 检查项目文件
cd /mnt/d/CursorProjs/reminder-app
ls -la

# 检查依赖
ls node_modules/ | head -5
```

## 常见问题

### Q: WSL中找不到mysql命令？
A: 可以：
1. 安装MySQL客户端：`sudo apt install mysql-client`
2. 或使用Windows的MySQL（推荐）

### Q: 数据库连接失败？
A: 检查：
1. Windows端MySQL服务是否运行
2. `.env`文件中的配置是否正确
3. 尝试使用`127.0.0.1`而不是`localhost`

### Q: npm install很慢？
A: 使用国内镜像：
```bash
npm config set registry https://registry.npmmirror.com
```

### Q: Electron安装失败？
A: Electron文件较大，可以：
1. 耐心等待（可能需要5-10分钟）
2. 使用代理
3. 或暂时跳过，先测试Web界面功能

## 快速命令参考

```bash
# 进入项目目录
cd /mnt/d/CursorProjs/reminder-app

# 启动服务
npm start

# 开发模式（自动重启）
npm run dev

# 查看日志
tail -f logs/app.log  # 如果有日志文件
```

## 下一步

环境配置完成后，参考 [README.md](README.md) 了解如何使用应用。
