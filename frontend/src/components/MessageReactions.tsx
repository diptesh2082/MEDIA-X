import React, { useState } from 'react'
import './MessageReactions.css'

interface Reaction {
  emoji: string
  count: number
  users: string[]
  reacted: boolean
}

interface MessageReactionsProps {
  messageId: string
  reactions?: Reaction[]
  onReact: (messageId: string, emoji: string) => void
  currentUserId: string
}

const MessageReactions: React.FC<MessageReactionsProps> = ({
  messageId,
  reactions = [],
  onReact,
  currentUserId
}) => {
  const [showQuickReactions, setShowQuickReactions] = useState(false)
  
  const quickReactions = ['❤️', '😂', '😮', '😢', '😡', '👍', '👎']

  const handleReactionClick = (emoji: string) => {
    onReact(messageId, emoji)
    setShowQuickReactions(false)
  }

  const handleQuickReactToggle = () => {
    setShowQuickReactions(!showQuickReactions)
  }

  return (
    <div className="message-reactions-container">
      {/* Existing Reactions */}
      {reactions.length > 0 && (
        <div className="reactions-display">
          {reactions.map((reaction, index) => (
            <button
              key={index}
              className={`reaction-pill ${reaction.reacted ? 'reacted' : ''}`}
              onClick={() => handleReactionClick(reaction.emoji)}
              title={`${reaction.users.join(', ')} reacted with ${reaction.emoji}`}
            >
              <span className="reaction-emoji">{reaction.emoji}</span>
              <span className="reaction-count">{reaction.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Add Reaction Button */}
      <div className="add-reaction-container">
        <button
          className="add-reaction-btn"
          onClick={handleQuickReactToggle}
          title="Add reaction"
        >
          +
        </button>

        {/* Quick Reactions Popup */}
        {showQuickReactions && (
          <div className="quick-reactions-popup">
            {quickReactions.map((emoji, index) => (
              <button
                key={index}
                className="quick-reaction-btn"
                onClick={() => handleReactionClick(emoji)}
                title={`React with ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MessageReactions
