package main

import (
	"fmt"
	"log"
	"os"
	"time"

	"github.com/media-x/server/internal/app"
	"github.com/media-x/server/internal/config"
)

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	// Initialize and start the application
	application := app.New(cfg)
	
	fmt.Println("╔══════════════════════════════════════════════════════════════╗")
	fmt.Println("║                      📱 MEDIA-X SERVER                       ║")
	fmt.Println("║              Social Media Platform for India                ║")
	fmt.Println("╠══════════════════════════════════════════════════════════════╣")
	fmt.Printf("║  🚀 Starting server on port: %-31s ║\n", cfg.Server.Port)
	fmt.Printf("║  🌍 Environment: %-41s ║\n", cfg.Server.Environment)
	fmt.Printf("║  📅 Started at: %-42s ║\n", time.Now().Format("2006-01-02 15:04:05"))
	fmt.Println("╠══════════════════════════════════════════════════════════════╣")
	fmt.Printf("║  🔗 Health Check: http://localhost:%s/health%-13s ║\n", cfg.Server.Port, "")
	fmt.Printf("║  📚 API Documentation: http://localhost:%s/docs%-10s ║\n", cfg.Server.Port, "")
	fmt.Printf("║  🔌 WebSocket: ws://localhost:%s/api/v1/ws%-15s ║\n", cfg.Server.Port, "")
	fmt.Println("╚══════════════════════════════════════════════════════════════╝")
	fmt.Println()

	log.Printf("🚀 Media-X Server starting on port %s", cfg.Server.Port)
	log.Printf("📚 API Documentation: http://localhost:%s/docs", cfg.Server.Port)
	log.Printf("🏥 Health Check: http://localhost:%s/health", cfg.Server.Port)
	
	if err := application.Run(); err != nil {
		log.Fatalf("Failed to start server: %v", err)
		os.Exit(1)
	}
}
