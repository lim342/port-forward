package model

import "time"

type Tunnel struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Status    string    `json:"status"` // running, stopped, error

	// SSH server
	SSHHost  string `json:"ssh_host"`
	SSHUser  string `json:"ssh_user"`
	AuthType string `json:"auth_type"` // password, key
	Password string `json:"password,omitempty"`
	KeyPath  string `json:"key_path,omitempty"`

	// Forwarding rule
	LocalAddr  string `json:"local_addr"`  // 127.0.0.1:3306
	RemoteAddr string `json:"remote_addr"` // db.internal:3306

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	ErrorMsg  string    `json:"error_msg,omitempty"`
}

func NewTunnel() *Tunnel {
	now := time.Now()
	return &Tunnel{
		Status:    "stopped",
		CreatedAt: now,
		UpdatedAt: now,
	}
}
