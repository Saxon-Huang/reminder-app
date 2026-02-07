@echo off
echo ========================================
echo   启动MySQL服务
echo ========================================
echo.

REM 尝试启动常见的MySQL服务名
echo 正在尝试启动MySQL服务...

net start MySQL80 2>nul
if %errorlevel% == 0 (
    echo ✓ MySQL80 服务启动成功！
    goto :end
)

net start MySQL57 2>nul
if %errorlevel% == 0 (
    echo ✓ MySQL57 服务启动成功！
    goto :end
)

net start MySQL56 2>nul
if %errorlevel% == 0 (
    echo ✓ MySQL56 服务启动成功！
    goto :end
)

net start MySQL 2>nul
if %errorlevel% == 0 (
    echo ✓ MySQL 服务启动成功！
    goto :end
)

echo.
echo ✗ 未找到MySQL服务，请手动启动：
echo.
echo 方法1: 打开服务管理器
echo   1. 按 Win+R，输入 services.msc
echo   2. 找到MySQL服务并启动
echo.
echo 方法2: 使用XAMPP/WAMP控制面板
echo   打开XAMPP或WAMP控制面板，点击MySQL的Start按钮
echo.
echo 方法3: 检查MySQL服务名称
echo   在PowerShell中运行：
echo   Get-Service ^| Where-Object {$_.DisplayName -like "*mysql*"}
echo.

:end
echo.
echo 按任意键退出...
pause >nul
