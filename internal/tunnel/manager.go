package tunnel

import (
	"fmt"
	"sync"

	"port-forward/internal/model"
)

const maxRetries = 5

// Manager manages all tunnels.
type Manager struct {
	mu      sync.RWMutex
	tunnels map[string]*Tunnel
	configs map[string]*model.Tunnel
	logs    map[string][]string
}

func NewManager() *Manager {
	return &Manager{
		tunnels: make(map[string]*Tunnel),
		configs: make(map[string]*model.Tunnel),
		logs:    make(map[string][]string),
	}
}

// LoadFromConfig loads tunnel definitions (does not start them).
func (m *Manager) LoadFromConfig(tunnels []*model.Tunnel) {
	m.mu.Lock()
	defer m.mu.Unlock()
	for _, cfg := range tunnels {
		m.configs[cfg.ID] = cfg
		m.logs[cfg.ID] = []string{}
	}
}

// Create adds a new tunnel definition.
func (m *Manager) Create(cfg *model.Tunnel) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if _, exists := m.configs[cfg.ID]; exists {
		return fmt.Errorf("隧道 %s 已存在", cfg.ID)
	}

	m.configs[cfg.ID] = cfg
	m.logs[cfg.ID] = []string{}
	return nil
}

// Update modifies a tunnel definition. Must be stopped first.
func (m *Manager) Update(cfg *model.Tunnel) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if _, exists := m.configs[cfg.ID]; !exists {
		return fmt.Errorf("隧道 %s 未找到", cfg.ID)
	}

	if t, running := m.tunnels[cfg.ID]; running {
		if t.IsRunning() {
			return fmt.Errorf("隧道 %s 正在运行，请先停止", cfg.ID)
		}
	}

	cfg.Status = "stopped"
	cfg.ErrorMsg = ""
	m.configs[cfg.ID] = cfg
	return nil
}

// Delete removes a tunnel. Must be stopped first.
func (m *Manager) Delete(id string) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if t, exists := m.tunnels[id]; exists && t.IsRunning() {
		return fmt.Errorf("隧道 %s 正在运行，请先停止", id)
	}

	delete(m.configs, id)
	delete(m.tunnels, id)
	delete(m.logs, id)
	return nil
}

// Start starts a tunnel by ID.
func (m *Manager) Start(id string) error {
	m.mu.Lock()
	cfg, exists := m.configs[id]
	if !exists {
		m.mu.Unlock()
		return fmt.Errorf("隧道 %s 未找到", id)
	}

	if t, running := m.tunnels[id]; running && t.IsRunning() {
		m.mu.Unlock()
		return fmt.Errorf("隧道 %s 正在运行", id)
	}

	t := New(cfg)
	t.OnStatusChange = m.onStatusChange
	t.AppendLog = m.appendLog
	m.tunnels[id] = t
	m.mu.Unlock()

	return t.Start()
}

// Stop stops a running tunnel.
func (m *Manager) Stop(id string) error {
	m.mu.RLock()
	t, exists := m.tunnels[id]
	m.mu.RUnlock()

	if !exists || !t.IsRunning() {
		return fmt.Errorf("隧道 %s 未运行", id)
	}

	t.Stop()
	return nil
}

// Get returns a tunnel config by ID.
func (m *Manager) Get(id string) (*model.Tunnel, bool) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	cfg, ok := m.configs[id]
	if !ok {
		return nil, false
	}
	// Return a copy to avoid data races
	cp := *cfg
	return &cp, true
}

// List returns all tunnel configs.
func (m *Manager) List() []*model.Tunnel {
	m.mu.RLock()
	defer m.mu.RUnlock()

	result := make([]*model.Tunnel, 0, len(m.configs))
	for _, cfg := range m.configs {
		cp := *cfg
		result = append(result, &cp)
	}
	return result
}

// Logs returns recent log entries for a tunnel.
func (m *Manager) Logs(id string, limit int) []string {
	m.mu.RLock()
	defer m.mu.RUnlock()

	entries, exists := m.logs[id]
	if !exists {
		return []string{}
	}

	if limit <= 0 || limit > len(entries) {
		limit = len(entries)
	}

	start := len(entries) - limit
	result := make([]string, limit)
	copy(result, entries[start:])
	return result
}

func (m *Manager) appendLog(id, msg string) {
	m.mu.Lock()
	defer m.mu.Unlock()

	m.logs[id] = append(m.logs[id], msg)

	// Keep last 500 entries
	if len(m.logs[id]) > 500 {
		m.logs[id] = m.logs[id][len(m.logs[id])-500:]
	}
}

func (m *Manager) onStatusChange(cfg *model.Tunnel) {
	m.mu.Lock()
	defer m.mu.Unlock()

	if stored, ok := m.configs[cfg.ID]; ok {
		stored.Status = cfg.Status
		stored.ErrorMsg = cfg.ErrorMsg
	}
}
