package config

import (
	"encoding/json"
	"os"
	"path/filepath"

	"port-forward/internal/crypto"
	"port-forward/internal/model"
)

const (
	appDir      = ".port-forward"
	configFile  = "config.json"
)

func configPath() (string, error) {
	home, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}
	dir := filepath.Join(home, appDir)
	return filepath.Join(dir, configFile), nil
}

func ensureDir() error {
	home, err := os.UserHomeDir()
	if err != nil {
		return err
	}
	return os.MkdirAll(filepath.Join(home, appDir), 0700)
}

// Load reads tunnels from disk. Passwords are decrypted on load.
func Load() ([]*model.Tunnel, error) {
	path, err := configPath()
	if err != nil {
		return nil, err
	}

	data, err := os.ReadFile(path)
	if err != nil {
		if os.IsNotExist(err) {
			return []*model.Tunnel{}, nil
		}
		return nil, err
	}

	var tunnels []*model.Tunnel
	if err := json.Unmarshal(data, &tunnels); err != nil {
		return nil, err
	}

	for _, t := range tunnels {
		if t.Password != "" {
			dec, err := crypto.Decrypt(t.Password)
			if err == nil {
				t.Password = dec
			}
		}
	}

	return tunnels, nil
}

// Save writes tunnels to disk. Passwords are encrypted before saving.
func Save(tunnels []*model.Tunnel) error {
	if err := ensureDir(); err != nil {
		return err
	}

	// Encrypt passwords before writing
	clones := make([]*model.Tunnel, len(tunnels))
	for i, t := range tunnels {
		cp := *t
		if cp.Password != "" {
			enc, err := crypto.Encrypt(cp.Password)
			if err != nil {
				return err
			}
			cp.Password = enc
		}
		clones[i] = &cp
	}

	data, err := json.MarshalIndent(clones, "", "  ")
	if err != nil {
		return err
	}

	path, err := configPath()
	if err != nil {
		return err
	}

	return os.WriteFile(path, data, 0600)
}
