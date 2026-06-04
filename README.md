# Port Forward

SSH 本地端口转发管理工具。通过浏览器管理 SSH 隧道规则，一键启停，实时查看日志。

Go 后端 + React 前端，编译为单个二进制文件（~29MB），开箱即用。

## 功能特性

- **SSH 本地端口转发** — 将本地端口流量通过 SSH 隧道转发到远程地址
- **Web 管理界面** — 暗色主题 Material UI，隧道状态一目了然
- **两种认证方式** — 支持密码认证和 SSH 私钥认证
- **密码加密存储** — AES-GCM 加密 SSH 密码，密钥自动生成
- **持久化配置** — 隧道配置保存到 `~/.port-forward/config.json`，重启不丢失
- **实时日志** — 每个隧道最多保留 500 条日志，界面 3 秒自动刷新
- **单文件部署** — 前端通过 `go:embed` 内嵌，无需额外 Web 服务器

## 快速开始

### 构建

```bash
# 完整构建（前端 + 后端）
make build

# 或分别构建
make build-frontend    # cd web && npm install && npm run build
make build-backend     # go build -o port-forward ./cmd/server
```

### 运行

```bash
# 默认监听 :8080
./port-forward

# 自定义端口
PORT=9090 ./port-forward
```

浏览器打开 `http://localhost:8080` 即可使用。

### 开发模式

```bash
# 终端 1：启动后端
make dev-backend

# 终端 2：启动前端（Vite HMR，自动代理 /api 到 :8080）
make dev-frontend
```

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | Go 1.25+, Gin, golang.org/x/crypto/ssh |
| 前端 | React 19, TypeScript, Vite 8, Material UI 9, Zustand 5 |
| 部署 | `go:embed` 内嵌，单二进制 |

## 项目结构

```
port-forward/
├── cmd/server/main.go              # 入口
├── internal/
│   ├── api/handler.go, router.go   # REST API
│   ├── config/config.go            # 配置加载/保存
│   ├── crypto/crypto.go            # AES 密码加密
│   ├── model/tunnel.go             # 数据模型
│   └── tunnel/tunnel.go, manager.go # SSH 隧道逻辑
├── web/                            # React 前端
│   └── src/
│       ├── api/client.ts           # API 封装
│       ├── components/             # UI 组件
│       ├── store/tunnelStore.ts    # 状态管理
│       └── types/tunnel.ts         # 类型定义
├── ui.go                           # go:embed 前端文件
├── Makefile
└── go.mod
```

## API

所有接口返回 `{ "code": 0, "message": "ok", "data": ... }`。

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/tunnels` | 列出所有隧道 |
| POST | `/api/tunnels` | 创建隧道 |
| GET | `/api/tunnels/:id` | 获取隧道详情 |
| PUT | `/api/tunnels/:id` | 更新隧道（需先停止） |
| DELETE | `/api/tunnels/:id` | 删除隧道（需先停止） |
| POST | `/api/tunnels/:id/start` | 启动隧道 |
| POST | `/api/tunnels/:id/stop` | 停止隧道 |
| GET | `/api/tunnels/:id/logs` | 获取日志（`?limit=100`） |
| GET | `/api/system/info` | 系统信息 |

### 创建隧道示例

```json
{
  "name": "MySQL 内网",
  "ssh_host": "ssh.example.com:22",
  "ssh_user": "root",
  "auth_type": "password",
  "password": "your-password",
  "local_addr": "127.0.0.1:3306",
  "remote_addr": "db.internal:3306"
}
```

## 配置

| 文件 | 说明 |
|------|------|
| `~/.port-forward/config.json` | 隧道配置（密码已加密） |
| `~/.port-forward/.key` | AES-GCM 加密密钥（自动生成） |

| 环境变量 | 默认值 | 说明 |
|----------|--------|------|
| `PORT` | `8080` | 服务监听端口 |

## 截图

<p align="center">
  <img src="web/src/assets/hero.png" alt="Port Forward UI" width="400" />
</p>

## 注意事项

- SSH 主机密钥验证使用宽松模式（`InsecureIgnoreHostKey`），适用于内网环境
- 隧道断开后不会自动重连，需手动重启
- 运行中的隧道无法编辑或删除，需先停止

## License

MIT
