import React, { useState, useRef, useEffect } from 'react'
import './VoiceRecorder.css'

interface VoiceMessageProps {
  audioBlob?: Blob
  audioUrl?: string
  duration: number
  isSent?: boolean
  timestamp?: string
}

const VoiceMessage: React.FC<VoiceMessageProps> = ({ 
  audioBlob, 
  audioUrl, 
  duration, 
  isSent = false,
  timestamp 
}) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [waveformData, setWaveformData] = useState<number[]>([])
  const [playbackRate, setPlaybackRate] = useState(1)
  
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const audioBufferRef = useRef<AudioBuffer | null>(null)

  useEffect(() => {
    if (audioBlob || audioUrl) {
      generateWaveform()
      setupAudio()
    }
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [audioBlob, audioUrl])

  const setupAudio = () => {
    const url = audioBlob ? URL.createObjectURL(audioBlob) : audioUrl
    if (!url) return

    audioRef.current = new Audio(url)
    audioRef.current.addEventListener('loadedmetadata', () => {
      if (audioRef.current) {
        // Duration is already provided, but we can validate it
        console.log('Audio loaded, duration:', audioRef.current.duration)
      }
    })

    audioRef.current.addEventListener('timeupdate', () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime)
      }
    })

    audioRef.current.addEventListener('ended', () => {
      setIsPlaying(false)
      setCurrentTime(0)
    })
  }

  const generateWaveform = async () => {
    if (!audioBlob && !audioUrl) return

    try {
      // Generate a simulated waveform for demo purposes
      // In a real app, you'd analyze the actual audio data
      const bars = 40
      const waveform = Array.from({ length: bars }, (_, i) => {
        const progress = i / bars
        const wave = Math.sin(progress * Math.PI * 4) * 0.5 + 0.5
        const noise = Math.random() * 0.3
        return Math.max(0.1, Math.min(1, wave + noise))
      })
      setWaveformData(waveform)
    } catch (error) {
      console.error('Error generating waveform:', error)
      // Fallback waveform
      setWaveformData(Array.from({ length: 40 }, () => Math.random() * 0.8 + 0.2))
    }
  }

  const handlePlayPause = async () => {
    if (!audioRef.current) return

    try {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
      } else {
        await audioRef.current.play()
        setIsPlaying(true)
      }
    } catch (error) {
      console.error('Error playing audio:', error)
    }
  }

  const handleWaveformClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return

    const rect = event.currentTarget.getBoundingClientRect()
    const clickX = event.clientX - rect.left
    const progress = clickX / rect.width
    const newTime = progress * duration
    
    audioRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getPlaybackProgress = () => {
    return duration > 0 ? currentTime / duration : 0
  }

  return (
    <div className={`voice-message ${isSent ? 'sent' : ''}`}>
      <button
        className={`voice-play-btn ${isPlaying ? 'playing' : ''}`}
        onClick={handlePlayPause}
        title={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? '⏸️' : '▶️'}
      </button>
      
      <div className="voice-waveform" onClick={handleWaveformClick}>
        {waveformData.map((height, index) => {
          const progress = getPlaybackProgress()
          const barProgress = index / waveformData.length
          const isActive = isPlaying && barProgress <= progress
          const isPlayed = barProgress < progress
          
          return (
            <div
              key={index}
              className={`waveform-bar ${isActive ? 'active' : ''} ${isPlayed ? 'played' : ''}`}
              style={{
                height: `${Math.max(2, height * 28)}px`
              }}
            />
          )
        })}
      </div>
      
      <div className="voice-duration">
        {isPlaying ? formatTime(currentTime) : formatTime(duration)}
      </div>
    </div>
  )
}

export default VoiceMessage
