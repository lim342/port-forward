# Port Forward — SSH 本地端口转发工具

## 项目概述

纯客户端 SSH 本地端口转发工具。Go 后端 + React 前端（Material UI），`go:embed` 内嵌为单二进制部署。用户通过浏览器管理 SSH 隧道规则，一键启停。

## 技术栈

- **后端**: Go 1.25+, Gin, golang.org/x/crypto/ssh
- **前端**: React 19, TypeScript, Vite 8, Material UI 9, Zustand 5, Axios
- **部署**: `go:embed` 内嵌前端静态文件，编译为单二进制（~29MB）

## 项目结构

```
port-forward/
├── cmd/server/main.go              # 入口
├── internal/
│   ├── api/handler.go, router.go   # REST API (9 endpoints)
│   ├── config/config.go            # 配置加载/保存 (~/.port-forward/config.json)
│   ├── crypto/crypto.go            # AES 密码加密
│   ├── model/tunnel.go             # Tunnel 数据模型
│   └── tunnel/tunnel.go, manager.go # SSH 隧道连接与管理
├── web/                            # React 前端
│   └── src/
│       ├── api/client.ts           # Axios API 封装
│       ├── components/             # UI 组件 (SystemInfo, TunnelList, TunnelDetail, TunnelForm, LogPanel)
│       ├── store/tunnelStore.ts    # Zustand 状态管理
│       └── types/tunnel.ts         # TypeScript 类型定义
├── ui.go                           # go:embed 前端文件
├── Makefile                        # build / dev-frontend / dev-backend / clean
└── go.mod
```

## 常用命令

```bash
make build              # 完整构建（前端 + 后端）
make dev-frontend       # 前端开发模式（Vite HMR + proxy :8080）
make dev-backend        # 后端开发模式
make clean              # 清理构建产物

./port-forward          # 启动服务，默认 :8080
PORT=9090 ./port-forward # 自定义端口
```

## API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/tunnels | 列出所有隧道 |
| POST | /api/tunnels | 创建隧道 |
| GET | /api/tunnels/:id | 获取单个隧道 |
| PUT | /api/tunnels/:id | 更新隧道 |
| DELETE | /api/tunnels/:id | 删除隧道 |
| POST | /api/tunnels/:id/start | 启动 |
| POST | /api/tunnels/:id/stop | 停止 |
| GET | /api/tunnels/:id/logs | 获取日志 |
| GET | /api/system/info | 系统信息 |

## 数据持久化

配置文件: `~/.port-forward/config.json`
加密密钥: `~/.port-forward/.key`（AES-GCM 加密存储 SSH 密码）

创建/更新/删除隧道后自动保存到磁盘，重启后数据不丢失。

## 开发注意事项

- 前端修改后需要 `cd web && npm run build`，然后重新 `go build` 才能生效
- `go:embed` 要求 `web/dist/` 目录存在才能编译
- 前端开发时 Vite 会代理 `/api` 请求到 `localhost:8080`
- SSH 密码使用 AES-GCM 加密存储，密钥基于机器特征自动生成
- 隧道启动后不会自动重连，需要手动重启
