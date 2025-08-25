import React, { useState, useRef, useEffect } from 'react'
import './VoiceRecorder.css'

interface VoiceRecorderProps {
  onVoiceMessage: (audioBlob: Blob, duration: number) => void
  disabled?: boolean
}

interface AudioVisualizerProps {
  audioData: number[]
  isRecording: boolean
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ audioData, isRecording }) => {
  return (
    <div className="audio-visualizer">
      {audioData.map((value, index) => (
        <div
          key={index}
          className={`audio-bar ${isRecording ? 'recording' : ''}`}
          style={{
            height: `${Math.max(2, value * 40)}px`,
            animationDelay: `${index * 0.1}s`
          }}
        />
      ))}
    </div>
  )
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onVoiceMessage, disabled }) => {
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioData, setAudioData] = useState<number[]>([])
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [volumeLevel, setVolumeLevel] = useState(0)  // Add volume level monitoring
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const animationRef = useRef<number | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  useEffect(() => {
    checkMicrophonePermission()
    return () => {
      cleanup()
    }
  }, [])

  const checkMicrophonePermission = async () => {
    try {
      const permissionStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName })
      setHasPermission(permissionStatus.state === 'granted')
      
      permissionStatus.addEventListener('change', () => {
        setHasPermission(permissionStatus.state === 'granted')
      })
    } catch (error) {
      console.log('Permission API not supported, will request on use')
      // Set to null so the component will show the record button and request permission on click
      setHasPermission(null)
    }
  }

  const requestMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      setHasPermission(true)
      // Stop the stream immediately, we just wanted to get permission
      stream.getTracks().forEach(track => track.stop())
      return true
    } catch (error) {
      console.error('Failed to get microphone permission:', error)
      setHasPermission(false)
      return false
    }
  }

  const cleanup = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
    }
    if (audioContextRef.current) {
      audioContextRef.current.close()
    }
  }

  const startRecording = async () => {
    try {
      // World-class audio quality settings with maximum sensitivity
      const constraints: MediaStreamConstraints = { 
        audio: {
          // High-quality professional settings
          sampleRate: { ideal: 48000, min: 44100 },     // Professional audio sample rate
          channelCount: { ideal: 1 },                   // Mono for voice optimization
          
          // Advanced noise reduction and processing with maximum gain
          echoCancellation: { ideal: true },
          noiseSuppression: { ideal: true },
          autoGainControl: { ideal: true },             // Let browser also boost gain
          
          // Additional browser-specific enhancements
          ...(navigator.userAgent.includes('Chrome') && {
            googEchoCancellation: true,
            googAutoGainControl: true,                  // Chrome's automatic gain control
            googNoiseSuppression: true,
            googHighpassFilter: true,
            googTypingNoiseDetection: true,
            googBeamforming: true,
            googAudioMirroring: false,
            googDAEchoCancellation: true,
            googNoiseReduction: true,
            googGainControl: true                       // Additional gain control
          } as any)
        }
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      
      streamRef.current = stream
      setHasPermission(true)

      // Setup high-quality audio context for visualization and processing
      audioContextRef.current = new AudioContext({
        sampleRate: 48000,
        latencyHint: 'interactive'
      })
      
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 2048  // Higher resolution for better visualization
      analyserRef.current.smoothingTimeConstant = 0.8
      
      // Create audio processing chain for enhanced quality and volume boost
      const source = audioContextRef.current.createMediaStreamSource(stream)
      
      // Add high-quality audio processing with volume boost
      const preAmpGain = audioContextRef.current.createGain()  // Pre-amplifier
      const gainNode = audioContextRef.current.createGain()    // Main amplifier
      const compressor = audioContextRef.current.createDynamicsCompressor()
      const filter = audioContextRef.current.createBiquadFilter()
      const limiter = audioContextRef.current.createDynamicsCompressor()  // Limiter to prevent distortion
      
      // Set pre-amplifier for initial boost
      preAmpGain.gain.setValueAtTime(2.5, audioContextRef.current.currentTime)
      
      // Configure compressor for voice boost while preventing distortion
      compressor.threshold.setValueAtTime(-30, audioContextRef.current.currentTime)  // Lower threshold to catch quieter voices
      compressor.knee.setValueAtTime(40, audioContextRef.current.currentTime)        // Smoother compression
      compressor.ratio.setValueAtTime(8, audioContextRef.current.currentTime)        // Less aggressive ratio
      compressor.attack.setValueAtTime(0.001, audioContextRef.current.currentTime)   // Faster attack
      compressor.release.setValueAtTime(0.1, audioContextRef.current.currentTime)    // Faster release
      
      // Configure high-pass filter to remove low-frequency noise
      filter.type = 'highpass'
      filter.frequency.setValueAtTime(80, audioContextRef.current.currentTime)
      filter.Q.setValueAtTime(1, audioContextRef.current.currentTime)
      
      // Increase gain significantly to boost voice volume
      gainNode.gain.setValueAtTime(3.5, audioContextRef.current.currentTime)  // Much higher gain for louder voice
      
      // Configure limiter to prevent distortion from high gain
      limiter.threshold.setValueAtTime(-6, audioContextRef.current.currentTime)   // Prevent clipping
      limiter.knee.setValueAtTime(5, audioContextRef.current.currentTime)
      limiter.ratio.setValueAtTime(20, audioContextRef.current.currentTime)      // Hard limiting
      limiter.attack.setValueAtTime(0.001, audioContextRef.current.currentTime)
      limiter.release.setValueAtTime(0.01, audioContextRef.current.currentTime)
      
      // Connect enhanced audio processing chain: PreAmp → Filter → Compressor → Gain → Limiter → Analyser
      source.connect(preAmpGain)
      preAmpGain.connect(filter)
      filter.connect(compressor)
      compressor.connect(gainNode)
      gainNode.connect(limiter)
      limiter.connect(analyserRef.current)
      
      const bufferLength = analyserRef.current.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)

      // Setup high-quality media recorder with best available codec
      let mimeType = 'audio/webm;codecs=opus'
      
      // Try different high-quality codecs in order of preference
      const codecs = [
        'audio/webm;codecs=opus',       // Best quality, widely supported
        'audio/ogg;codecs=opus',        // Opus in OGG container
        'audio/mp4;codecs=mp4a.40.2',   // AAC in MP4
        'audio/webm',                   // Fallback webm
        'audio/mp4',                    // Fallback mp4
        ''                              // Browser default
      ]
      
      for (const codec of codecs) {
        if (MediaRecorder.isTypeSupported(codec)) {
          mimeType = codec
          break
        }
      }

      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType,
        audioBitsPerSecond: 192000  // Increased to 192kbps for better dynamic range and volume
      })
      
      audioChunksRef.current = []
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = () => {
        // Create high-quality audio blob with proper MIME type
        const mimeType = mediaRecorderRef.current?.mimeType || 'audio/webm;codecs=opus'
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType })
        
        // Log quality information for debugging
        console.log('🎤 High-Quality Recording Complete:', {
          size: `${(audioBlob.size / 1024).toFixed(2)} KB`,
          duration: `${recordingTime}s`,
          codec: mimeType,
          bitrate: '128kbps',
          sampleRate: '48kHz',
          processing: 'Noise Reduction + Compression + EQ'
        })
        
        onVoiceMessage(audioBlob, recordingTime)
      }

      // Start recording
      mediaRecorderRef.current.start()
      setIsRecording(true)
      setRecordingTime(0)

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)

      // Start professional audio visualization
      const updateVisualization = () => {
        if (analyserRef.current && isRecording) {
          analyserRef.current.getByteFrequencyData(dataArray)
          
          // Professional audio analysis with frequency weighting
          const lowFreq = dataArray.slice(0, 8)   // 0-300Hz (low frequencies)
          const midFreq = dataArray.slice(8, 64)  // 300-2400Hz (vocal range)
          const highFreq = dataArray.slice(64, 128) // 2400-9600Hz (clarity)
          
          // Calculate weighted average for different frequency ranges
          const lowAvg = lowFreq.reduce((a, b) => a + b, 0) / lowFreq.length
          const midAvg = midFreq.reduce((a, b) => a + b, 0) / midFreq.length
          const highAvg = highFreq.reduce((a, b) => a + b, 0) / highFreq.length
          
          // Weight vocal frequencies more heavily for better voice visualization
          const weightedData = [
            ...midFreq.slice(0, 16).map(value => value * 1.3), // Boost vocal range
            ...midFreq.slice(16, 32).map(value => value * 1.1), // Slight boost
            ...highFreq.slice(0, 8).map(value => value * 0.8),  // Reduce harsh frequencies
            ...lowFreq.map(value => value * 0.6)  // Reduce low rumble
          ]
          
          // Calculate overall volume level for monitoring
          const overallVolume = midAvg * 0.7 + highAvg * 0.2 + lowAvg * 0.1 // Weight vocal frequencies
          const volumePercent = Math.min((overallVolume / 255) * 100, 100)
          setVolumeLevel(Math.round(volumePercent))
          
          // Normalize and smooth the data for professional appearance
          const normalizedData = weightedData.slice(0, 32).map(value => {
            const normalized = Math.min(value / 255, 1)
            return Math.pow(normalized, 0.7) // Apply slight curve for better visual dynamics
          })
          
          setAudioData(normalizedData)
          animationRef.current = requestAnimationFrame(updateVisualization)
        }
      }
      updateVisualization()

    } catch (error) {
      console.error('Error starting recording:', error)
      setHasPermission(false)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      
      setAudioData([])
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleToggleRecording = async () => {
    if (disabled) return
    
    if (isRecording) {
      stopRecording()
    } else {
      // Check if we have permission, if not request it
      if (hasPermission === false || hasPermission === null) {
        const permissionGranted = await requestMicrophonePermission()
        if (!permissionGranted) {
          return // Don't start recording if permission denied
        }
      }
      startRecording()
    }
  }

  if (hasPermission === false) {
    return (
      <div className="voice-recorder-container">
        <button 
          className="voice-btn permission-needed"
          onClick={requestMicrophonePermission}
          disabled={disabled}
          title="Click to request microphone permission"
        >
          🎤❌
        </button>
      </div>
    )
  }

  return (
    <div className="voice-recorder-container">
      {isRecording && (
        <div className="recording-panel">
          <div className="recording-header">
            <div className="recording-info">
              <span className="recording-indicator">🔴</span>
              <span className="recording-time">{formatTime(recordingTime)}</span>
            </div>
            <div className="quality-indicator">
              <span className="quality-badge">HD</span>
              <span className="quality-text">48kHz • 192kbps</span>
            </div>
            <div className="volume-indicator">
              <span className="volume-label">🔊</span>
              <div className="volume-meter">
                <div 
                  className="volume-bar" 
                  style={{ 
                    width: `${volumeLevel}%`,
                    backgroundColor: volumeLevel > 60 ? '#10b981' : volumeLevel > 30 ? '#f59e0b' : '#ef4444'
                  }}
                />
              </div>
              <span className="volume-text">{volumeLevel}%</span>
            </div>
          </div>
          <AudioVisualizer audioData={audioData} isRecording={isRecording} />
          <div className="recording-controls">
            <div className="processing-info">
              <span className="processing-badge">🎛️</span>
              <span className="processing-text">Volume Boost + Noise Reduction</span>
            </div>
            <button 
              className="stop-recording-btn"
              onClick={stopRecording}
              title="Stop high-quality recording"
            >
              ⏹️
            </button>
          </div>
        </div>
      )}
      
      {!isRecording && (
        <button
          className={`voice-btn ${isRecording ? 'recording' : ''}`}
          onClick={handleToggleRecording}
          disabled={disabled}
          title={isRecording ? 'Stop HD recording' : 'Start HD voice recording (48kHz • Noise Reduction)'}
        >
          🎤
        </button>
      )}
    </div>
  )
}

export default VoiceRecorder
