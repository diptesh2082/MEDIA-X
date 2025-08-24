package database

import (
	"context"
	"fmt"
	"time"

	"github.com/media-x/server/internal/config"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type Database struct {
	Client *mongo.Client
	DB     *mongo.Database
}

func New(cfg *config.Config) (*Database, error) {
	ctx, cancel := context.WithTimeout(context.Background(), cfg.Database.ConnectTimeout)
	defer cancel()

	clientOptions := options.Client().
		ApplyURI(cfg.Database.URI).
		SetMaxPoolSize(uint64(cfg.Database.MaxPoolSize)).
		SetMaxConnIdleTime(30 * time.Second).
		SetRetryWrites(true).
		SetRetryReads(true)

	client, err := mongo.Connect(ctx, clientOptions)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to MongoDB: %w", err)
	}

	// Ping the database to verify connection
	if err := client.Ping(ctx, nil); err != nil {
		return nil, fmt.Errorf("failed to ping MongoDB: %w", err)
	}

	db := client.Database(cfg.Database.Name)

	// Create indexes
	if err := createIndexes(ctx, db); err != nil {
		return nil, fmt.Errorf("failed to create indexes: %w", err)
	}

	return &Database{
		Client: client,
		DB:     db,
	}, nil
}

func (d *Database) Close() error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	return d.Client.Disconnect(ctx)
}

func createIndexes(ctx context.Context, db *mongo.Database) error {
	// User indexes
	userCollection := db.Collection("users")
	userIndexes := []mongo.IndexModel{
		{
			Keys:    map[string]int{"phone_number": 1, "country_code": 1},
			Options: options.Index().SetUnique(true),
		},
		{
			Keys:    map[string]int{"username": 1},
			Options: options.Index().SetUnique(true).SetSparse(true),
		},
		{
			Keys: map[string]int{"email": 1},
			Options: options.Index().SetUnique(true).SetSparse(true),
		},
	}
	if _, err := userCollection.Indexes().CreateMany(ctx, userIndexes); err != nil {
		return err
	}

	// Chat indexes
	chatCollection := db.Collection("chats")
	chatIndexes := []mongo.IndexModel{
		{
			Keys: map[string]int{"members.user_id": 1},
		},
		{
			Keys: map[string]int{"created_by": 1},
		},
		{
			Keys: map[string]int{"updated_at": -1},
		},
	}
	if _, err := chatCollection.Indexes().CreateMany(ctx, chatIndexes); err != nil {
		return err
	}

	// Message indexes
	messageCollection := db.Collection("messages")
	messageIndexes := []mongo.IndexModel{
		{
			Keys: map[string]int{"chat_id": 1, "created_at": -1},
		},
		{
			Keys: map[string]int{"sender_id": 1},
		},
		{
			Keys: map[string]int{"created_at": -1},
		},
	}
	if _, err := messageCollection.Indexes().CreateMany(ctx, messageIndexes); err != nil {
		return err
	}

	// Story indexes
	storyCollection := db.Collection("stories")
	storyIndexes := []mongo.IndexModel{
		{
			Keys: map[string]int{"user_id": 1, "created_at": -1},
		},
		{
			Keys: map[string]int{"expires_at": 1},
			Options: options.Index().SetExpireAfterSeconds(0),
		},
	}
	if _, err := storyCollection.Indexes().CreateMany(ctx, storyIndexes); err != nil {
		return err
	}

	// Payment indexes
	paymentCollection := db.Collection("payments")
	paymentIndexes := []mongo.IndexModel{
		{
			Keys: map[string]int{"from_user_id": 1, "created_at": -1},
		},
		{
			Keys: map[string]int{"to_user_id": 1, "created_at": -1},
		},
		{
			Keys: map[string]int{"transaction_id": 1},
			Options: options.Index().SetUnique(true).SetSparse(true),
		},
	}
	if _, err := paymentCollection.Indexes().CreateMany(ctx, paymentIndexes); err != nil {
		return err
	}

	return nil
}
