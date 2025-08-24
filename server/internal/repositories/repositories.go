package repositories

import (
	"context"
	"time"

	"github.com/media-x/server/internal/database"
	"github.com/media-x/server/internal/models"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

type UserRepository struct {
	collection *mongo.Collection
}

func NewUserRepository(db *database.Database) *UserRepository {
	return &UserRepository{
		collection: db.DB.Collection("users"),
	}
}

func (r *UserRepository) Create(ctx context.Context, user *models.User) error {
	user.ID = primitive.NewObjectID()
	user.CreatedAt = time.Now()
	user.UpdatedAt = time.Now()
	
	_, err := r.collection.InsertOne(ctx, user)
	return err
}

func (r *UserRepository) GetByPhoneNumber(ctx context.Context, phoneNumber, countryCode string) (*models.User, error) {
	var user models.User
	filter := bson.M{"phone_number": phoneNumber, "country_code": countryCode}
	err := r.collection.FindOne(ctx, filter).Decode(&user)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *UserRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.User, error) {
	var user models.User
	err := r.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&user)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *UserRepository) Update(ctx context.Context, id primitive.ObjectID, update bson.M) error {
	update["updated_at"] = time.Now()
	_, err := r.collection.UpdateOne(ctx, bson.M{"_id": id}, bson.M{"$set": update})
	return err
}

func (r *UserRepository) Search(ctx context.Context, query string, limit int) ([]*models.User, error) {
	filter := bson.M{
		"$or": []bson.M{
			{"username": bson.M{"$regex": query, "$options": "i"}},
			{"display_name": bson.M{"$regex": query, "$options": "i"}},
			{"phone_number": bson.M{"$regex": query, "$options": "i"}},
		},
	}
	
	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	
	var users []*models.User
	if err := cursor.All(ctx, &users); err != nil {
		return nil, err
	}
	
	return users, nil
}

type ChatRepository struct {
	collection *mongo.Collection
}

func NewChatRepository(db *database.Database) *ChatRepository {
	return &ChatRepository{
		collection: db.DB.Collection("chats"),
	}
}

func (r *ChatRepository) Create(ctx context.Context, chat *models.Chat) error {
	chat.ID = primitive.NewObjectID()
	chat.CreatedAt = time.Now()
	chat.UpdatedAt = time.Now()
	
	_, err := r.collection.InsertOne(ctx, chat)
	return err
}

func (r *ChatRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.Chat, error) {
	var chat models.Chat
	err := r.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&chat)
	if err != nil {
		return nil, err
	}
	return &chat, nil
}

func (r *ChatRepository) GetUserChats(ctx context.Context, userID primitive.ObjectID) ([]*models.Chat, error) {
	filter := bson.M{"members.user_id": userID, "members.is_active": true}
	
	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	
	var chats []*models.Chat
	if err := cursor.All(ctx, &chats); err != nil {
		return nil, err
	}
	
	return chats, nil
}

type MessageRepository struct {
	collection *mongo.Collection
}

func NewMessageRepository(db *database.Database) *MessageRepository {
	return &MessageRepository{
		collection: db.DB.Collection("messages"),
	}
}

func (r *MessageRepository) Create(ctx context.Context, message *models.Message) error {
	message.ID = primitive.NewObjectID()
	message.CreatedAt = time.Now()
	message.UpdatedAt = time.Now()
	
	_, err := r.collection.InsertOne(ctx, message)
	return err
}

func (r *MessageRepository) GetChatMessages(ctx context.Context, chatID primitive.ObjectID, limit int, offset int) ([]*models.Message, error) {
	filter := bson.M{"chat_id": chatID, "is_deleted": false}
	
	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	
	var messages []*models.Message
	if err := cursor.All(ctx, &messages); err != nil {
		return nil, err
	}
	
	return messages, nil
}

type StoryRepository struct {
	collection *mongo.Collection
}

func NewStoryRepository(db *database.Database) *StoryRepository {
	return &StoryRepository{
		collection: db.DB.Collection("stories"),
	}
}

func (r *StoryRepository) Create(ctx context.Context, story *models.Story) error {
	story.ID = primitive.NewObjectID()
	story.CreatedAt = time.Now()
	story.UpdatedAt = time.Now()
	story.ExpiresAt = time.Now().Add(24 * time.Hour) // Stories expire in 24 hours
	
	_, err := r.collection.InsertOne(ctx, story)
	return err
}

func (r *StoryRepository) GetUserStories(ctx context.Context, userID primitive.ObjectID) ([]*models.Story, error) {
	filter := bson.M{
		"user_id": userID,
		"expires_at": bson.M{"$gt": time.Now()},
	}
	
	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	
	var stories []*models.Story
	if err := cursor.All(ctx, &stories); err != nil {
		return nil, err
	}
	
	return stories, nil
}
