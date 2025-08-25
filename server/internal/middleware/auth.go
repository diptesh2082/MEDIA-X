package middleware

import (
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

var lastInvalidTokenLog time.Time
const invalidTokenLogInterval = 5 * time.Second

type Claims struct {
	UserID primitive.ObjectID `json:"user_id"`
	jwt.RegisteredClaims
}

func AuthMiddleware(jwtSecret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Authorization header required"})
			c.Abort()
			return
		}

		bearerToken := strings.Split(authHeader, " ")
		if len(bearerToken) != 2 || bearerToken[0] != "Bearer" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid authorization header format"})
			c.Abort()
			return
		}

		tokenString := bearerToken[1]
		
		// Handle demo tokens for frontend testing
		if strings.HasPrefix(tokenString, "demo-token") {
			log.Printf("🧪 [AUTH] Demo token detected, allowing access for development")
			// Create a demo user ID for demo mode
			demoUserID := primitive.NewObjectID()
			c.Set("userID", demoUserID)
			c.Set("demo_mode", true)
			c.Next()
			return
		}
		
		claims := &Claims{}

		token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
			return []byte(jwtSecret), nil
		})

		if err != nil || !token.Valid {
			// Suppress noisy logs for demo chat message polling
			path := c.Request.URL.Path
			if !strings.Contains(path, "/messages/chat/demo-") {
				now := time.Now()
				if now.Sub(lastInvalidTokenLog) > invalidTokenLogInterval {
					log.Printf("❌ [AUTH] Invalid token parse/validation: err=%v valid=%v path=%s", err, token != nil && token.Valid, path)
					lastInvalidTokenLog = now
				}
			}
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
			c.Abort()
			return
		}

		c.Set("userID", claims.UserID)
		c.Next()
	}
}

func GetUserIDFromContext(c *gin.Context) (primitive.ObjectID, bool) {
	userID, exists := c.Get("userID")
	if !exists {
		return primitive.NilObjectID, false
	}
	
	id, ok := userID.(primitive.ObjectID)
	return id, ok
}

func IsDemoMode(c *gin.Context) bool {
	demoMode, exists := c.Get("demo_mode")
	if !exists {
		return false
	}
	demo, ok := demoMode.(bool)
	return ok && demo
}
