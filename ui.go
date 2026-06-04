package static

import (
	"embed"
	"io/fs"
	"net/http"
)

//go:embed all:web/dist
var staticFiles embed.FS

// FileSystem creates an http.FileSystem from the embedded frontend files.
func FileSystem() (http.FileSystem, error) {
	sub, err := fs.Sub(staticFiles, "web/dist")
	if err != nil {
		return nil, err
	}
	return http.FS(sub), nil
}
