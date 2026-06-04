package main

import (
	"fmt"
	"log"
	"net/http"
	"os"

	"port-forward/internal/api"
	"port-forward/internal/config"
	"port-forward/internal/model"
	"port-forward/internal/tunnel"
	static "port-forward"
)

func main() {
	// Load saved tunnels
	tunnels, err := config.Load()
	if err != nil {
		log.Printf("警告: 加载配置: %v", err)
		tunnels = []*model.Tunnel{}
	}

	// Initialize manager
	mgr := tunnel.NewManager()
	mgr.LoadFromConfig(tunnels)

	// Setup handler
	saveFn := func() {
		if err := config.Save(mgr.List()); err != nil {
			log.Printf("保存配置失败: %v", err)
		}
	}
	handler := api.NewHandler(mgr, saveFn)

	// Try embedded static files
	var staticFS http.FileSystem
	if fs, err := static.FileSystem(); err == nil {
		staticFS = fs
		log.Println("内嵌前端已加载")
	} else {
		log.Printf("警告: 未找到内嵌前端: %v", err)
	}

	// Setup router
	r := api.SetupRouter(handler, staticFS)

	addr := ":8080"
	if port := os.Getenv("PORT"); port != "" {
		addr = ":" + port
	}

	fmt.Printf("端口转发正在启动 http://localhost%s\n", addr)
	if err := r.Run(addr); err != nil {
		log.Fatalf("服务器错误: %v", err)
	}
}
