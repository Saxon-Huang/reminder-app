# Git 仓库设置指南

## ✅ 已完成

- Git 仓库已初始化
- 代码已提交到本地仓库

## 📋 下一步：连接到远程仓库

### 方法1: GitHub（推荐）

1. **在GitHub创建新仓库**
   - 访问 https://github.com/new
   - 仓库名称：`reminder-app`
   - 描述：`本地提醒事项管理工具`
   - 选择 Public 或 Private
   - **不要**初始化 README、.gitignore 或 license（我们已经有了）

2. **连接远程仓库并推送**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/reminder-app.git
   git branch -M main
   git push -u origin main
   ```

### 方法2: GitLab

1. **在GitLab创建新项目**
   - 访问 https://gitlab.com/projects/new
   - 项目名称：`reminder-app`
   - 可见性：Public 或 Private

2. **连接远程仓库并推送**
   ```bash
   git remote add origin https://gitlab.com/YOUR_USERNAME/reminder-app.git
   git branch -M main
   git push -u origin main
   ```

### 方法3: Gitee（码云）

1. **在Gitee创建新仓库**
   - 访问 https://gitee.com/projects/new
   - 仓库名称：`reminder-app`

2. **连接远程仓库并推送**
   ```bash
   git remote add origin https://gitee.com/YOUR_USERNAME/reminder-app.git
   git branch -M main
   git push -u origin main
   ```

## 🔐 认证方式

### HTTPS（需要用户名和密码/Token）
```bash
git remote add origin https://github.com/YOUR_USERNAME/reminder-app.git
git push -u origin main
```

### SSH（推荐，需要配置SSH密钥）
```bash
git remote add origin git@github.com:YOUR_USERNAME/reminder-app.git
git push -u origin main
```

## 📝 常用Git命令

```bash
# 查看远程仓库
git remote -v

# 查看提交历史
git log --oneline

# 查看状态
git status

# 添加文件
git add .

# 提交更改
git commit -m "描述信息"

# 推送到远程
git push

# 拉取远程更新
git pull
```

## ⚠️ 注意事项

1. **不要提交敏感信息**
   - `.env` 文件已在 `.gitignore` 中
   - 确保不会提交数据库密码等敏感信息

2. **项目目录重命名（可选）**
   如果要将目录从 `claude-demo` 重命名为 `reminder-app`：
   ```powershell
   # 在父目录执行
   Rename-Item -Path "claude-demo" -NewName "reminder-app"
   ```
   然后更新所有脚本中的路径引用。

3. **更新远程仓库URL**
   ```bash
   git remote set-url origin NEW_URL
   ```

## 🚀 快速开始

提供您的远程仓库URL后，我可以帮您执行推送命令。

例如：
- GitHub: `https://github.com/username/reminder-app.git`
- GitLab: `https://gitlab.com/username/reminder-app.git`
- Gitee: `https://gitee.com/username/reminder-app.git`
