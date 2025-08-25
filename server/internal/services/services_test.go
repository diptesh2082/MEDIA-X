package services

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/mock"
	"go.mongodb.org/mongo-driver/bson/primitive"

	"github.com/media-x/server/internal/config"
	"github.com/media-x/server/internal/models"
)

// Mock repositories for testing
type MockUserRepository struct {
	mock.Mock
}

func (m *MockUserRepository) Create(ctx context.Context, user *models.User) error {
	args := m.Called(ctx, user)
	return args.Error(0)
}

func (m *MockUserRepository) GetByPhoneNumber(ctx context.Context, phoneNumber, countryCode string) (*models.User, error) {
	args := m.Called(ctx, phoneNumber, countryCode)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*models.User), args.Error(1)
}

func (m *MockUserRepository) GetByID(ctx context.Context, userID primitive.ObjectID) (*models.User, error) {
	args := m.Called(ctx, userID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*models.User), args.Error(1)
}

func (m *MockUserRepository) Update(ctx context.Context, userID primitive.ObjectID, update interface{}) error {
	args := m.Called(ctx, userID, update)
	return args.Error(0)
}

func (m *MockUserRepository) Search(ctx context.Context, query string, limit int) ([]*models.User, error) {
	args := m.Called(ctx, query, limit)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*models.User), args.Error(1)
}

type MockChatRepository struct {
	mock.Mock
}

func (m *MockChatRepository) Create(ctx context.Context, chat *models.Chat) error {
	args := m.Called(ctx, chat)
	return args.Error(0)
}

func (m *MockChatRepository) GetByID(ctx context.Context, chatID primitive.ObjectID) (*models.Chat, error) {
	args := m.Called(ctx, chatID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).(*models.Chat), args.Error(1)
}

func (m *MockChatRepository) GetUserChats(ctx context.Context, userID primitive.ObjectID) ([]*models.Chat, error) {
	args := m.Called(ctx, userID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*models.Chat), args.Error(1)
}

type MockMessageRepository struct {
	mock.Mock
}

func (m *MockMessageRepository) Create(ctx context.Context, message *models.Message) error {
	args := m.Called(ctx, message)
	return args.Error(0)
}

func (m *MockMessageRepository) GetChatMessages(ctx context.Context, chatID primitive.ObjectID, limit, offset int) ([]*models.Message, error) {
	args := m.Called(ctx, chatID, limit, offset)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*models.Message), args.Error(1)
}

type MockStoryRepository struct {
	mock.Mock
}

func (m *MockStoryRepository) Create(ctx context.Context, story *models.Story) error {
	args := m.Called(ctx, story)
	return args.Error(0)
}

func (m *MockStoryRepository) GetUserStories(ctx context.Context, userID primitive.ObjectID) ([]*models.Story, error) {
	args := m.Called(ctx, userID)
	if args.Get(0) == nil {
		return nil, args.Error(1)
	}
	return args.Get(0).([]*models.Story), args.Error(1)
}

// Tests for AuthService
func TestAuthService_GenerateJWT(t *testing.T) {
	mockUserRepo := new(MockUserRepository)
	cfg := &config.Config{
		JWT: config.JWTConfig{
			Secret:    "test-secret",
			ExpiresIn: 24 * time.Hour,
		},
	}
	service := NewAuthService(mockUserRepo, cfg)

	userID := primitive.NewObjectID()

	token, err := service.GenerateJWT(userID)

	assert.NoError(t, err)
	assert.NotEmpty(t, token)
}

func TestAuthService_ValidateToken(t *testing.T) {
	mockUserRepo := new(MockUserRepository)
	cfg := &config.Config{
		JWT: config.JWTConfig{
			Secret:    "test-secret",
			ExpiresIn: 24 * time.Hour,
		},
	}
	service := NewAuthService(mockUserRepo, cfg)

	userID := primitive.NewObjectID()

	// Generate a valid token
	token, err := service.GenerateJWT(userID)
	assert.NoError(t, err)

	// Validate the token
	validatedUserID, err := service.ValidateToken(token)
	assert.NoError(t, err)
	assert.Equal(t, userID, validatedUserID)

	// Test with invalid token
	_, err = service.ValidateToken("invalid.token.here")
	assert.Error(t, err)
}

func TestAuthService_HashPassword(t *testing.T) {
	mockUserRepo := new(MockUserRepository)
	cfg := &config.Config{}
	service := NewAuthService(mockUserRepo, cfg)

	password := "testpassword123"
	hash, err := service.HashPassword(password)

	assert.NoError(t, err)
	assert.NotEmpty(t, hash)
	assert.NotEqual(t, password, hash)

	// Test password verification
	isValid := service.CheckPasswordHash(password, hash)
	assert.True(t, isValid)

	// Test with wrong password
	isValid = service.CheckPasswordHash("wrongpassword", hash)
	assert.False(t, isValid)
}

// Tests for UserService
func TestUserService_GetUser(t *testing.T) {
	mockUserRepo := new(MockUserRepository)
	service := NewUserService(mockUserRepo)

	userID := primitive.NewObjectID()
	expectedUser := &models.User{
		ID:          userID,
		CountryCode: "+91",
		PhoneNumber: "9876543210",
		DisplayName: "John Doe",
		IsVerified:  true,
	}

	tests := []struct {
		name          string
		userID        primitive.ObjectID
		setupMock     func()
		expectedUser  *models.User
		expectedError bool
	}{
		{
			name:   "Successfully get user",
			userID: userID,
			setupMock: func() {
				mockUserRepo.On("GetByID", mock.Anything, userID).Return(expectedUser, nil)
			},
			expectedUser:  expectedUser,
			expectedError: false,
		},
		{
			name:   "User not found",
			userID: userID,
			setupMock: func() {
				mockUserRepo.On("GetByID", mock.Anything, userID).Return(nil, errors.New("not found"))
			},
			expectedUser:  nil,
			expectedError: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			mockUserRepo.ExpectedCalls = nil // Reset mock
			tt.setupMock()

			user, err := service.GetUser(context.Background(), tt.userID)

			if tt.expectedError {
				assert.Error(t, err)
				assert.Nil(t, user)
			} else {
				assert.NoError(t, err)
				assert.Equal(t, tt.expectedUser, user)
			}

			mockUserRepo.AssertExpectations(t)
		})
	}
}

func TestUserService_SearchUsers(t *testing.T) {
	mockUserRepo := new(MockUserRepository)
	service := NewUserService(mockUserRepo)

	expectedUsers := []*models.User{
		{
			ID:          primitive.NewObjectID(),
			CountryCode: "+91",
			PhoneNumber: "9876543210",
			DisplayName: "John Doe",
			Username:    "johndoe",
		},
		{
			ID:          primitive.NewObjectID(),
			CountryCode: "+91",
			PhoneNumber: "9876543211",
			DisplayName: "Jane Doe",
			Username:    "janedoe",
		},
	}

	mockUserRepo.On("Search", mock.Anything, "john", 20).Return(expectedUsers, nil)

	users, err := service.SearchUsers(context.Background(), "john")

	assert.NoError(t, err)
	assert.Equal(t, expectedUsers, users)
	mockUserRepo.AssertExpectations(t)
}

// Tests for ChatService
func TestChatService_CreateChat(t *testing.T) {
	mockChatRepo := new(MockChatRepository)
	mockUserRepo := new(MockUserRepository)
	service := NewChatService(mockChatRepo, mockUserRepo)

	userID1 := primitive.NewObjectID()
	userID2 := primitive.NewObjectID()

	chat := &models.Chat{
		Type: models.ChatTypePrivate,
		Members: []models.ChatMember{
			{UserID: userID1, Role: models.MemberRoleMember, JoinedAt: time.Now(), IsActive: true},
			{UserID: userID2, Role: models.MemberRoleMember, JoinedAt: time.Now(), IsActive: true},
		},
	}

	mockChatRepo.On("Create", mock.Anything, chat).Return(nil)

	err := service.CreateChat(context.Background(), chat)

	assert.NoError(t, err)
	mockChatRepo.AssertExpectations(t)
}

func TestChatService_GetUserChats(t *testing.T) {
	mockChatRepo := new(MockChatRepository)
	mockUserRepo := new(MockUserRepository)
	service := NewChatService(mockChatRepo, mockUserRepo)

	userID := primitive.NewObjectID()
	expectedChats := []*models.Chat{
		{
			ID:   primitive.NewObjectID(),
			Type: models.ChatTypePrivate,
			Members: []models.ChatMember{
				{UserID: userID, Role: models.MemberRoleMember, IsActive: true},
			},
		},
	}

	mockChatRepo.On("GetUserChats", mock.Anything, userID).Return(expectedChats, nil)

	chats, err := service.GetUserChats(context.Background(), userID)

	assert.NoError(t, err)
	assert.Equal(t, expectedChats, chats)
	mockChatRepo.AssertExpectations(t)
}

// Tests for MessageService
func TestMessageService_SendMessage(t *testing.T) {
	mockMsgRepo := new(MockMessageRepository)
	mockChatRepo := new(MockChatRepository)
	service := NewMessageService(mockMsgRepo, mockChatRepo, nil)

	message := &models.Message{
		ChatID:   primitive.NewObjectID(),
		SenderID: primitive.NewObjectID(),
		Type:     models.MessageTypeText,
		Content:  models.MessageContent{Text: "Hello, world!"},
	}

	mockMsgRepo.On("Create", mock.Anything, message).Return(nil)

	err := service.SendMessage(context.Background(), message)

	assert.NoError(t, err)
	mockMsgRepo.AssertExpectations(t)
}

func TestMessageService_GetChatMessages(t *testing.T) {
	mockMsgRepo := new(MockMessageRepository)
	mockChatRepo := new(MockChatRepository)
	service := NewMessageService(mockMsgRepo, mockChatRepo, nil)

	chatID := primitive.NewObjectID()
	expectedMessages := []*models.Message{
		{
			ID:       primitive.NewObjectID(),
			ChatID:   chatID,
			SenderID: primitive.NewObjectID(),
			Type:     models.MessageTypeText,
			Content:  models.MessageContent{Text: "Hello"},
		},
	}

	mockMsgRepo.On("GetChatMessages", mock.Anything, chatID, 50, 0).Return(expectedMessages, nil)

	messages, err := service.GetChatMessages(context.Background(), chatID, 50, 0)

	assert.NoError(t, err)
	assert.Equal(t, expectedMessages, messages)
	mockMsgRepo.AssertExpectations(t)
}

// Tests for StoryService
func TestStoryService_CreateStory(t *testing.T) {
	mockStoryRepo := new(MockStoryRepository)
	service := NewStoryService(mockStoryRepo)

	story := &models.Story{
		UserID: primitive.NewObjectID(),
		Type:   models.StoryTypeText,
		Content: models.StoryContent{
			Text:            "My story",
			BackgroundColor: "#ff0000",
		},
	}

	mockStoryRepo.On("Create", mock.Anything, story).Return(nil)

	err := service.CreateStory(context.Background(), story)

	assert.NoError(t, err)
	mockStoryRepo.AssertExpectations(t)
}

func TestStoryService_GetUserStories(t *testing.T) {
	mockStoryRepo := new(MockStoryRepository)
	service := NewStoryService(mockStoryRepo)

	userID := primitive.NewObjectID()
	expectedStories := []*models.Story{
		{
			ID:     primitive.NewObjectID(),
			UserID: userID,
			Type:   models.StoryTypeText,
			Content: models.StoryContent{
				Text: "My story",
			},
		},
	}

	mockStoryRepo.On("GetUserStories", mock.Anything, userID).Return(expectedStories, nil)

	stories, err := service.GetUserStories(context.Background(), userID)

	assert.NoError(t, err)
	assert.Equal(t, expectedStories, stories)
	mockStoryRepo.AssertExpectations(t)
}

// Tests for PaymentService
func TestPaymentService_CreatePaymentOrder(t *testing.T) {
	cfg := &config.Config{}
	service := NewPaymentService(cfg)

	orderID, err := service.CreatePaymentOrder(context.Background(), 10000, "INR")

	assert.NoError(t, err)
	assert.NotEmpty(t, orderID)
}

func TestPaymentService_VerifyPayment(t *testing.T) {
	cfg := &config.Config{}
	service := NewPaymentService(cfg)

	err := service.VerifyPayment(context.Background(), "payment_id", "order_id", "signature")

	assert.NoError(t, err)
}

// Benchmark tests
func BenchmarkAuthService_GenerateJWT(b *testing.B) {
	mockUserRepo := new(MockUserRepository)
	cfg := &config.Config{
		JWT: config.JWTConfig{
			Secret:    "test-secret",
			ExpiresIn: 24 * time.Hour,
		},
	}
	service := NewAuthService(mockUserRepo, cfg)
	userID := primitive.NewObjectID()

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_, _ = service.GenerateJWT(userID)
	}
}

func BenchmarkUserService_GetUser(b *testing.B) {
	mockUserRepo := new(MockUserRepository)
	service := NewUserService(mockUserRepo)

	userID := primitive.NewObjectID()
	user := &models.User{
		ID:          userID,
		CountryCode: "+91",
		PhoneNumber: "9876543210",
		DisplayName: "John Doe",
		IsVerified:  true,
	}

	mockUserRepo.On("GetByID", mock.Anything, userID).Return(user, nil)

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_, _ = service.GetUser(context.Background(), userID)
	}
}
