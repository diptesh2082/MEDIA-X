package models

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

func TestUserModel(t *testing.T) {
	tests := []struct {
		name     string
		user     User
		expected bool
	}{
		{
			name: "Valid user with required fields",
			user: User{
				CountryCode: "+91",
				PhoneNumber: "9876543210",
				DisplayName: "John Doe",
				IsVerified:  true,
			},
			expected: true,
		},
		{
			name: "User with all fields",
			user: User{
				ID:          primitive.NewObjectID(),
				CountryCode: "+91",
				PhoneNumber: "9876543210",
				Username:    "johndoe",
				DisplayName: "John Doe",
				Email:       "john@example.com",
				Avatar:      "https://example.com/avatar.jpg",
				Bio:         "Hello world",
				Status:      UserStatusOnline,
				Language:    "en",
				IsVerified:  true,
				LastSeen:    time.Now(),
				CreatedAt:   time.Now(),
				UpdatedAt:   time.Now(),
			},
			expected: true,
		},
		{
			name: "User with invalid status",
			user: User{
				CountryCode: "+91",
				PhoneNumber: "9876543210",
				DisplayName: "John Doe",
				Status:      UserStatus("invalid"),
			},
			expected: true, // Model doesn't validate status values
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			// Test user model structure
			assert.NotNil(t, tt.user)
			if tt.user.CountryCode != "" {
				assert.True(t, len(tt.user.CountryCode) > 0)
			}
			if tt.user.PhoneNumber != "" {
				assert.True(t, len(tt.user.PhoneNumber) > 0)
			}
		})
	}
}

func TestChatModel(t *testing.T) {
	userID1 := primitive.NewObjectID()
	userID2 := primitive.NewObjectID()

	tests := []struct {
		name string
		chat Chat
	}{
		{
			name: "Valid private chat",
			chat: Chat{
				Type: ChatTypePrivate,
				Members: []ChatMember{
					{UserID: userID1, Role: MemberRoleMember, JoinedAt: time.Now(), IsActive: true},
					{UserID: userID2, Role: MemberRoleMember, JoinedAt: time.Now(), IsActive: true},
				},
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
		{
			name: "Valid group chat",
			chat: Chat{
				Type:        ChatTypeGroup,
				Name:        "Test Group",
				Description: "A test group chat",
				Members: []ChatMember{
					{UserID: userID1, Role: MemberRoleOwner, JoinedAt: time.Now(), IsActive: true},
					{UserID: userID2, Role: MemberRoleMember, JoinedAt: time.Now(), IsActive: true},
				},
				CreatedBy: userID1,
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
		{
			name: "Valid channel",
			chat: Chat{
				Type:        ChatTypeChannel,
				Name:        "Test Channel",
				Description: "A test channel",
				Members: []ChatMember{
					{UserID: userID1, Role: MemberRoleOwner, JoinedAt: time.Now(), IsActive: true},
				},
				CreatedBy: userID1,
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.NotNil(t, tt.chat)
			assert.NotEmpty(t, tt.chat.Type)
			if tt.chat.Type == ChatTypeGroup || tt.chat.Type == ChatTypeChannel {
				assert.NotEmpty(t, tt.chat.Name)
			}
			assert.True(t, len(tt.chat.Members) > 0)
		})
	}
}

func TestMessageModel(t *testing.T) {
	userID := primitive.NewObjectID()
	chatID := primitive.NewObjectID()

	tests := []struct {
		name    string
		message Message
	}{
		{
			name: "Valid text message",
			message: Message{
				ChatID:    chatID,
				SenderID:  userID,
				Type:      MessageTypeText,
				Content:   MessageContent{Text: "Hello, world!"},
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
		{
			name: "Valid image message",
			message: Message{
				ChatID:   chatID,
				SenderID: userID,
				Type:     MessageTypeImage,
				Content: MessageContent{
					Media: &MediaContent{
						URL:      "https://example.com/image.jpg",
						Filename: "image.jpg",
						MimeType: "image/jpeg",
						FileSize: 1024,
					},
				},
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
		{
			name: "Valid location message",
			message: Message{
				ChatID:   chatID,
				SenderID: userID,
				Type:     MessageTypeLocation,
				Content: MessageContent{
					Location: &LocationContent{
						Latitude:  12.9716,
						Longitude: 77.5946,
						Address:   "Bangalore, India",
						Name:      "Bangalore",
					},
				},
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
		{
			name: "Valid contact message",
			message: Message{
				ChatID:   chatID,
				SenderID: userID,
				Type:     MessageTypeContact,
				Content: MessageContent{
					Contact: &ContactContent{
						Name:        "John Doe",
						PhoneNumber: "+919876543210",
					},
				},
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.NotNil(t, tt.message)
			assert.NotEqual(t, primitive.NilObjectID, tt.message.ChatID)
			assert.NotEqual(t, primitive.NilObjectID, tt.message.SenderID)
			assert.NotEmpty(t, tt.message.Type)
		})
	}
}

func TestStoryModel(t *testing.T) {
	userID := primitive.NewObjectID()

	tests := []struct {
		name  string
		story Story
	}{
		{
			name: "Valid text story",
			story: Story{
				UserID: userID,
				Type:   StoryTypeText,
				Content: StoryContent{
					Text:            "Hello world!",
					BackgroundColor: "#ff0000",
					TextColor:       "#ffffff",
					Font:            "Arial",
				},
				ExpiresAt: time.Now().Add(24 * time.Hour),
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
		{
			name: "Valid image story",
			story: Story{
				UserID: userID,
				Type:   StoryTypeImage,
				Content: StoryContent{
					Media: &MediaContent{
						URL:      "https://example.com/story.jpg",
						Filename: "story.jpg",
						MimeType: "image/jpeg",
						FileSize: 2048,
					},
				},
				ExpiresAt: time.Now().Add(24 * time.Hour),
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
		{
			name: "Valid video story",
			story: Story{
				UserID: userID,
				Type:   StoryTypeVideo,
				Content: StoryContent{
					Media: &MediaContent{
						URL:      "https://example.com/story.mp4",
						Filename: "story.mp4",
						MimeType: "video/mp4",
						FileSize: 10240,
						Duration: 30,
					},
				},
				ExpiresAt: time.Now().Add(24 * time.Hour),
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.NotNil(t, tt.story)
			assert.NotEqual(t, primitive.NilObjectID, tt.story.UserID)
			assert.NotEmpty(t, tt.story.Type)
			assert.True(t, tt.story.ExpiresAt.After(time.Now()))
		})
	}
}

func TestPaymentModel(t *testing.T) {
	fromUserID := primitive.NewObjectID()
	toUserID := primitive.NewObjectID()

	tests := []struct {
		name    string
		payment Payment
	}{
		{
			name: "Valid transfer payment",
			payment: Payment{
				FromUserID:      fromUserID,
				ToUserID:        &toUserID,
				Amount:          10000, // 100 INR in paisa
				Currency:        "INR",
				Type:            PaymentTypeTransfer,
				Status:          PaymentStatusPending,
				Description:     "Test transfer",
				PaymentMethodID: "pm_123",
				TransactionID:   "txn_456",
				GatewayOrderID:  "order_789",
				CreatedAt:       time.Now(),
				UpdatedAt:       time.Now(),
			},
		},
		{
			name: "Valid recharge payment",
			payment: Payment{
				FromUserID:      fromUserID,
				Amount:          5000, // 50 INR in paisa
				Currency:        "INR",
				Type:            PaymentTypeRecharge,
				Status:          PaymentStatusCompleted,
				Description:     "Mobile recharge",
				PaymentMethodID: "pm_123",
				TransactionID:   "txn_456",
				GatewayOrderID:  "order_789",
				CreatedAt:       time.Now(),
				UpdatedAt:       time.Now(),
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			assert.NotNil(t, tt.payment)
			assert.NotEqual(t, primitive.NilObjectID, tt.payment.FromUserID)
			assert.True(t, tt.payment.Amount > 0)
			assert.NotEmpty(t, tt.payment.Currency)
			assert.NotEmpty(t, tt.payment.Type)
			assert.NotEmpty(t, tt.payment.Status)
		})
	}
}

// Benchmark tests
func BenchmarkUserModel(b *testing.B) {
	user := User{
		CountryCode: "+91",
		PhoneNumber: "9876543210",
		DisplayName: "John Doe",
		IsVerified:  true,
	}

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_ = user.CountryCode + user.PhoneNumber
	}
}

func BenchmarkMessageModel(b *testing.B) {
	message := Message{
		ChatID:    primitive.NewObjectID(),
		SenderID:  primitive.NewObjectID(),
		Type:      MessageTypeText,
		Content:   MessageContent{Text: "Hello, world!"},
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}

	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		_ = message.Content.Text
	}
}
