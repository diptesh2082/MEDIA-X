package app

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/media-x/server/internal/config"
	"github.com/media-x/server/internal/database"
	"github.com/media-x/server/internal/handlers"
	"github.com/media-x/server/internal/middleware"
	"github.com/media-x/server/internal/repositories"
	"github.com/media-x/server/internal/services"
	"github.com/media-x/server/internal/websocket"
)

type App struct {
	config     *config.Config
	server     *http.Server
	db         *database.Database
	wsHub      *websocket.Hub
	router     *gin.Engine
}

func New(cfg *config.Config) *App {
	return &App{
		config: cfg,
	}
}

func (a *App) Run() error {
	// Initialize database (optional for testing)
	db, err := database.New(a.config)
	if err != nil {
		fmt.Printf("Warning: Failed to connect to database (continuing without DB): %v\n", err)
		a.db = nil
	} else {
		a.db = db
	}

	// Initialize WebSocket hub
	a.wsHub = websocket.NewHub()
	go a.wsHub.Run()

	// Setup router
	a.setupRouter()

	// Create HTTP server
	a.server = &http.Server{
		Addr:         ":" + a.config.Server.Port,
		Handler:      a.router,
		ReadTimeout:  a.config.Server.ReadTimeout,
		WriteTimeout: a.config.Server.WriteTimeout,
	}

	// Start server in a goroutine
	go func() {
		if err := a.server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			fmt.Printf("Failed to start server: %v\n", err)
		}
	}()

	// Wait for interrupt signal to gracefully shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	// Graceful shutdown
	return a.shutdown()
}

func (a *App) setupRouter() {
	if a.config.Server.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	a.router = gin.New()

	// Custom request logging middleware
	a.router.Use(func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		method := c.Request.Method
		clientIP := c.ClientIP()
		
		// Log request start
		fmt.Printf("🌐 [REQUEST] %s %s from %s - Started\n", method, path, clientIP)
		
		// Process request
		c.Next()
		
		// Log request completion
		latency := time.Since(start)
		statusCode := c.Writer.Status()
		
		statusEmoji := "✅"
		if statusCode >= 400 {
			statusEmoji = "❌"
		} else if statusCode >= 300 {
			statusEmoji = "🔄"
		}
		
		fmt.Printf("%s [REQUEST] %s %s from %s - %d (%v)\n", 
			statusEmoji, method, path, clientIP, statusCode, latency)
	})

	// Middleware
	a.router.Use(gin.Logger())
	a.router.Use(gin.Recovery())
	a.router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"*"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Initialize repositories (handle nil database for testing)
	var userRepo *repositories.UserRepository
	var chatRepo *repositories.ChatRepository
	var messageRepo *repositories.MessageRepository
	var storyRepo *repositories.StoryRepository
	
	if a.db != nil {
		userRepo = repositories.NewUserRepository(a.db)
		chatRepo = repositories.NewChatRepository(a.db)
		messageRepo = repositories.NewMessageRepository(a.db)
		storyRepo = repositories.NewStoryRepository(a.db)
	}

	// Initialize services
	authService := services.NewAuthService(userRepo, a.config)
	userService := services.NewUserService(userRepo)
	chatService := services.NewChatService(chatRepo, userRepo)
	messageService := services.NewMessageService(messageRepo, chatRepo, a.wsHub)
	storyService := services.NewStoryService(storyRepo)
	paymentService := services.NewPaymentService(a.config)

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(authService)
	userHandler := handlers.NewUserHandler(userService)
	chatHandler := handlers.NewChatHandler(chatService)
	groupHandler := &handlers.GroupHandler{}
	messageHandler := handlers.NewMessageHandler(messageService)
	storyHandler := handlers.NewStoryHandler(storyService)
	paymentHandler := handlers.NewPaymentHandler(paymentService)
	wsHandler := handlers.NewWebSocketHandler(a.wsHub)

	// Health check
	a.router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":      "OK",
			"timestamp":   time.Now().Format(time.RFC3339),
			"environment": a.config.Server.Environment,
		})
	})

	// API routes
	api := a.router.Group("/api/v1")
	{
		// Public routes
		auth := api.Group("/auth")
		{
			auth.POST("/register", authHandler.Register)
			auth.POST("/login", authHandler.Login)
			auth.POST("/verify-otp", authHandler.VerifyOTP)
			auth.POST("/resend-otp", authHandler.ResendOTP)
			auth.POST("/forgot-password", authHandler.ForgotPassword)
			auth.POST("/reset-password", authHandler.ResetPassword)
		}

		// Protected routes
		protected := api.Group("/")
		protected.Use(middleware.AuthMiddleware(a.config.JWT.Secret))
		{
			// User routes
			users := protected.Group("users")
			{
				users.GET("/profile", userHandler.GetProfile)
				users.PUT("/profile", userHandler.UpdateProfile)
				users.POST("/upload-avatar", userHandler.UploadAvatar)
				users.GET("/search", userHandler.SearchUsers)
				users.GET("/:id", userHandler.GetUser)
			}

			// Chat routes
			chats := protected.Group("chats")
			{
				chats.POST("/", chatHandler.CreateChat)
				chats.GET("/", chatHandler.GetUserChats)
				chats.GET("/:id", chatHandler.GetChat)
				chats.PUT("/:id", chatHandler.UpdateChat)
				chats.DELETE("/:id", chatHandler.DeleteChat)
				chats.POST("/:id/members", chatHandler.AddMember)
				chats.DELETE("/:id/members/:userId", chatHandler.RemoveMember)
			}

			// Group routes
			groups := protected.Group("groups")
			{
				groups.POST("/", groupHandler.CreateGroup)
				groups.GET("/", groupHandler.GetGroups)
				groups.GET("/:id", groupHandler.GetGroup)
				groups.PUT("/:id", groupHandler.UpdateGroup)
				groups.DELETE("/:id", groupHandler.DeleteGroup)
				groups.POST("/:id/members", groupHandler.AddMember)
				groups.DELETE("/:id/members/:userId", groupHandler.RemoveMember)
				groups.PUT("/:id/members/:userId/promote", groupHandler.PromoteMember)
			}

			// Message routes
			messages := protected.Group("messages")
			{
				messages.POST("/", messageHandler.SendMessage)
				messages.GET("/chat/:chatId", messageHandler.GetChatMessages)
				messages.PUT("/:id", messageHandler.UpdateMessage)
				messages.DELETE("/:id", messageHandler.DeleteMessage)
				messages.POST("/:id/react", messageHandler.ReactToMessage)
			}

			// Story routes
			stories := protected.Group("stories")
			{
				stories.POST("/", storyHandler.CreateStory)
				stories.GET("/", storyHandler.GetStories)
				stories.GET("/:id", storyHandler.GetStory)
				stories.DELETE("/:id", storyHandler.DeleteStory)
				stories.POST("/:id/view", storyHandler.ViewStory)
			}

			// Payment routes
			payments := protected.Group("payments")
			{
				payments.POST("/create-order", paymentHandler.CreateOrder)
				payments.POST("/verify", paymentHandler.VerifyPayment)
				payments.GET("/history", paymentHandler.GetPaymentHistory)
			}
		}

		// WebSocket endpoint
		api.GET("/ws", wsHandler.HandleWebSocket)
	}
}

func (a *App) shutdown() error {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := a.server.Shutdown(ctx); err != nil {
		return fmt.Errorf("server shutdown failed: %w", err)
	}

	if a.db != nil {
		a.db.Close()
	}

	return nil
}
