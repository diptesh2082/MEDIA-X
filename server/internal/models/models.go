package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Group represents a group chat
type Group struct {
	ID          string    `json:"id" bson:"_id,omitempty"`
	Name        string    `json:"name" bson:"name" validate:"required,min=1,max=100"`
	Description string    `json:"description" bson:"description" validate:"max=500"`
	IsPrivate   bool      `json:"is_private" bson:"is_private"`
	CreatedBy   string    `json:"created_by" bson:"created_by" validate:"required"`
	CreatedAt   time.Time `json:"created_at" bson:"created_at"`
	UpdatedAt   time.Time `json:"updated_at" bson:"updated_at"`
}

// GroupMember represents a member of a group
type GroupMember struct {
	GroupID  string    `json:"group_id" bson:"group_id" validate:"required"`
	UserID   string    `json:"user_id" bson:"user_id" validate:"required"`
	Role     string    `json:"role" bson:"role" validate:"required,oneof=admin member"`
	JoinedAt time.Time `json:"joined_at" bson:"joined_at"`
}

type User struct {
	ID           primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	PhoneNumber  string            `json:"phone_number" bson:"phone_number" validate:"required"`
	CountryCode  string            `json:"country_code" bson:"country_code" validate:"required"`
	Username     string            `json:"username" bson:"username"`
	DisplayName  string            `json:"display_name" bson:"display_name"`
	Email        string            `json:"email" bson:"email"`
	Avatar       string            `json:"avatar" bson:"avatar"`
	Bio          string            `json:"bio" bson:"bio"`
	Status       UserStatus        `json:"status" bson:"status"`
	Language     string            `json:"language" bson:"language" default:"en"`
	IsVerified   bool              `json:"is_verified" bson:"is_verified"`
	LastSeen     time.Time         `json:"last_seen" bson:"last_seen"`
	CreatedAt    time.Time         `json:"created_at" bson:"created_at"`
	UpdatedAt    time.Time         `json:"updated_at" bson:"updated_at"`
	Settings     UserSettings      `json:"settings" bson:"settings"`
	Contacts     []Contact         `json:"contacts" bson:"contacts"`
	BlockedUsers []primitive.ObjectID `json:"blocked_users" bson:"blocked_users"`
}

type UserStatus string

const (
	UserStatusOnline    UserStatus = "online"
	UserStatusOffline   UserStatus = "offline"
	UserStatusAway      UserStatus = "away"
	UserStatusBusy      UserStatus = "busy"
	UserStatusInvisible UserStatus = "invisible"
)

type UserSettings struct {
	PrivacySettings    PrivacySettings    `json:"privacy_settings" bson:"privacy_settings"`
	NotificationSettings NotificationSettings `json:"notification_settings" bson:"notification_settings"`
	ChatSettings       ChatSettings       `json:"chat_settings" bson:"chat_settings"`
}

type PrivacySettings struct {
	ProfilePhotoVisibility string `json:"profile_photo_visibility" bson:"profile_photo_visibility" default:"everyone"`
	LastSeenVisibility     string `json:"last_seen_visibility" bson:"last_seen_visibility" default:"everyone"`
	StatusVisibility       string `json:"status_visibility" bson:"status_visibility" default:"everyone"`
	ReadReceiptsEnabled    bool   `json:"read_receipts_enabled" bson:"read_receipts_enabled" default:"true"`
}

type NotificationSettings struct {
	MessageNotifications bool `json:"message_notifications" bson:"message_notifications" default:"true"`
	GroupNotifications   bool `json:"group_notifications" bson:"group_notifications" default:"true"`
	CallNotifications    bool `json:"call_notifications" bson:"call_notifications" default:"true"`
	SoundEnabled         bool `json:"sound_enabled" bson:"sound_enabled" default:"true"`
	VibrationEnabled     bool `json:"vibration_enabled" bson:"vibration_enabled" default:"true"`
}

type ChatSettings struct {
	EnterToSend          bool   `json:"enter_to_send" bson:"enter_to_send" default:"true"`
	FontSize             string `json:"font_size" bson:"font_size" default:"medium"`
	BackupEnabled        bool   `json:"backup_enabled" bson:"backup_enabled" default:"true"`
	BackupFrequency      string `json:"backup_frequency" bson:"backup_frequency" default:"daily"`
}

type Contact struct {
	UserID      primitive.ObjectID `json:"user_id" bson:"user_id"`
	DisplayName string            `json:"display_name" bson:"display_name"`
	AddedAt     time.Time         `json:"added_at" bson:"added_at"`
}

type Chat struct {
	ID          primitive.ObjectID   `json:"id" bson:"_id,omitempty"`
	Type        ChatType            `json:"type" bson:"type" validate:"required"`
	Name        string              `json:"name" bson:"name"`
	Description string              `json:"description" bson:"description"`
	Avatar      string              `json:"avatar" bson:"avatar"`
	Members     []ChatMember        `json:"members" bson:"members"`
	CreatedBy   primitive.ObjectID   `json:"created_by" bson:"created_by"`
	CreatedAt   time.Time           `json:"created_at" bson:"created_at"`
	UpdatedAt   time.Time           `json:"updated_at" bson:"updated_at"`
	LastMessage *Message            `json:"last_message" bson:"last_message"`
	Settings    ChatSettings        `json:"settings" bson:"settings"`
}

type ChatType string

const (
	ChatTypePrivate ChatType = "private"
	ChatTypeGroup   ChatType = "group"
	ChatTypeChannel ChatType = "channel"
)

type ChatMember struct {
	UserID    primitive.ObjectID `json:"user_id" bson:"user_id"`
	Role      MemberRole        `json:"role" bson:"role"`
	JoinedAt  time.Time         `json:"joined_at" bson:"joined_at"`
	IsActive  bool              `json:"is_active" bson:"is_active"`
	Permissions ChatPermissions `json:"permissions" bson:"permissions"`
}

type MemberRole string

const (
	MemberRoleOwner  MemberRole = "owner"
	MemberRoleAdmin  MemberRole = "admin"
	MemberRoleMember MemberRole = "member"
)

type ChatPermissions struct {
	CanSendMessages   bool `json:"can_send_messages" bson:"can_send_messages" default:"true"`
	CanSendMedia      bool `json:"can_send_media" bson:"can_send_media" default:"true"`
	CanAddMembers     bool `json:"can_add_members" bson:"can_add_members" default:"false"`
	CanRemoveMembers  bool `json:"can_remove_members" bson:"can_remove_members" default:"false"`
	CanChangeSettings bool `json:"can_change_settings" bson:"can_change_settings" default:"false"`
}

type Message struct {
	ID          primitive.ObjectID   `json:"id" bson:"_id,omitempty"`
	ChatID      primitive.ObjectID   `json:"chat_id" bson:"chat_id" validate:"required"`
	SenderID    primitive.ObjectID   `json:"sender_id" bson:"sender_id" validate:"required"`
	Type        MessageType         `json:"type" bson:"type" validate:"required"`
	Content     MessageContent      `json:"content" bson:"content"`
	ReplyTo     *primitive.ObjectID  `json:"reply_to" bson:"reply_to"`
	ForwardedFrom *primitive.ObjectID `json:"forwarded_from" bson:"forwarded_from"`
	Reactions   []MessageReaction   `json:"reactions" bson:"reactions"`
	ReadBy      []MessageReadStatus `json:"read_by" bson:"read_by"`
	EditedAt    *time.Time          `json:"edited_at" bson:"edited_at"`
	CreatedAt   time.Time           `json:"created_at" bson:"created_at"`
	UpdatedAt   time.Time           `json:"updated_at" bson:"updated_at"`
	IsDeleted   bool                `json:"is_deleted" bson:"is_deleted"`
}

type MessageType string

const (
	MessageTypeText     MessageType = "text"
	MessageTypeImage    MessageType = "image"
	MessageTypeVideo    MessageType = "video"
	MessageTypeAudio    MessageType = "audio"
	MessageTypeDocument MessageType = "document"
	MessageTypeLocation MessageType = "location"
	MessageTypeContact  MessageType = "contact"
	MessageTypeSticker  MessageType = "sticker"
	MessageTypeGif      MessageType = "gif"
	MessageTypeSystem   MessageType = "system"
)

type MessageContent struct {
	Text     string           `json:"text,omitempty" bson:"text,omitempty"`
	Media    *MediaContent    `json:"media,omitempty" bson:"media,omitempty"`
	Location *LocationContent `json:"location,omitempty" bson:"location,omitempty"`
	Contact  *ContactContent  `json:"contact,omitempty" bson:"contact,omitempty"`
	Sticker  *StickerContent  `json:"sticker,omitempty" bson:"sticker,omitempty"`
}

type MediaContent struct {
	URL       string `json:"url" bson:"url"`
	Filename  string `json:"filename" bson:"filename"`
	FileSize  int64  `json:"file_size" bson:"file_size"`
	MimeType  string `json:"mime_type" bson:"mime_type"`
	Thumbnail string `json:"thumbnail,omitempty" bson:"thumbnail,omitempty"`
	Duration  int    `json:"duration,omitempty" bson:"duration,omitempty"` // for audio/video
	Width     int    `json:"width,omitempty" bson:"width,omitempty"`       // for images/videos
	Height    int    `json:"height,omitempty" bson:"height,omitempty"`     // for images/videos
}

type LocationContent struct {
	Latitude  float64 `json:"latitude" bson:"latitude"`
	Longitude float64 `json:"longitude" bson:"longitude"`
	Address   string  `json:"address,omitempty" bson:"address,omitempty"`
	Name      string  `json:"name,omitempty" bson:"name,omitempty"`
}

type ContactContent struct {
	Name        string `json:"name" bson:"name"`
	PhoneNumber string `json:"phone_number" bson:"phone_number"`
	UserID      *primitive.ObjectID `json:"user_id,omitempty" bson:"user_id,omitempty"`
}

type StickerContent struct {
	PackID    string `json:"pack_id" bson:"pack_id"`
	StickerID string `json:"sticker_id" bson:"sticker_id"`
	URL       string `json:"url" bson:"url"`
	Emoji     string `json:"emoji,omitempty" bson:"emoji,omitempty"`
}

type MessageReaction struct {
	UserID   primitive.ObjectID `json:"user_id" bson:"user_id"`
	Emoji    string            `json:"emoji" bson:"emoji"`
	AddedAt  time.Time         `json:"added_at" bson:"added_at"`
}

type MessageReadStatus struct {
	UserID primitive.ObjectID `json:"user_id" bson:"user_id"`
	ReadAt time.Time         `json:"read_at" bson:"read_at"`
}

type Story struct {
	ID        primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	UserID    primitive.ObjectID `json:"user_id" bson:"user_id" validate:"required"`
	Type      StoryType         `json:"type" bson:"type" validate:"required"`
	Content   StoryContent      `json:"content" bson:"content"`
	Views     []StoryView       `json:"views" bson:"views"`
	ExpiresAt time.Time         `json:"expires_at" bson:"expires_at"`
	CreatedAt time.Time         `json:"created_at" bson:"created_at"`
	UpdatedAt time.Time         `json:"updated_at" bson:"updated_at"`
}

type StoryType string

const (
	StoryTypeImage StoryType = "image"
	StoryTypeVideo StoryType = "video"
	StoryTypeText  StoryType = "text"
)

type StoryContent struct {
	Text            string        `json:"text,omitempty" bson:"text,omitempty"`
	Media           *MediaContent `json:"media,omitempty" bson:"media,omitempty"`
	BackgroundColor string        `json:"background_color,omitempty" bson:"background_color,omitempty"`
	TextColor       string        `json:"text_color,omitempty" bson:"text_color,omitempty"`
	Font            string        `json:"font,omitempty" bson:"font,omitempty"`
}

type StoryView struct {
	UserID   primitive.ObjectID `json:"user_id" bson:"user_id"`
	ViewedAt time.Time         `json:"viewed_at" bson:"viewed_at"`
}

type Payment struct {
	ID              primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	FromUserID      primitive.ObjectID `json:"from_user_id" bson:"from_user_id"`
	ToUserID        *primitive.ObjectID `json:"to_user_id,omitempty" bson:"to_user_id,omitempty"`
	Amount          int64             `json:"amount" bson:"amount"` // Amount in paisa
	Currency        string            `json:"currency" bson:"currency" default:"INR"`
	Type            PaymentType       `json:"type" bson:"type"`
	Status          PaymentStatus     `json:"status" bson:"status"`
	Description     string            `json:"description" bson:"description"`
	PaymentMethodID string            `json:"payment_method_id" bson:"payment_method_id"`
	TransactionID   string            `json:"transaction_id" bson:"transaction_id"`
	GatewayOrderID  string            `json:"gateway_order_id" bson:"gateway_order_id"`
	CreatedAt       time.Time         `json:"created_at" bson:"created_at"`
	UpdatedAt       time.Time         `json:"updated_at" bson:"updated_at"`
}

type PaymentType string

const (
	PaymentTypeTransfer PaymentType = "transfer"
	PaymentTypeRecharge PaymentType = "recharge"
	PaymentTypeBill     PaymentType = "bill"
	PaymentTypePurchase PaymentType = "purchase"
)

type PaymentStatus string

const (
	PaymentStatusPending   PaymentStatus = "pending"
	PaymentStatusCompleted PaymentStatus = "completed"
	PaymentStatusFailed    PaymentStatus = "failed"
	PaymentStatusCancelled PaymentStatus = "cancelled"
)
