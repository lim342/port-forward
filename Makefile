.PHONY: build dev-frontend dev-backend clean

BINARY  := port-forward
WEB_DIR := web
GO_DIR  := cmd/server

build: build-frontend build-backend

build-frontend:
	cd $(WEB_DIR) && npm install && npm run build

build-backend:
	go build -o $(BINARY) ./$(GO_DIR)

dev-frontend:
	cd $(WEB_DIR) && npm run dev

dev-backend:
	go run ./$(GO_DIR)

clean:
	rm -f $(BINARY)
	rm -rf $(WEB_DIR)/dist
