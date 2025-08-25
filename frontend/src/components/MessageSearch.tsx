import React, { useState, useEffect, useRef } from 'react'
import { useChatStore } from '../store/chatStore'
import './MessageSearch.css'

interface SearchResult {
  messageId: string
  chatId: string
  chatName: string
  content: string
  timestamp: string
  sender: string
  snippet: string
}

interface MessageSearchProps {
  onResultSelect: (chatId: string, messageId: string) => void
}

const MessageSearch: React.FC<MessageSearchProps> = ({ onResultSelect }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  
  const { chats, messages } = useChatStore()

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl/Cmd + K to open search
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault()
        setIsOpen(true)
        setTimeout(() => inputRef.current?.focus(), 100)
      }
      
      // Escape to close
      if (event.key === 'Escape') {
        setIsOpen(false)
        setSearchQuery('')
        setResults([])
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setResults([])
      setSelectedIndex(-1)
      return
    }

    setLoading(true)
    
    // Debounce search
    const searchTimeout = setTimeout(() => {
      performSearch(searchQuery.trim())
      setLoading(false)
    }, 300)

    return () => clearTimeout(searchTimeout)
  }, [searchQuery, chats, messages])

  const performSearch = (query: string) => {
    const searchResults: SearchResult[] = []
    const queryLower = query.toLowerCase()

    chats.forEach(chat => {
      const chatMessages = messages[chat.id] || []
      
      chatMessages.forEach(message => {
        if (message.content.toLowerCase().includes(queryLower)) {
          const snippet = createSnippet(message.content, query)
          
          searchResults.push({
            messageId: message.id,
            chatId: chat.id,
            chatName: chat.name,
            content: message.content,
            timestamp: message.timestamp,
            sender: getSenderName(message.sender_id, chat),
            snippet
          })
        }
      })
    })

    // Sort by relevance and recency
    searchResults.sort((a, b) => {
      const aRelevance = calculateRelevance(a.content, query)
      const bRelevance = calculateRelevance(b.content, query)
      
      if (aRelevance !== bRelevance) {
        return bRelevance - aRelevance
      }
      
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    })

    setResults(searchResults.slice(0, 20)) // Limit to 20 results
    setSelectedIndex(-1)
  }

  const createSnippet = (content: string, query: string): string => {
    const queryIndex = content.toLowerCase().indexOf(query.toLowerCase())
    if (queryIndex === -1) return content.substring(0, 80) + '...'

    const start = Math.max(0, queryIndex - 30)
    const end = Math.min(content.length, queryIndex + query.length + 30)
    
    let snippet = content.substring(start, end)
    if (start > 0) snippet = '...' + snippet
    if (end < content.length) snippet = snippet + '...'
    
    return snippet
  }

  const calculateRelevance = (content: string, query: string): number => {
    const contentLower = content.toLowerCase()
    const queryLower = query.toLowerCase()
    
    // Exact match gets highest score
    if (contentLower === queryLower) return 100
    
    // Word boundary matches get high score
    const wordBoundaryRegex = new RegExp(`\\b${queryLower}\\b`, 'gi')
    const wordMatches = (content.match(wordBoundaryRegex) || []).length
    
    // Partial matches get lower score
    const partialMatches = (contentLower.match(new RegExp(queryLower, 'gi')) || []).length
    
    return wordMatches * 10 + partialMatches
  }

  const getSenderName = (senderId: string, chat: any): string => {
    if (senderId === 'me' || senderId === 'demo') return 'You'
    if (chat.type === 'direct') return chat.name
    return senderId.charAt(0).toUpperCase() + senderId.slice(1)
  }

  const highlightText = (text: string, query: string): React.ReactNode => {
    if (!query) return text
    
    const regex = new RegExp(`(${query})`, 'gi')
    const parts = text.split(regex)
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="search-highlight">{part}</mark>
      ) : part
    )
  }

  const handleResultClick = (result: SearchResult) => {
    console.log('MessageSearch: Clicking result:', result)
    onResultSelect(result.chatId, result.messageId)
    setIsOpen(false)
    setSearchQuery('')
    setResults([])
  }

  const handleKeyNavigation = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => Math.max(prev - 1, -1))
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault()
      handleResultClick(results[selectedIndex])
    }
  }

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } else if (diffDays === 1) {
      return 'Yesterday'
    } else if (diffDays < 7) {
      return `${diffDays} days ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  return (
    <div className="message-search-container" ref={searchRef}>
      <button 
        className="search-trigger-btn" 
        onClick={() => setIsOpen(true)}
        title="Search messages (Ctrl+K)"
      >
        🔍
        <span className="search-trigger-text">Search</span>
      </button>      {isOpen && (
        <div className="search-overlay">
          <div className="search-popup">
            <div className="search-header">
              <div className="search-input-container">
                <span className="search-icon">🔍</span>
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyNavigation}
                  className="search-input"
                  autoFocus
                />
                <div className="search-shortcut">Ctrl+K</div>
              </div>
              <button 
                className="search-close-btn"
                onClick={() => setIsOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="search-results">
              {loading && (
                <div className="search-loading">
                  <div className="loading-spinner"></div>
                  Searching...
                </div>
              )}

              {!loading && searchQuery.length >= 2 && results.length === 0 && (
                <div className="no-results">
                  <span>📭</span>
                  <p>No messages found for "{searchQuery}"</p>
                </div>
              )}

              {!loading && searchQuery.length < 2 && (
                <div className="search-help">
                  <span>💡</span>
                  <p>Type at least 2 characters to search</p>
                  <div className="search-tips">
                    <p><strong>Tips:</strong></p>
                    <ul>
                      <li>Search across all your chats</li>
                      <li>Use Ctrl+K to open search quickly</li>
                      <li>Navigate with arrow keys</li>
                    </ul>
                  </div>
                </div>
              )}

              {results.map((result, index) => (
                <div
                  key={`${result.chatId}-${result.messageId}`}
                  className={`search-result-item ${selectedIndex === index ? 'selected' : ''}`}
                  onClick={() => handleResultClick(result)}
                >
                  <div className="result-header">
                    <span className="result-chat-name">{result.chatName}</span>
                    <span className="result-sender">{result.sender}</span>
                    <span className="result-time">{formatTimestamp(result.timestamp)}</span>
                  </div>
                  <div className="result-content">
                    {highlightText(result.snippet, searchQuery)}
                  </div>
                </div>
              ))}
            </div>

            {results.length > 0 && (
              <div className="search-footer">
                <span>{results.length} result{results.length !== 1 ? 's' : ''} found</span>
                <span>Use ↑↓ to navigate, Enter to select</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default MessageSearch
