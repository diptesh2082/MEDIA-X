import React, { useState, useRef, useEffect } from 'react'
import './EmojiPicker.css'

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void
  disabled?: boolean
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onEmojiSelect, disabled }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [recentEmojis, setRecentEmojis] = useState<string[]>([
    '😀', '😂', '❤️', '👍', '😊'
  ])
  const pickerRef = useRef<HTMLDivElement>(null)

  const emojiCategories = {
    'Recent': recentEmojis,
    'Smileys': ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳'],
    'Hearts': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝'],
    'Gestures': ['👍', '👎', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✋', '🤚', '🖐️', '✌️', '🤞', '🤟', '🤘', '🤙', '👌', '🤏', '👈', '👉', '👆', '🖕', '👇', '☝️', '👋', '🤜', '🤛'],
    'Objects': ['💻', '📱', '⌨️', '🖥️', '🖨️', '📞', '☎️', '📠', '📧', '📮', '📪', '📫', '📬', '📭', '📦', '📄', '📃', '📑', '📊', '📈', '📉', '📜', '📋', '📅', '📆', '🗓️', '📇', '🗃️', '🗄️', '🗂️']
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleEmojiClick = (emoji: string) => {
    onEmojiSelect(emoji)
    
    // Add to recent emojis
    setRecentEmojis(prev => {
      const newRecent = [emoji, ...prev.filter(e => e !== emoji)].slice(0, 8)
      return newRecent
    })
    
    setIsOpen(false)
  }

  return (
    <div className="emoji-picker-container" ref={pickerRef}>
      <button
        type="button"
        className="emoji-trigger"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        title="Add Emoji"
      >
        😊
      </button>
      
      {isOpen && (
        <div className="emoji-picker-popup">
          <div className="emoji-picker-header">
            <span>Pick an emoji</span>
            <button 
              className="emoji-close-btn"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </div>
          
          <div className="emoji-picker-content">
            {Object.entries(emojiCategories).map(([category, emojis]) => (
              <div key={category} className="emoji-category">
                <div className="emoji-category-title">{category}</div>
                <div className="emoji-grid">
                  {emojis.map((emoji, index) => (
                    <button
                      key={`${category}-${index}`}
                      className="emoji-btn"
                      onClick={() => handleEmojiClick(emoji)}
                      title={emoji}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default EmojiPicker
