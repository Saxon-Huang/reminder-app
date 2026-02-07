#!/bin/bash

# WSL环境部署脚本
echo "=========================================="
echo "  提醒事项工具 - WSL部署脚本"
echo "=========================================="

# 检查是否在WSL环境
if [ -z "$WSL_DISTRO_NAME" ]; then
    echo "警告: 未检测到WSL环境"
fi

# 项目路径
PROJECT_DIR="/mnt/d/CursorProjs/reminder-app"
cd "$PROJECT_DIR" || exit

echo ""
echo "1. 检查Node.js..."
if ! command -v node &> /dev/null; then
    echo "错误: 未找到Node.js，请先安装Node.js"
    exit 1
fi
node --version
npm --version

echo ""
echo "2. 检查MySQL..."
if ! command -v mysql &> /dev/null; then
    echo "错误: 未找到MySQL客户端，请先安装MySQL"
    exit 1
fi

echo ""
echo "3. 初始化数据库..."
mysql -u root -p123456 < server/init-db.sql
if [ $? -eq 0 ]; then
    echo "✓ 数据库初始化成功"
else
    echo "✗ 数据库初始化失败，请检查MySQL服务是否运行"
    echo "  提示: sudo service mysql start"
    exit 1
fi

echo ""
echo "4. 安装npm依赖..."
npm install --registry=https://registry.npmmirror.com

if [ $? -eq 0 ]; then
    echo "✓ 依赖安装成功"
else
    echo "✗ 依赖安装失败"
    exit 1
fi

echo ""
echo "=========================================="
echo "  部署完成！"
echo "=========================================="
echo ""
echo "启动服务: npm start"
echo "访问地址: http://localhost:3000"
echo ""
