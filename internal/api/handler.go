package api

import (
	"net/http"
	"port-forward/internal/model"
	"port-forward/internal/tunnel"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type Handler struct {
	manager *tunnel.Manager
	saveFn  func()
}

func NewHandler(manager *tunnel.Manager, saveFn func()) *Handler {
	return &Handler{manager: manager, saveFn: saveFn}
}

type response struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
}

func ok(c *gin.Context, data interface{}) {
	c.JSON(http.StatusOK, response{Code: 0, Message: "ok", Data: data})
}

func fail(c *gin.Context, status int, msg string) {
	c.JSON(status, response{Code: -1, Message: msg})
}

// ListTunnels returns all tunnels.
func (h *Handler) ListTunnels(c *gin.Context) {
	ok(c, h.manager.List())
}

// GetTunnel returns a single tunnel.
func (h *Handler) GetTunnel(c *gin.Context) {
	id := c.Param("id")
	t, found := h.manager.Get(id)
	if !found {
		fail(c, http.StatusNotFound, "隧道未找到")
		return
	}
	ok(c, t)
}

type createTunnelReq struct {
	Name      string `json:"name" binding:"required"`
	SSHHost   string `json:"ssh_host" binding:"required"`
	SSHUser   string `json:"ssh_user" binding:"required"`
	AuthType  string `json:"auth_type" binding:"required"` // password, key
	Password  string `json:"password"`
	KeyPath   string `json:"key_path"`
	LocalAddr string `json:"local_addr" binding:"required"`
	RemoteAddr string `json:"remote_addr" binding:"required"`
}

// CreateTunnel creates a new tunnel definition.
func (h *Handler) CreateTunnel(c *gin.Context) {
	var req createTunnelReq
	if err := c.ShouldBindJSON(&req); err != nil {
		fail(c, http.StatusBadRequest, err.Error())
		return
	}

	t := model.NewTunnel()
	t.ID = uuid.New().String()
	t.Name = req.Name
	t.SSHHost = req.SSHHost
	t.SSHUser = req.SSHUser
	t.AuthType = req.AuthType
	t.Password = req.Password
	t.KeyPath = req.KeyPath
	t.LocalAddr = req.LocalAddr
	t.RemoteAddr = req.RemoteAddr

	if err := h.manager.Create(t); err != nil {
		fail(c, http.StatusConflict, err.Error())
		return
	}

	if h.saveFn != nil {
		h.saveFn()
	}
	ok(c, t)
}

type updateTunnelReq struct {
	Name       string `json:"name" binding:"required"`
	SSHHost    string `json:"ssh_host" binding:"required"`
	SSHUser    string `json:"ssh_user" binding:"required"`
	AuthType   string `json:"auth_type" binding:"required"`
	Password   string `json:"password"`
	KeyPath    string `json:"key_path"`
	LocalAddr  string `json:"local_addr" binding:"required"`
	RemoteAddr string `json:"remote_addr" binding:"required"`
}

// UpdateTunnel updates a tunnel definition.
func (h *Handler) UpdateTunnel(c *gin.Context) {
	id := c.Param("id")
	t, found := h.manager.Get(id)
	if !found {
		fail(c, http.StatusNotFound, "隧道未找到")
		return
	}

	var req updateTunnelReq
	if err := c.ShouldBindJSON(&req); err != nil {
		fail(c, http.StatusBadRequest, err.Error())
		return
	}

	t.Name = req.Name
	t.SSHHost = req.SSHHost
	t.SSHUser = req.SSHUser
	t.AuthType = req.AuthType
	t.Password = req.Password
	t.KeyPath = req.KeyPath
	t.LocalAddr = req.LocalAddr
	t.RemoteAddr = req.RemoteAddr
	t.UpdatedAt = time.Now()

	if err := h.manager.Update(t); err != nil {
		fail(c, http.StatusConflict, err.Error())
		return
	}

	if h.saveFn != nil {
		h.saveFn()
	}
	ok(c, t)
}

// DeleteTunnel removes a tunnel.
func (h *Handler) DeleteTunnel(c *gin.Context) {
	id := c.Param("id")
	if err := h.manager.Delete(id); err != nil {
		fail(c, http.StatusConflict, err.Error())
		return
	}
	if h.saveFn != nil {
		h.saveFn()
	}
	ok(c, nil)
}

// StartTunnel starts a tunnel.
func (h *Handler) StartTunnel(c *gin.Context) {
	id := c.Param("id")
	if err := h.manager.Start(id); err != nil {
		fail(c, http.StatusBadRequest, err.Error())
		return
	}
	t, _ := h.manager.Get(id)
	ok(c, t)
}

// StopTunnel stops a running tunnel.
func (h *Handler) StopTunnel(c *gin.Context) {
	id := c.Param("id")
	if err := h.manager.Stop(id); err != nil {
		fail(c, http.StatusBadRequest, err.Error())
		return
	}
	t, _ := h.manager.Get(id)
	ok(c, t)
}

// GetTunnelLogs returns log entries for a tunnel.
func (h *Handler) GetTunnelLogs(c *gin.Context) {
	id := c.Param("id")
	limit := 100
	if l, err := strconv.Atoi(c.DefaultQuery("limit", "100")); err == nil {
		limit = l
	}
	ok(c, h.manager.Logs(id, limit))
}

// SystemInfo returns system information.
func (h *Handler) SystemInfo(c *gin.Context) {
	ok(c, gin.H{
		"version":   "1.0.0",
		"startedAt": time.Now().Format(time.RFC3339),
	})
}
