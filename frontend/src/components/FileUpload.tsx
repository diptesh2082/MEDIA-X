import React, { useRef, useState } from 'react'
import './FileUpload.css'

interface FileUploadProps {
  onFileSelect: (file: File, type: 'image' | 'file') => void
  disabled?: boolean
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const isImage = file.type.startsWith('image/')
      onFileSelect(file, isImage ? 'image' : 'file')
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    
    const file = e.dataTransfer.files?.[0]
    if (file) {
      const isImage = file.type.startsWith('image/')
      onFileSelect(file, isImage ? 'image' : 'file')
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="file-upload-container">
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        accept="image/*,.pdf,.doc,.docx,.txt,.zip"
        style={{ display: 'none' }}
        disabled={disabled}
      />
      
      <div
        className={`file-upload-zone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
      >
        <div className="file-upload-buttons">
          <button 
            type="button" 
            className="file-btn image-btn"
            disabled={disabled}
            title="Upload Image"
          >
            📷
          </button>
          <button 
            type="button" 
            className="file-btn file-btn-general"
            disabled={disabled}
            title="Upload File"
          >
            📎
          </button>
        </div>
      </div>
    </div>
  )
}

export default FileUpload
