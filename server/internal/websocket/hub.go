package websocket

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all origins in development
	},
}

type Hub struct {
	clients    map[*Client]bool
	broadcast  chan []byte
	register   chan *Client
	unregister chan *Client
	mutex      sync.RWMutex
	userConns  map[primitive.ObjectID]*Client
}

type Client struct {
	hub    *Hub
	conn   *websocket.Conn
	send   chan []byte
	userID primitive.ObjectID
}

type Message struct {
	Type    string      `json:"type"`
	Payload interface{} `json:"payload"`
}

func NewHub() *Hub {
	return &Hub{
		clients:    make(map[*Client]bool),
		broadcast:  make(chan []byte),
		register:   make(chan *Client),
		unregister: make(chan *Client),
		userConns:  make(map[primitive.ObjectID]*Client),
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.register:
			h.mutex.Lock()
			h.clients[client] = true
			h.userConns[client.userID] = client
			h.mutex.Unlock()
			log.Printf("Client connected: %s", client.userID.Hex())

		case client := <-h.unregister:
			h.mutex.Lock()
			if _, ok := h.clients[client]; ok {
				delete(h.clients, client)
				delete(h.userConns, client.userID)
				close(client.send)
			}
			h.mutex.Unlock()
			log.Printf("Client disconnected: %s", client.userID.Hex())

		case message := <-h.broadcast:
			h.mutex.RLock()
			for client := range h.clients {
				select {
				case client.send <- message:
				default:
					close(client.send)
					delete(h.clients, client)
					delete(h.userConns, client.userID)
				}
			}
			h.mutex.RUnlock()
		}
	}
}

func (h *Hub) SendToUser(userID primitive.ObjectID, message []byte) {
	h.mutex.RLock()
	client, exists := h.userConns[userID]
	h.mutex.RUnlock()

	if exists {
		select {
		case client.send <- message:
		default:
			h.mutex.Lock()
			close(client.send)
			delete(h.clients, client)
			delete(h.userConns, userID)
			h.mutex.Unlock()
		}
	}
}

func (h *Hub) BroadcastToUsers(userIDs []primitive.ObjectID, message []byte) {
	h.mutex.RLock()
	defer h.mutex.RUnlock()

	for _, userID := range userIDs {
		if client, exists := h.userConns[userID]; exists {
			select {
			case client.send <- message:
			default:
				close(client.send)
				delete(h.clients, client)
				delete(h.userConns, userID)
			}
		}
	}
}

func (h *Hub) HandleWebSocket(c *gin.Context, userID primitive.ObjectID) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Printf("WebSocket upgrade error: %v", err)
		return
	}

	client := &Client{
		hub:    h,
		conn:   conn,
		send:   make(chan []byte, 256),
		userID: userID,
	}

	client.hub.register <- client

	go client.writePump()
	go client.readPump()
}

func (c *Client) readPump() {
	defer func() {
		c.hub.unregister <- c
		c.conn.Close()
	}()

	for {
		_, messageBytes, err := c.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("WebSocket error: %v", err)
			}
			break
		}

		var msg Message
		if err := json.Unmarshal(messageBytes, &msg); err != nil {
			log.Printf("JSON unmarshal error: %v", err)
			continue
		}

		// Handle different message types
		switch msg.Type {
		case "typing":
			// Handle typing indicator
			c.handleTyping(msg.Payload)
		case "read_receipt":
			// Handle read receipts
			c.handleReadReceipt(msg.Payload)
		case "presence":
			// Handle presence updates
			c.handlePresence(msg.Payload)
		}
	}
}

func (c *Client) writePump() {
	defer c.conn.Close()

	for {
		select {
		case message, ok := <-c.send:
			if !ok {
				c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			c.conn.WriteMessage(websocket.TextMessage, message)
		}
	}
}

func (c *Client) handleTyping(payload interface{}) {
	// Implement typing indicator logic
	log.Printf("Typing indicator from user %s", c.userID.Hex())
}

func (c *Client) handleReadReceipt(payload interface{}) {
	// Implement read receipt logic
	log.Printf("Read receipt from user %s", c.userID.Hex())
}

func (c *Client) handlePresence(payload interface{}) {
	// Implement presence update logic
	log.Printf("Presence update from user %s", c.userID.Hex())
}
