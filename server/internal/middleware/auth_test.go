package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/stretchr/testify/assert"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

func TestAuthMiddleware(t *testing.T) {
	gin.SetMode(gin.TestMode)
	jwtSecret := "test-secret-key"

	tests := []struct {
		name           string
		setupAuth      func() string
		expectedStatus int
		expectUserID   bool
	}{
		{
			name: "Valid JWT token",
			setupAuth: func() string {
				userID := primitive.NewObjectID()
				claims := &Claims{
					UserID: userID,
					RegisteredClaims: jwt.RegisteredClaims{
						ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
						IssuedAt:  jwt.NewNumericDate(time.Now()),
						Issuer:    "media-x",
					},
				}
				token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
				tokenString, _ := token.SignedString([]byte(jwtSecret))
				return "Bearer " + tokenString
			},
			expectedStatus: 200,
			expectUserID:   true,
		},
		{
			name: "Missing Authorization header",
			setupAuth: func() string {
				return ""
			},
			expectedStatus: 401,
			expectUserID:   false,
		},
		{
			name: "Invalid Authorization header format",
			setupAuth: func() string {
				return "InvalidFormat token"
			},
			expectedStatus: 401,
			expectUserID:   false,
		},
		{
			name: "Invalid JWT token",
			setupAuth: func() string {
				return "Bearer invalid.jwt.token"
			},
			expectedStatus: 401,
			expectUserID:   false,
		},
		{
			name: "Expired JWT token",
			setupAuth: func() string {
				userID := primitive.NewObjectID()
				claims := &Claims{
					UserID: userID,
					RegisteredClaims: jwt.RegisteredClaims{
						ExpiresAt: jwt.NewNumericDate(time.Now().Add(-1 * time.Hour)), // Expired
						IssuedAt:  jwt.NewNumericDate(time.Now().Add(-2 * time.Hour)),
						Issuer:    "media-x",
					},
				}
				token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
				tokenString, _ := token.SignedString([]byte(jwtSecret))
				return "Bearer " + tokenString
			},
			expectedStatus: 401,
			expectUserID:   false,
		},
		{
			name: "JWT with wrong secret",
			setupAuth: func() string {
				userID := primitive.NewObjectID()
				claims := &Claims{
					UserID: userID,
					RegisteredClaims: jwt.RegisteredClaims{
						ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
						IssuedAt:  jwt.NewNumericDate(time.Now()),
						Issuer:    "media-x",
					},
				}
				token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
				tokenString, _ := token.SignedString([]byte("wrong-secret"))
				return "Bearer " + tokenString
			},
			expectedStatus: 401,
			expectUserID:   false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Setup router with middleware
			router := gin.New()
			router.Use(AuthMiddleware(jwtSecret))
			
			// Test endpoint that requires authentication
			router.GET("/protected", func(c *gin.Context) {
				userID, exists := GetUserIDFromContext(c)
				if exists && userID != primitive.NilObjectID {
					c.JSON(200, gin.H{"user_id": userID.Hex()})
				} else {
					c.JSON(200, gin.H{"message": "authenticated but no user ID"})
				}
			})

			// Create request
			req, _ := http.NewRequest("GET", "/protected", nil)
			authHeader := tt.setupAuth()
			if authHeader != "" {
				req.Header.Set("Authorization", authHeader)
			}

			// Record response
			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)

			// Assertions
			assert.Equal(t, tt.expectedStatus, w.Code)

			if tt.expectUserID && w.Code == 200 {
				// Verify that user ID was set in context
				assert.Contains(t, w.Body.String(), "user_id")
			}
		})
	}
}

func TestGetUserIDFromContext(t *testing.T) {
	tests := []struct {
		name           string
		setupContext   func(*gin.Context)
		expectUserID   bool
		expectedUserID primitive.ObjectID
	}{
		{
			name: "Valid user ID in context",
			setupContext: func(c *gin.Context) {
				userID := primitive.NewObjectID()
				c.Set("userID", userID)
			},
			expectUserID: true,
		},
		{
			name: "No user ID in context",
			setupContext: func(c *gin.Context) {
				// Don't set anything
			},
			expectUserID: false,
		},
		{
			name: "Invalid user ID type in context",
			setupContext: func(c *gin.Context) {
				c.Set("userID", "invalid-type")
			},
			expectUserID: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Setup Gin context
			gin.SetMode(gin.TestMode)
			w := httptest.NewRecorder()
			c, _ := gin.CreateTestContext(w)

			// Setup context
			tt.setupContext(c)

			// Test function
			userID, exists := GetUserIDFromContext(c)

			// Assertions
			assert.Equal(t, tt.expectUserID, exists)
			if tt.expectUserID {
				assert.NotEqual(t, primitive.NilObjectID, userID)
			} else {
				assert.Equal(t, primitive.NilObjectID, userID)
			}
		})
	}
}

// Benchmark tests
func BenchmarkAuthMiddleware_ValidToken(b *testing.B) {
	gin.SetMode(gin.TestMode)
	jwtSecret := "test-secret-key"

	// Generate a valid token
	userID := primitive.NewObjectID()
	claims := &Claims{
		UserID: userID,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "media-x",
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, _ := token.SignedString([]byte(jwtSecret))

	// Setup router
	router := gin.New()
	router.Use(AuthMiddleware(jwtSecret))
	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "ok"})
	})

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		req, _ := http.NewRequest("GET", "/test", nil)
		req.Header.Set("Authorization", "Bearer "+tokenString)

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)
	}
}

func BenchmarkAuthMiddleware_InvalidToken(b *testing.B) {
	gin.SetMode(gin.TestMode)
	jwtSecret := "test-secret-key"

	// Setup router
	router := gin.New()
	router.Use(AuthMiddleware(jwtSecret))
	router.GET("/test", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "ok"})
	})

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		req, _ := http.NewRequest("GET", "/test", nil)
		req.Header.Set("Authorization", "Bearer invalid.token.here")

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)
	}
}
