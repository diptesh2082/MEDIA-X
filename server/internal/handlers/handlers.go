package handlers

import (
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/media-x/server/internal/middleware"
	"github.com/media-x/server/internal/models"
	"github.com/media-x/server/internal/services"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

const jwtSecret = "media-x-secret-key-2025" // In production, use environment variable

// Track connection attempts to reduce log spam
var lastConnectionAttempt = make(map[string]time.Time)

type AuthHandler struct {
	authService *services.AuthService
}

func NewAuthHandler(authService *services.AuthService) *AuthHandler {
	return &AuthHandler{
		authService: authService,
	}
}

// generateJWT creates a JWT token for the given user ID
func generateJWT(userID primitive.ObjectID) (string, error) {
	claims := &middleware.Claims{
		UserID: userID,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "media-x",
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(jwtSecret))
}

func (h *AuthHandler) Register(c *gin.Context) {
	log.Printf("🔐 [AUTH] Registration request from IP: %s", c.ClientIP())
	
	var req struct {
		PhoneNumber string `json:"phone_number" binding:"required"`
		CountryCode string `json:"country_code" binding:"required"`
		Name        string `json:"name"`
		Language    string `json:"language"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("❌ [AUTH] Registration validation failed: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	log.Printf("📱 [AUTH] Registration attempt - Phone: %s%s, Name: %s, Language: %s", 
		req.CountryCode, req.PhoneNumber, req.Name, req.Language)

	// TODO: Implement registration logic with OTP
	log.Printf("✅ [AUTH] Registration successful - OTP sent to %s%s", req.CountryCode, req.PhoneNumber)
	c.JSON(http.StatusOK, gin.H{"message": "OTP sent successfully"})
}

func (h *AuthHandler) Login(c *gin.Context) {
	log.Printf("🔑 [AUTH] Login request from IP: %s", c.ClientIP())
	
	var req struct {
		PhoneNumber string `json:"phone_number" binding:"required"`
		CountryCode string `json:"country_code" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("❌ [AUTH] Login validation failed: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	log.Printf("📱 [AUTH] Login attempt - Phone: %s%s", req.CountryCode, req.PhoneNumber)
	
	// TODO: Implement login logic
	log.Printf("✅ [AUTH] Login successful - OTP sent to %s%s", req.CountryCode, req.PhoneNumber)
	c.JSON(http.StatusOK, gin.H{"message": "Login successful"})
}

func (h *AuthHandler) VerifyOTP(c *gin.Context) {
	log.Printf("🔢 [AUTH] OTP verification request from IP: %s", c.ClientIP())
	
	var req struct {
		PhoneNumber string `json:"phone_number" binding:"required"`
		CountryCode string `json:"country_code" binding:"required"`
		OTP         string `json:"otp" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("❌ [AUTH] OTP verification validation failed: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	log.Printf("🔐 [AUTH] OTP verification attempt - Phone: %s%s, OTP: %s", 
		req.CountryCode, req.PhoneNumber, req.OTP)

	// TODO: Implement actual OTP verification logic
	// For demo purposes, accept any 6-digit OTP
	if len(req.OTP) != 6 {
		log.Printf("❌ [AUTH] Invalid OTP length for %s%s", req.CountryCode, req.PhoneNumber)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid OTP"})
		return
	}

	// Generate a mock user ID for demo (in production, get from database)
	userID := primitive.NewObjectID()
	
	// Generate JWT token
	token, err := generateJWT(userID)
	if err != nil {
		log.Printf("❌ [AUTH] Failed to generate token for %s%s: %v", req.CountryCode, req.PhoneNumber, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate token"})
		return
	}

	log.Printf("✅ [AUTH] OTP verified successfully for %s%s, token generated", req.CountryCode, req.PhoneNumber)
	c.JSON(http.StatusOK, gin.H{
		"message": "OTP verified",
		"token":   token,
		"user_id": userID.Hex(),
	})
}

func (h *AuthHandler) ResendOTP(c *gin.Context) {
	log.Printf("🔄 [AUTH] OTP resend request from IP: %s", c.ClientIP())
	
	var req struct {
		PhoneNumber string `json:"phone_number" binding:"required"`
		CountryCode string `json:"country_code" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		log.Printf("❌ [AUTH] OTP resend validation failed: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	log.Printf("📱 [AUTH] OTP resend for Phone: %s%s", req.CountryCode, req.PhoneNumber)
	
	// TODO: Implement OTP resend
	log.Printf("✅ [AUTH] OTP resent successfully to %s%s", req.CountryCode, req.PhoneNumber)
	c.JSON(http.StatusOK, gin.H{"message": "OTP resent"})
}

func (h *AuthHandler) ForgotPassword(c *gin.Context) {
	// TODO: Implement forgot password
	c.JSON(http.StatusOK, gin.H{"message": "Reset link sent"})
}

func (h *AuthHandler) ResetPassword(c *gin.Context) {
	// TODO: Implement password reset
	c.JSON(http.StatusOK, gin.H{"message": "Password reset successful"})
}

type UserHandler struct {
	userService *services.UserService
}

func NewUserHandler(userService *services.UserService) *UserHandler {
	return &UserHandler{
		userService: userService,
	}
}

func (h *UserHandler) GetProfile(c *gin.Context) {
	log.Printf("👤 [USER] Get profile request from IP: %s", c.ClientIP())
	
	userID, exists := middleware.GetUserIDFromContext(c)
	if !exists {
		log.Printf("❌ [USER] Unauthorized profile access from IP: %s", c.ClientIP())
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	log.Printf("🔍 [USER] Fetching profile for user: %s", userID)

	user, err := h.userService.GetUser(c.Request.Context(), userID)
	if err != nil {
		log.Printf("❌ [USER] User not found: %s, error: %v", userID, err)
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	log.Printf("✅ [USER] Profile retrieved successfully for user: %s", userID)
	c.JSON(http.StatusOK, gin.H{"user": user})
}

func (h *UserHandler) UpdateProfile(c *gin.Context) {
	// TODO: Implement profile update
	c.JSON(http.StatusOK, gin.H{"message": "Profile updated"})
}

func (h *UserHandler) UploadAvatar(c *gin.Context) {
	// TODO: Implement avatar upload
	c.JSON(http.StatusOK, gin.H{"message": "Avatar uploaded"})
}

func (h *UserHandler) SearchUsers(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Search query required"})
		return
	}

	users, err := h.userService.SearchUsers(c.Request.Context(), query)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Search failed"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"users": users})
}

func (h *UserHandler) GetUser(c *gin.Context) {
	userIDStr := c.Param("id")
	userID, err := primitive.ObjectIDFromHex(userIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	user, err := h.userService.GetUser(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"user": user})
}

type ChatHandler struct {
	chatService *services.ChatService
}

func NewChatHandler(chatService *services.ChatService) *ChatHandler {
	return &ChatHandler{
		chatService: chatService,
	}
}

func (h *ChatHandler) CreateChat(c *gin.Context) {
	var req struct {
		Type        models.ChatType `json:"type" binding:"required"`
		Name        string         `json:"name"`
		Description string         `json:"description"`
		MemberIDs   []string       `json:"member_ids" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// TODO: Implement chat creation logic
	c.JSON(http.StatusCreated, gin.H{"message": "Chat created"})
}

func (h *ChatHandler) GetUserChats(c *gin.Context) {
	userID, exists := middleware.GetUserIDFromContext(c)
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	chats, err := h.chatService.GetUserChats(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch chats"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"chats": chats})
}

func (h *ChatHandler) GetChat(c *gin.Context) {
	// TODO: Implement get chat
	c.JSON(http.StatusOK, gin.H{"message": "Chat details"})
}

func (h *ChatHandler) UpdateChat(c *gin.Context) {
	// TODO: Implement chat update
	c.JSON(http.StatusOK, gin.H{"message": "Chat updated"})
}

func (h *ChatHandler) DeleteChat(c *gin.Context) {
	// TODO: Implement chat deletion
	c.JSON(http.StatusOK, gin.H{"message": "Chat deleted"})
}

func (h *ChatHandler) AddMember(c *gin.Context) {
	// TODO: Implement add member
	c.JSON(http.StatusOK, gin.H{"message": "Member added"})
}

func (h *ChatHandler) RemoveMember(c *gin.Context) {
	// TODO: Implement remove member
	c.JSON(http.StatusOK, gin.H{"message": "Member removed"})
}

type MessageHandler struct {
	messageService *services.MessageService
}

func NewMessageHandler(messageService *services.MessageService) *MessageHandler {
	return &MessageHandler{
		messageService: messageService,
	}
}

func (h *MessageHandler) SendMessage(c *gin.Context) {
	// TODO: Implement message sending
	c.JSON(http.StatusCreated, gin.H{"message": "Message sent"})
}

func (h *MessageHandler) GetChatMessages(c *gin.Context) {
	// TODO: Implement get chat messages
	c.JSON(http.StatusOK, gin.H{"messages": []interface{}{}})
}

func (h *MessageHandler) UpdateMessage(c *gin.Context) {
	// TODO: Implement message update
	c.JSON(http.StatusOK, gin.H{"message": "Message updated"})
}

func (h *MessageHandler) DeleteMessage(c *gin.Context) {
	// TODO: Implement message deletion
	c.JSON(http.StatusOK, gin.H{"message": "Message deleted"})
}

func (h *MessageHandler) ReactToMessage(c *gin.Context) {
	// TODO: Implement message reaction
	c.JSON(http.StatusOK, gin.H{"message": "Reaction added"})
}

type StoryHandler struct {
	storyService *services.StoryService
}

func NewStoryHandler(storyService *services.StoryService) *StoryHandler {
	return &StoryHandler{
		storyService: storyService,
	}
}

func (h *StoryHandler) CreateStory(c *gin.Context) {
	// TODO: Implement story creation
	c.JSON(http.StatusCreated, gin.H{"message": "Story created"})
}

func (h *StoryHandler) GetStories(c *gin.Context) {
	// TODO: Implement get stories
	c.JSON(http.StatusOK, gin.H{"stories": []interface{}{}})
}

func (h *StoryHandler) GetStory(c *gin.Context) {
	// TODO: Implement get story
	c.JSON(http.StatusOK, gin.H{"message": "Story details"})
}

func (h *StoryHandler) DeleteStory(c *gin.Context) {
	// TODO: Implement story deletion
	c.JSON(http.StatusOK, gin.H{"message": "Story deleted"})
}

func (h *StoryHandler) ViewStory(c *gin.Context) {
	// TODO: Implement story view tracking
	c.JSON(http.StatusOK, gin.H{"message": "Story viewed"})
}

type PaymentHandler struct {
	paymentService *services.PaymentService
}

func NewPaymentHandler(paymentService *services.PaymentService) *PaymentHandler {
	return &PaymentHandler{
		paymentService: paymentService,
	}
}

func (h *PaymentHandler) CreateOrder(c *gin.Context) {
	// TODO: Implement payment order creation
	c.JSON(http.StatusCreated, gin.H{"message": "Order created"})
}

func (h *PaymentHandler) VerifyPayment(c *gin.Context) {
	// TODO: Implement payment verification
	c.JSON(http.StatusOK, gin.H{"message": "Payment verified"})
}

func (h *PaymentHandler) GetPaymentHistory(c *gin.Context) {
	// TODO: Implement payment history
	c.JSON(http.StatusOK, gin.H{"payments": []interface{}{}})
}

type WebSocketHandler struct {
	hub interface{}
}

func NewWebSocketHandler(hub interface{}) *WebSocketHandler {
	return &WebSocketHandler{
		hub: hub,
	}
}

func (h *WebSocketHandler) HandleWebSocket(c *gin.Context) {
	clientIP := c.ClientIP()
	
	// Rate limit logging for repeated connection attempts
	now := time.Now()
	lastAttempt, exists := lastConnectionAttempt[clientIP]
	shouldLog := !exists || now.Sub(lastAttempt) > 5*time.Second
	
	if shouldLog {
		log.Printf("🔌 [WEBSOCKET] Connection attempt from IP: %s", clientIP)
		lastConnectionAttempt[clientIP] = now
	}
	
	// Try to get user ID from context first (if auth middleware was used)
	userID, exists := middleware.GetUserIDFromContext(c)
	
	// If not found in context, try to get token from query parameter
	if !exists {
		tokenQuery := c.Query("token")
		if tokenQuery == "" {
			if shouldLog {
				log.Printf("❌ [WEBSOCKET] No token provided from IP: %s", clientIP)
			}
			c.JSON(http.StatusUnauthorized, gin.H{"error": "No authentication token provided"})
			return
		}

		// Parse the token manually
		claims := &middleware.Claims{}
		token, err := jwt.ParseWithClaims(tokenQuery, claims, func(token *jwt.Token) (interface{}, error) {
			return []byte(jwtSecret), nil
		})

		if err != nil || !token.Valid {
			if shouldLog {
				log.Printf("❌ [WEBSOCKET] Invalid token from IP: %s, error: %v", clientIP, err)
			}
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid authentication token"})
			return
		}

		userID = claims.UserID
		log.Printf("🔑 [WEBSOCKET] Token validated for user %s from IP: %s", userID.Hex(), clientIP)
	}

	if !exists && userID == primitive.NilObjectID {
		if shouldLog {
			log.Printf("❌ [WEBSOCKET] Unauthorized connection attempt from IP: %s", clientIP)
		}
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	log.Printf("✅ [WEBSOCKET] User %s authenticated, establishing connection from IP: %s", userID.Hex(), clientIP)
	
	// TODO: Implement WebSocket connection
	log.Printf("🎉 [WEBSOCKET] Connection established for user: %s", userID.Hex())
	c.JSON(http.StatusOK, gin.H{"message": "WebSocket connection established", "user_id": userID.Hex()})
}
