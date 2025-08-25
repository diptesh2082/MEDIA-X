import React, { useState, useEffect } from 'react'
import { useChatStore } from '../store/chatStore'
import './GroupManager.css'

interface Group {
  id: string
  name: string
  description: string
  is_private: boolean
  created_by: string
  created_at: string
  updated_at: string
  member_count: number
  user_role: string
  members?: GroupMember[]
}

interface GroupMember {
  user_id: string
  username: string
  role: string
  joined_at: string
  is_online: boolean
}

interface GroupManagerProps {
  onClose: () => void
  onGroupCreated?: (group: Group) => void
}

const GroupManager: React.FC<GroupManagerProps> = ({ onClose, onGroupCreated }) => {
  const [groups, setGroups] = useState<Group[]>([])
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Create group form state
  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    is_private: false,
    member_ids: [] as string[]
  })

  // Member management state
  const [newMemberPhone, setNewMemberPhone] = useState('')
  const [memberAction, setMemberAction] = useState<'add' | 'remove' | null>(null)

  useEffect(() => {
    loadGroups()
  }, [])

  const loadGroups = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/v1/groups', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (response.ok) {
        const groupsData = await response.json()
        setGroups(groupsData)
      } else {
        throw new Error('Failed to load groups')
      }
    } catch (error) {
      console.error('Error loading groups:', error)
      setError('Failed to load groups')
    } finally {
      setLoading(false)
    }
  }

  const loadGroupDetails = async (groupId: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/v1/groups/${groupId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (response.ok) {
        const groupData = await response.json()
        setSelectedGroup(groupData)
      } else {
        throw new Error('Failed to load group details')
      }
    } catch (error) {
      console.error('Error loading group details:', error)
      setError('Failed to load group details')
    } finally {
      setLoading(false)
    }
  }

  const createGroup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGroup.name.trim()) return

    try {
      setLoading(true)
      const response = await fetch('/api/v1/groups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newGroup)
      })

      if (response.ok) {
        const createdGroup = await response.json()
        setGroups([...groups, createdGroup])
        setNewGroup({ name: '', description: '', is_private: false, member_ids: [] })
        setShowCreateForm(false)
        onGroupCreated?.(createdGroup)
        setError('')
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create group')
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const updateGroup = async (groupId: string, updates: Partial<Group>) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/v1/groups/${groupId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(updates)
      })

      if (response.ok) {
        const updatedGroup = await response.json()
        setGroups(groups.map(g => g.id === groupId ? updatedGroup : g))
        if (selectedGroup?.id === groupId) {
          setSelectedGroup(updatedGroup)
        }
        setError('')
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update group')
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const addMember = async (groupId: string, userPhone: string) => {
    try {
      setLoading(true)
      // For demo, we'll use the phone number as user ID
      const response = await fetch(`/api/v1/groups/${groupId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ user_id: userPhone })
      })

      if (response.ok) {
        await loadGroupDetails(groupId)
        setNewMemberPhone('')
        setMemberAction(null)
        setError('')
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to add member')
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const removeMember = async (groupId: string, userId: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/v1/groups/${groupId}/members/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (response.ok) {
        await loadGroupDetails(groupId)
        setError('')
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to remove member')
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const promoteMember = async (groupId: string, userId: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/v1/groups/${groupId}/members/${userId}/promote`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (response.ok) {
        await loadGroupDetails(groupId)
        setError('')
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to promote member')
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const deleteGroup = async (groupId: string) => {
    if (!confirm('Are you sure you want to delete this group? This action cannot be undone.')) {
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/v1/groups/${groupId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (response.ok) {
        setGroups(groups.filter(g => g.id !== groupId))
        setSelectedGroup(null)
        setError('')
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete group')
      }
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="group-manager-overlay">
      <div className="group-manager">
        <div className="group-manager-header">
          <h2>👥 Group Management</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {error && (
          <div className="error-message">
            <span>⚠️ {error}</span>
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        <div className="group-manager-content">
          {/* Group List Sidebar */}
          <div className="group-list-sidebar">
            <div className="sidebar-header">
              <h3>My Groups</h3>
              <button 
                className="create-group-btn"
                onClick={() => setShowCreateForm(true)}
              >
                + New Group
              </button>
            </div>

            {loading && groups.length === 0 ? (
              <div className="loading">Loading groups...</div>
            ) : (
              <div className="group-list">
                {groups.map(group => (
                  <div 
                    key={group.id}
                    className={`group-item ${selectedGroup?.id === group.id ? 'selected' : ''}`}
                    onClick={() => loadGroupDetails(group.id)}
                  >
                    <div className="group-icon">
                      {group.is_private ? '🔒' : '👥'}
                    </div>
                    <div className="group-info">
                      <div className="group-name">{group.name}</div>
                      <div className="group-meta">
                        {group.member_count} members • {group.user_role}
                      </div>
                    </div>
                  </div>
                ))}
                {groups.length === 0 && !loading && (
                  <div className="empty-state">
                    <span>📭</span>
                    <p>No groups yet</p>
                    <p>Create your first group to get started!</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Group Details Panel */}
          <div className="group-details-panel">
            {showCreateForm ? (
              <div className="create-group-form">
                <h3>Create New Group</h3>
                <form onSubmit={createGroup}>
                  <div className="form-group">
                    <label>Group Name</label>
                    <input
                      type="text"
                      value={newGroup.name}
                      onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                      placeholder="Enter group name"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Description (Optional)</label>
                    <textarea
                      value={newGroup.description}
                      onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                      placeholder="Describe your group"
                      rows={3}
                    />
                  </div>

                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={newGroup.is_private}
                        onChange={(e) => setNewGroup({ ...newGroup, is_private: e.target.checked })}
                      />
                      <span>Make this group private</span>
                    </label>
                  </div>

                  <div className="form-actions">
                    <button type="button" onClick={() => setShowCreateForm(false)}>
                      Cancel
                    </button>
                    <button type="submit" disabled={loading}>
                      {loading ? 'Creating...' : 'Create Group'}
                    </button>
                  </div>
                </form>
              </div>
            ) : selectedGroup ? (
              <div className="group-details">
                <div className="group-header">
                  <div className="group-title">
                    <h3>{selectedGroup.name}</h3>
                    <span className="group-privacy">
                      {selectedGroup.is_private ? '🔒 Private' : '🌍 Public'}
                    </span>
                  </div>
                  {selectedGroup.user_role === 'admin' && (
                    <div className="group-actions">
                      <button 
                        className="edit-btn"
                        onClick={() => {
                          const newName = prompt('Enter new group name:', selectedGroup.name)
                          if (newName && newName !== selectedGroup.name) {
                            updateGroup(selectedGroup.id, { name: newName })
                          }
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        className="delete-btn"
                        onClick={() => deleteGroup(selectedGroup.id)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  )}
                </div>

                {selectedGroup.description && (
                  <div className="group-description">
                    <p>{selectedGroup.description}</p>
                  </div>
                )}

                <div className="group-stats">
                  <div className="stat">
                    <span className="stat-label">Members</span>
                    <span className="stat-value">{selectedGroup.member_count}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Your Role</span>
                    <span className="stat-value">{selectedGroup.user_role}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Created</span>
                    <span className="stat-value">{formatDate(selectedGroup.created_at)}</span>
                  </div>
                </div>

                {/* Members Section */}
                <div className="members-section">
                  <div className="members-header">
                    <h4>Members ({selectedGroup.members?.length || 0})</h4>
                    {selectedGroup.user_role === 'admin' && (
                      <button 
                        className="add-member-btn"
                        onClick={() => setMemberAction('add')}
                      >
                        + Add Member
                      </button>
                    )}
                  </div>

                  {memberAction === 'add' && (
                    <div className="add-member-form">
                      <input
                        type="text"
                        value={newMemberPhone}
                        onChange={(e) => setNewMemberPhone(e.target.value)}
                        placeholder="Enter phone number"
                      />
                      <button 
                        onClick={() => addMember(selectedGroup.id, newMemberPhone)}
                        disabled={!newMemberPhone.trim() || loading}
                      >
                        Add
                      </button>
                      <button onClick={() => setMemberAction(null)}>Cancel</button>
                    </div>
                  )}

                  <div className="members-list">
                    {selectedGroup.members?.map(member => (
                      <div key={member.user_id} className="member-item">
                        <div className="member-info">
                          <div className="member-avatar">
                            {member.username.charAt(0).toUpperCase()}
                          </div>
                          <div className="member-details">
                            <div className="member-name">{member.username}</div>
                            <div className="member-meta">
                              <span className={`role ${member.role}`}>{member.role}</span>
                              <span className={`status ${member.is_online ? 'online' : 'offline'}`}>
                                {member.is_online ? '🟢 Online' : '⚫ Offline'}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {selectedGroup.user_role === 'admin' && member.role !== 'admin' && (
                          <div className="member-actions">
                            <button 
                              onClick={() => promoteMember(selectedGroup.id, member.user_id)}
                              className="promote-btn"
                              title="Promote to Admin"
                            >
                              ⬆️
                            </button>
                            <button 
                              onClick={() => removeMember(selectedGroup.id, member.user_id)}
                              className="remove-btn"
                              title="Remove Member"
                            >
                              🗑️
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-selection">
                <span>👥</span>
                <h3>Select a Group</h3>
                <p>Choose a group from the sidebar to view details and manage members</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default GroupManager
