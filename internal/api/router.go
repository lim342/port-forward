package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// SetupRouter creates and configures the Gin engine.
func SetupRouter(handler *Handler, staticHandler http.FileSystem) *gin.Engine {
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery())

	// CORS for dev mode
	r.Use(func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// API routes
	api := r.Group("/api")
	{
		api.GET("/tunnels", handler.ListTunnels)
		api.POST("/tunnels", handler.CreateTunnel)
		api.GET("/tunnels/:id", handler.GetTunnel)
		api.PUT("/tunnels/:id", handler.UpdateTunnel)
		api.DELETE("/tunnels/:id", handler.DeleteTunnel)
		api.POST("/tunnels/:id/start", handler.StartTunnel)
		api.POST("/tunnels/:id/stop", handler.StopTunnel)
		api.GET("/tunnels/:id/logs", handler.GetTunnelLogs)
		api.GET("/system/info", handler.SystemInfo)
	}

	// Serve SPA static files
	if staticHandler != nil {
		r.NoRoute(func(c *gin.Context) {
			// Try serving the static file first
			path := c.Request.URL.Path
			f, err := staticHandler.Open(path)
			if err == nil {
				f.Close()
				http.FileServer(staticHandler).ServeHTTP(c.Writer, c.Request)
				return
			}
			// Fallback to index.html for SPA routing
			c.Request.URL.Path = "/"
			http.FileServer(staticHandler).ServeHTTP(c.Writer, c.Request)
		})
	}

	return r
}
