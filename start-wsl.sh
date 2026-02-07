#!/bin/bash

# WSL环境启动脚本
PROJECT_DIR="/mnt/d/CursorProjs/reminder-app"
cd "$PROJECT_DIR" || exit

echo "启动提醒事项工具服务..."
echo "访问地址: http://localhost:3000"
echo "按 Ctrl+C 停止服务"
echo ""

npm start
