@echo off
echo 正在初始化数据库...
mysql -u root -p123456 < server\init-db.sql
if %errorlevel% == 0 (
    echo 数据库初始化成功！
) else (
    echo 数据库初始化失败，请检查MySQL是否运行。
)
pause
