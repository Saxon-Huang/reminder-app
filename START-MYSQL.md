# 启动MySQL服务指南

## 方法1: 使用服务管理器（推荐）

1. 按 `Win + R` 打开运行对话框
2. 输入 `services.msc` 并回车
3. 在服务列表中找到MySQL服务（可能名为）：
   - `MySQL80`
   - `MySQL`
   - `MySQL57`
   - `MySQL56`
   - 或其他包含"MySQL"的服务
4. 右键点击服务，选择"启动"

## 方法2: 使用PowerShell命令

### 查找MySQL服务名称
```powershell
Get-Service | Where-Object {$_.DisplayName -like "*mysql*"}
```

### 启动MySQL服务
```powershell
# 如果服务名是 MySQL80
Start-Service MySQL80

# 如果服务名是 MySQL
Start-Service MySQL

# 或者使用net命令
net start MySQL80
net start MySQL
```

## 方法3: 使用MySQL命令行工具

如果MySQL已安装但服务未启动，可以：

```powershell
# 进入MySQL bin目录（根据实际安装路径调整）
cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"

# 启动MySQL服务
.\mysqld.exe --install
net start MySQL80
```

## 方法4: 使用XAMPP/WAMP

### XAMPP
1. 打开XAMPP控制面板
2. 点击MySQL旁边的"Start"按钮

### WAMP
1. 打开WAMP控制面板
2. 点击MySQL服务启动

## 方法5: 使用任务管理器

1. 按 `Ctrl + Shift + Esc` 打开任务管理器
2. 切换到"服务"标签
3. 找到MySQL服务，右键选择"开始"

## 验证MySQL是否运行

### 方法1: 检查服务状态
```powershell
Get-Service | Where-Object {$_.DisplayName -like "*mysql*"}
```

### 方法2: 测试连接
```powershell
mysql -u root -p123456 -e "SELECT 1"
```

### 方法3: 检查端口
```powershell
netstat -an | Select-String "3306"
```

如果看到 `0.0.0.0:3306` 或 `127.0.0.1:3306`，说明MySQL正在监听。

## 常见MySQL服务名称

根据MySQL版本，服务名称可能不同：
- MySQL 8.0: `MySQL80`
- MySQL 5.7: `MySQL57`
- MySQL 5.6: `MySQL56`
- 自定义安装: 可能是 `MySQL` 或其他名称

## 如果找不到MySQL服务

### 检查MySQL是否安装
```powershell
# 检查常见安装路径
Test-Path "C:\Program Files\MySQL"
Test-Path "C:\Program Files (x86)\MySQL"
Test-Path "C:\xampp\mysql"
```

### 重新安装MySQL服务
如果MySQL已安装但服务未注册：

```powershell
# 进入MySQL bin目录
cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"

# 安装服务
.\mysqld.exe --install MySQL80

# 启动服务
net start MySQL80
```

## 设置MySQL自动启动

```powershell
# 设置服务为自动启动
Set-Service MySQL80 -StartupType Automatic

# 或使用服务管理器
# 右键MySQL服务 -> 属性 -> 启动类型 -> 自动
```

## 故障排除

### 问题1: 服务启动失败
- 检查MySQL错误日志（通常在 `data` 目录下）
- 确认端口3306未被占用
- 检查MySQL配置文件（my.ini）

### 问题2: 权限不足
- 以管理员身份运行PowerShell
- 右键PowerShell -> 以管理员身份运行

### 问题3: 端口被占用
```powershell
# 查看占用3306端口的进程
netstat -ano | Select-String "3306"

# 结束进程（替换PID为实际进程ID）
taskkill /PID <PID> /F
```

## 快速启动脚本

创建 `start-mysql.bat` 文件：

```batch
@echo off
echo 正在启动MySQL服务...
net start MySQL80
if %errorlevel% == 0 (
    echo MySQL服务启动成功！
) else (
    echo MySQL服务启动失败，请检查服务名称。
    echo 常见服务名: MySQL80, MySQL57, MySQL
    pause
)
```
