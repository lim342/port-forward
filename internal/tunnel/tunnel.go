package tunnel

import (
	"fmt"
	"io"
	"log"
	"net"
	"os"
	"sync"
	"time"

	"port-forward/internal/model"

	"golang.org/x/crypto/ssh"
)

// Tunnel represents a single SSH local port forwarding tunnel.
type Tunnel struct {
	mu       sync.Mutex
	config   *model.Tunnel
	listener net.Listener
	client   *ssh.Client
	done     chan struct{}
	running  bool

	// OnStatusChange is called when tunnel status changes.
	OnStatusChange func(t *model.Tunnel)

	// AppendLog appends a log entry.
	AppendLog func(id, msg string)
}

func New(cfg *model.Tunnel) *Tunnel {
	return &Tunnel{
		config: cfg,
		done:   make(chan struct{}),
	}
}

func (t *Tunnel) ID() string {
	return t.config.ID
}

func (t *Tunnel) IsRunning() bool {
	t.mu.Lock()
	defer t.mu.Unlock()
	return t.running
}

// Start establishes the SSH connection and begins forwarding.
func (t *Tunnel) Start() error {
	t.mu.Lock()
	if t.running {
		t.mu.Unlock()
		return fmt.Errorf("隧道 %s 正在运行", t.config.ID)
	}
	t.mu.Unlock()

	sshConfig, err := t.sshClientConfig()
	if err != nil {
		return fmt.Errorf("SSH 配置: %w", err)
	}

	client, err := ssh.Dial("tcp", t.config.SSHHost, sshConfig)
	if err != nil {
		return fmt.Errorf("SSH 连接 %s: %w", t.config.SSHHost, err)
	}

	listener, err := net.Listen("tcp", t.config.LocalAddr)
	if err != nil {
		client.Close()
		return fmt.Errorf("监听 %s: %w", t.config.LocalAddr, err)
	}

	t.mu.Lock()
	t.client = client
	t.listener = listener
	t.running = true
	t.config.Status = "running"
	t.config.ErrorMsg = ""
	t.mu.Unlock()

	t.log("隧道已启动: %s -> %s 通过 %s", t.config.LocalAddr, t.config.RemoteAddr, t.config.SSHHost)
	t.notify()

	// Accept connections in background
	go t.acceptLoop()

	return nil
}

// Stop shuts down the tunnel.
func (t *Tunnel) Stop() {
	t.mu.Lock()
	if !t.running {
		t.mu.Unlock()
		return
	}
	t.running = false
	close(t.done)
	t.done = make(chan struct{})
	if t.listener != nil {
		t.listener.Close()
	}
	if t.client != nil {
		t.client.Close()
	}
	t.config.Status = "stopped"
	t.config.ErrorMsg = ""
	t.mu.Unlock()

	t.log("隧道已停止")
	t.notify()
}

func (t *Tunnel) acceptLoop() {
	for {
		conn, err := t.listener.Accept()
		if err != nil {
			t.mu.Lock()
			if t.running {
				t.running = false
				t.config.Status = "error"
				t.config.ErrorMsg = err.Error()
				t.mu.Unlock()
				t.log("接受连接错误: %s", err)
				t.notify()
			} else {
				t.mu.Unlock()
			}
			return
		}

		go t.handleConn(conn)
	}
}

func (t *Tunnel) handleConn(localConn net.Conn) {
	t.mu.Lock()
	client := t.client
	remote := t.config.RemoteAddr
	running := t.running
	t.mu.Unlock()

	if !running || client == nil {
		localConn.Close()
		return
	}

	remoteConn, err := client.Dial("tcp", remote)
	if err != nil {
		t.log("远程连接 %s: %s", remote, err)
		localConn.Close()
		return
	}

	t.log("新连接: %s -> %s", localConn.RemoteAddr(), remote)

	// Bidirectional copy
	go func() {
		defer localConn.Close()
		defer remoteConn.Close()
		io.Copy(localConn, remoteConn)
	}()
	go func() {
		defer localConn.Close()
		defer remoteConn.Close()
		io.Copy(remoteConn, localConn)
	}()
}

func (t *Tunnel) sshClientConfig() (*ssh.ClientConfig, error) {
	config := &ssh.ClientConfig{
		User:            t.config.SSHUser,
		HostKeyCallback: ssh.InsecureIgnoreHostKey(),
		Timeout:         10 * time.Second,
	}

	switch t.config.AuthType {
	case "password":
		config.Auth = []ssh.AuthMethod{ssh.Password(t.config.Password)}
	case "key":
		keyBytes, err := os.ReadFile(t.config.KeyPath)
		if err != nil {
			return nil, fmt.Errorf("读取密钥 %s: %w", t.config.KeyPath, err)
		}
		signer, err := ssh.ParsePrivateKey(keyBytes)
		if err != nil {
			return nil, fmt.Errorf("解析私钥: %w", err)
		}
		config.Auth = []ssh.AuthMethod{ssh.PublicKeys(signer)}
	default:
		return nil, fmt.Errorf("不支持的认证方式: %s", t.config.AuthType)
	}

	return config, nil
}

func (t *Tunnel) log(format string, args ...interface{}) {
	msg := fmt.Sprintf(format, args...)
	log.Printf("[%s] %s", t.config.ID, msg)
	if t.AppendLog != nil {
		t.AppendLog(t.config.ID, time.Now().Format("2006-01-02 15:04:05")+" "+msg)
	}
}

func (t *Tunnel) notify() {
	if t.OnStatusChange != nil {
		t.OnStatusChange(t.config)
	}
}
