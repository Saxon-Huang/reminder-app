# OpenClaw 本地部署指南

基于官方文档：[Getting Started](https://docs.openclaw.ai/start/getting-started)

## 0) 前置条件

- **Node.js ≥ 22**（必须，v20 会不兼容）
- **pnpm**（可选，从源码构建时推荐）
- **推荐**：Brave Search API Key（网页搜索），配置：`openclaw configure --section web`

### 升级 Node 到 22（若当前为 v20）

- **nvm-windows**：`nvm install 22` → `nvm use 22`
- **官网**：从 [nodejs.org](https://nodejs.org/) 安装 LTS ≥ 22
- **WSL2**：`nvm install 22` 或 `nvm use 22`

### Windows 用户

- 官方**强烈推荐使用 WSL2**（Ubuntu），在 WSL 内按 Linux 步骤操作。
- 原生 Windows 未充分测试，工具兼容性较差。详见 [Windows (WSL2)](https://docs.openclaw.ai/platforms/windows)。
- 若在 PowerShell 下安装，可使用官方 PowerShell 安装脚本（见下文）。

---

## 1) 安装 CLI

### Linux / macOS / WSL2（推荐）

```bash
curl -fsSL https://openclaw.ai/install.sh | bash
```

### Windows PowerShell

```powershell
iwr -useb https://openclaw.ai/install.ps1 | iex
```

### 备选：全局 npm/pnpm 安装

```bash
npm install -g openclaw@latest
# 或
pnpm add -g openclaw@latest
```

---

## 2) 运行引导向导（并安装后台服务）

```bash
openclaw onboard --install-daemon
```

向导中会配置：

- **本地 / 远程** Gateway
- **认证**：OpenAI Code (OAuth) 或 API Key；Anthropic 推荐用 API Key，也支持 `claude setup-token`
- **渠道**：WhatsApp 扫码、Telegram/Discord Bot Token、Mattermost 等
- **Daemon**：后台服务（launchd/systemd；WSL2 用 systemd）
- **运行时**：Node（推荐；WhatsApp/Telegram 必须）。**不推荐** Bun
- **Gateway Token**：向导会生成并写入 `gateway.auth.token`

### 认证存储位置

- **Anthropic 推荐**：在向导中设置 API Key（可存给服务用）；或使用 `claude setup-token` 复用 Claude Code 凭证
- OAuth（旧版导入）：`~/.openclaw/credentials/oauth.json`
- 认证配置：`~/.openclaw/agents/<agentId>/agent/auth-profiles.json`

无头/服务器部署：可先在普通机器完成 OAuth，再把 `oauth.json` 拷到 Gateway 主机。

---

## 3) 启动 Gateway

若在向导中安装了服务，Gateway 通常已在运行：

```bash
openclaw gateway status
```

手动前台运行：

```bash
openclaw gateway --port 18789 --verbose
```

- **控制台 / Dashboard**（本机）：`http://127.0.0.1:18789/`
- 若配置了 Token，在 Control UI 设置中粘贴（存为 `connect.params.auth.token`）。

**注意**：WhatsApp/Telegram 请用 **Node** 运行 Gateway，Bun 存在已知问题。

---

## 3.5) 快速自检（约 2 分钟）

```bash
openclaw status
openclaw health
openclaw security audit --deep
```

---

## 4) 配对并连接第一个聊天渠道

### WhatsApp（扫码登录）

```bash
openclaw channels login
```

在 WhatsApp → 设置 → 已链接的设备 中扫码。

### Telegram / Discord / 其他

- 向导可写入 Token/配置；也可参考：
  - [Telegram](https://docs.openclaw.ai/channels/telegram)
  - [Discord](https://docs.openclaw.ai/channels/discord)
  - [Mattermost](https://docs.openclaw.ai/channels/mattermost)
- **Telegram**：首次 DM 会返回配对码，需在下一步批准后 Bot 才会回复。

---

## 5) 私信安全（配对审批）

默认：未知私信会收到短码，批准前不会处理消息。若首次私信无回复，先批准配对：

```bash
openclaw pairing list whatsapp
openclaw pairing approve whatsapp <code>
```

---

## 最快体验（无需渠道）

不配置渠道也可先体验对话：

```bash
openclaw dashboard
```

在浏览器中打开，或访问 Gateway 主机上的 `http://127.0.0.1:18789/`。

---

## 从源码部署（开发）

```bash
git clone https://github.com/openclaw/openclaw.git
cd openclaw
pnpm install
pnpm ui:build   # 首次会自动安装 UI 依赖
pnpm build
openclaw onboard --install-daemon
```

未全局安装时，可在仓库内用：`pnpm openclaw ...`。  
仅启动 Gateway：

```bash
node openclaw.mjs gateway --port 18789 --verbose
```

---

## 验证端到端

在新终端发送测试消息（示例）：

```bash
openclaw message send --target +15555550123 --message "Hello from OpenClaw"
```

若 `openclaw health` 显示 “no auth configured”，需回到向导配置 OAuth 或 API Key。

- 调试：`openclaw status --all` 可生成只读调试报告
- 健康检查：`openclaw health` 或 `openclaw status --deep`

---

## 参考链接

- [Getting Started](https://docs.openclaw.ai/start/getting-started)
- [Onboarding Wizard](https://docs.openclaw.ai/start/wizard)
- [Setup](https://docs.openclaw.ai/start/setup)
- [Pairing](https://docs.openclaw.ai/start/pairing)
- [Windows (WSL2)](https://docs.openclaw.ai/platforms/windows)
- [Install 选项](https://docs.openclaw.ai/install)
