package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/media-x/server/internal/models"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type GroupHandler struct{}

type CreateGroupRequest struct {
	Name        string   `json:"name" binding:"required,min=1,max=100"`
	Description string   `json:"description" binding:"max=500"`
	MemberIDs   []string `json:"member_ids"`
	IsPrivate   bool     `json:"is_private"`
}

// In-memory storage for demo purposes
var (
	groups      = make(map[string]*models.Group)
	groupMembers = make(map[string][]*models.GroupMember)
	groupCounter = 0
)

func generateGroupID() string {
	groupCounter++
	return primitive.NewObjectID().Hex()
}

func (h *GroupHandler) CreateGroup(c *gin.Context) {
	var req CreateGroupRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Get user ID from context (set by auth middleware)
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	// Create group
	groupID := generateGroupID()
	group := &models.Group{
		ID:          groupID,
		Name:        req.Name,
		Description: req.Description,
		IsPrivate:   req.IsPrivate,
		CreatedBy:   userID,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	// Store group
	groups[groupID] = group

	// Add creator as admin
	members := []*models.GroupMember{
		{
			GroupID:  groupID,
			UserID:   userID,
			Role:     "admin",
			JoinedAt: time.Now(),
		},
	}

	// Add other members
	for _, memberID := range req.MemberIDs {
		if memberID != userID {
			members = append(members, &models.GroupMember{
				GroupID:  groupID,
				UserID:   memberID,
				Role:     "member",
				JoinedAt: time.Now(),
			})
		}
	}

	groupMembers[groupID] = members

	c.JSON(http.StatusCreated, gin.H{
		"message": "Group created successfully",
		"group":   group,
		"members": members,
	})
}

func (h *GroupHandler) GetGroups(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	// Find groups where user is a member
	var userGroups []*models.Group
	for groupID, group := range groups {
		members := groupMembers[groupID]
		for _, member := range members {
			if member.UserID == userID {
				userGroups = append(userGroups, group)
				break
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"groups": userGroups,
	})
}

func (h *GroupHandler) GetGroup(c *gin.Context) {
	groupID := c.Param("id")
	userID := c.GetString("user_id")

	group, exists := groups[groupID]
	if !exists {
		c.JSON(http.StatusNotFound, gin.H{"error": "Group not found"})
		return
	}

	// Check if user is a member
	members := groupMembers[groupID]
	isMember := false
	for _, member := range members {
		if member.UserID == userID {
			isMember = true
			break
		}
	}

	if !isMember {
		c.JSON(http.StatusForbidden, gin.H{"error": "Access denied"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"group":   group,
		"members": members,
	})
}

func (h *GroupHandler) AddMember(c *gin.Context) {
	groupID := c.Param("id")
	userID := c.GetString("user_id")

	var req struct {
		UserID string `json:"user_id" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	_, exists := groups[groupID]
	if !exists {
		c.JSON(http.StatusNotFound, gin.H{"error": "Group not found"})
		return
	}

	// Check if current user is admin
	members := groupMembers[groupID]
	isAdmin := false
	for _, member := range members {
		if member.UserID == userID && member.Role == "admin" {
			isAdmin = true
			break
		}
	}

	if !isAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only admins can add members"})
		return
	}

	// Check if user is already a member
	for _, member := range members {
		if member.UserID == req.UserID {
			c.JSON(http.StatusConflict, gin.H{"error": "User is already a member"})
			return
		}
	}

	// Add member
	newMember := &models.GroupMember{
		GroupID:  groupID,
		UserID:   req.UserID,
		Role:     "member",
		JoinedAt: time.Now(),
	}

	groupMembers[groupID] = append(groupMembers[groupID], newMember)

	c.JSON(http.StatusOK, gin.H{
		"message": "Member added successfully",
		"member":  newMember,
	})
}

func (h *GroupHandler) RemoveMember(c *gin.Context) {
	groupID := c.Param("id")
	memberUserID := c.Param("userId")
	userID := c.GetString("user_id")

	_, exists := groups[groupID]
	if !exists {
		c.JSON(http.StatusNotFound, gin.H{"error": "Group not found"})
		return
	}

	members := groupMembers[groupID]
	
	// Check if current user is admin or removing themselves
	isAdmin := false
	for _, member := range members {
		if member.UserID == userID && member.Role == "admin" {
			isAdmin = true
			break
		}
	}

	if !isAdmin && userID != memberUserID {
		c.JSON(http.StatusForbidden, gin.H{"error": "Permission denied"})
		return
	}

	// Remove member
	var newMembers []*models.GroupMember
	removed := false
	for _, member := range members {
		if member.UserID != memberUserID {
			newMembers = append(newMembers, member)
		} else {
			removed = true
		}
	}

	if !removed {
		c.JSON(http.StatusNotFound, gin.H{"error": "Member not found"})
		return
	}

	groupMembers[groupID] = newMembers

	c.JSON(http.StatusOK, gin.H{
		"message": "Member removed successfully",
	})
}

func (h *GroupHandler) DeleteGroup(c *gin.Context) {
	groupID := c.Param("id")
	userID := c.GetString("user_id")

	group, exists := groups[groupID]
	if !exists {
		c.JSON(http.StatusNotFound, gin.H{"error": "Group not found"})
		return
	}

	// Check if user is the creator or admin
	if group.CreatedBy != userID {
		members := groupMembers[groupID]
		isAdmin := false
		for _, member := range members {
			if member.UserID == userID && member.Role == "admin" {
				isAdmin = true
				break
			}
		}
		if !isAdmin {
			c.JSON(http.StatusForbidden, gin.H{"error": "Only the creator or admin can delete the group"})
			return
		}
	}

	// Delete group and members
	delete(groups, groupID)
	delete(groupMembers, groupID)

	c.JSON(http.StatusOK, gin.H{
		"message": "Group deleted successfully",
	})
}

func (h *GroupHandler) UpdateGroup(c *gin.Context) {
	groupID := c.Param("id")
	userID := c.GetString("user_id")

	var req struct {
		Name        string `json:"name" binding:"omitempty,min=1,max=100"`
		Description string `json:"description" binding:"omitempty,max=500"`
		IsPrivate   *bool  `json:"is_private"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	group, exists := groups[groupID]
	if !exists {
		c.JSON(http.StatusNotFound, gin.H{"error": "Group not found"})
		return
	}

	// Check if user is admin
	members := groupMembers[groupID]
	isAdmin := false
	for _, member := range members {
		if member.UserID == userID && member.Role == "admin" {
			isAdmin = true
			break
		}
	}

	if !isAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only admins can update the group"})
		return
	}

	// Update group fields
	if req.Name != "" {
		group.Name = req.Name
	}
	if req.Description != "" {
		group.Description = req.Description
	}
	if req.IsPrivate != nil {
		group.IsPrivate = *req.IsPrivate
	}
	group.UpdatedAt = time.Now()

	groups[groupID] = group

	c.JSON(http.StatusOK, gin.H{
		"message": "Group updated successfully",
		"group":   group,
	})
}

func (h *GroupHandler) PromoteMember(c *gin.Context) {
	groupID := c.Param("id")
	memberUserID := c.Param("userId")
	userID := c.GetString("user_id")

	_, exists := groups[groupID]
	if !exists {
		c.JSON(http.StatusNotFound, gin.H{"error": "Group not found"})
		return
	}

	members := groupMembers[groupID]
	
	// Check if current user is admin
	isAdmin := false
	for _, member := range members {
		if member.UserID == userID && member.Role == "admin" {
			isAdmin = true
			break
		}
	}

	if !isAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only admins can promote members"})
		return
	}

	// Find and promote the member
	promoted := false
	for _, member := range members {
		if member.UserID == memberUserID {
			if member.Role == "admin" {
				c.JSON(http.StatusConflict, gin.H{"error": "User is already an admin"})
				return
			}
			member.Role = "admin"
			promoted = true
			break
		}
	}

	if !promoted {
		c.JSON(http.StatusNotFound, gin.H{"error": "Member not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Member promoted successfully",
	})
}
