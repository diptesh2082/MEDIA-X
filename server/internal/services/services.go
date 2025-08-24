package services

import (
	"context"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/media-x/server/internal/config"
	"github.com/media-x/server/internal/models"
	"github.com/media-x/server/internal/repositories"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"golang.org/x/crypto/bcrypt"
)

type AuthService struct {
	userRepo *repositories.UserRepository
	config   *config.Config
}

func NewAuthService(userRepo *repositories.UserRepository, cfg *config.Config) *AuthService {
	return &AuthService{
		userRepo: userRepo,
		config:   cfg,
	}
}

func (s *AuthService) GenerateJWT(userID primitive.ObjectID) (string, error) {
	claims := jwt.MapClaims{
		"user_id": userID.Hex(),
		"exp":     time.Now().Add(s.config.JWT.ExpiresIn).Unix(),
		"iat":     time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(s.config.JWT.Secret))
}

func (s *AuthService) ValidateToken(tokenString string) (primitive.ObjectID, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		return []byte(s.config.JWT.Secret), nil
	})

	if err != nil || !token.Valid {
		return primitive.NilObjectID, errors.New("invalid token")
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return primitive.NilObjectID, errors.New("invalid token claims")
	}

	userIDStr, ok := claims["user_id"].(string)
	if !ok {
		return primitive.NilObjectID, errors.New("invalid user ID in token")
	}

	userID, err := primitive.ObjectIDFromHex(userIDStr)
	if err != nil {
		return primitive.NilObjectID, errors.New("invalid user ID format")
	}

	return userID, nil
}

func (s *AuthService) HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), 14)
	return string(bytes), err
}

func (s *AuthService) CheckPasswordHash(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	return err == nil
}

type UserService struct {
	userRepo *repositories.UserRepository
}

func NewUserService(userRepo *repositories.UserRepository) *UserService {
	return &UserService{
		userRepo: userRepo,
	}
}

func (s *UserService) GetUser(ctx context.Context, userID primitive.ObjectID) (*models.User, error) {
	return s.userRepo.GetByID(ctx, userID)
}

func (s *UserService) SearchUsers(ctx context.Context, query string) ([]*models.User, error) {
	return s.userRepo.Search(ctx, query, 20)
}

type ChatService struct {
	chatRepo *repositories.ChatRepository
	userRepo *repositories.UserRepository
}

func NewChatService(chatRepo *repositories.ChatRepository, userRepo *repositories.UserRepository) *ChatService {
	return &ChatService{
		chatRepo: chatRepo,
		userRepo: userRepo,
	}
}

func (s *ChatService) CreateChat(ctx context.Context, chat *models.Chat) error {
	return s.chatRepo.Create(ctx, chat)
}

func (s *ChatService) GetUserChats(ctx context.Context, userID primitive.ObjectID) ([]*models.Chat, error) {
	return s.chatRepo.GetUserChats(ctx, userID)
}

type MessageService struct {
	messageRepo *repositories.MessageRepository
	chatRepo    *repositories.ChatRepository
	wsHub       interface{} // WebSocket hub interface
}

func NewMessageService(messageRepo *repositories.MessageRepository, chatRepo *repositories.ChatRepository, wsHub interface{}) *MessageService {
	return &MessageService{
		messageRepo: messageRepo,
		chatRepo:    chatRepo,
		wsHub:       wsHub,
	}
}

func (s *MessageService) SendMessage(ctx context.Context, message *models.Message) error {
	return s.messageRepo.Create(ctx, message)
}

func (s *MessageService) GetChatMessages(ctx context.Context, chatID primitive.ObjectID, limit, offset int) ([]*models.Message, error) {
	return s.messageRepo.GetChatMessages(ctx, chatID, limit, offset)
}

type StoryService struct {
	storyRepo *repositories.StoryRepository
}

func NewStoryService(storyRepo *repositories.StoryRepository) *StoryService {
	return &StoryService{
		storyRepo: storyRepo,
	}
}

func (s *StoryService) CreateStory(ctx context.Context, story *models.Story) error {
	return s.storyRepo.Create(ctx, story)
}

func (s *StoryService) GetUserStories(ctx context.Context, userID primitive.ObjectID) ([]*models.Story, error) {
	return s.storyRepo.GetUserStories(ctx, userID)
}

type PaymentService struct {
	config *config.Config
}

func NewPaymentService(cfg *config.Config) *PaymentService {
	return &PaymentService{
		config: cfg,
	}
}

func (s *PaymentService) CreatePaymentOrder(ctx context.Context, amount int64, currency string) (string, error) {
	// Implement Razorpay integration
	return "order_id", nil
}

func (s *PaymentService) VerifyPayment(ctx context.Context, paymentID, orderID, signature string) error {
	// Implement payment verification
	return nil
}
