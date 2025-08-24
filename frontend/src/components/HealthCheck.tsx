import { useState, useEffect } from 'react'
import { Box, Typography, Paper, Chip } from '@mui/material'

interface HealthStatus {
  frontend: boolean
  backend: boolean
  websocket: boolean
}

function HealthCheck() {
  const [status, setStatus] = useState<HealthStatus>({
    frontend: true,
    backend: false,
    websocket: false,
  })

  useEffect(() => {
    // Check backend health
    const checkBackend = async () => {
      try {
        const response = await fetch('http://localhost:8080/health')
        setStatus(prev => ({ ...prev, backend: response.ok }))
      } catch {
        setStatus(prev => ({ ...prev, backend: false }))
      }
    }

    // Check WebSocket
    const checkWebSocket = () => {
      try {
        const ws = new WebSocket('ws://localhost:8080/api/v1/ws')
        ws.onopen = () => {
          setStatus(prev => ({ ...prev, websocket: true }))
          ws.close()
        }
        ws.onerror = () => {
          setStatus(prev => ({ ...prev, websocket: false }))
        }
      } catch {
        setStatus(prev => ({ ...prev, websocket: false }))
      }
    }

    checkBackend()
    checkWebSocket()
  }, [])

  return (
    <Paper elevation={2} sx={{ p: 2, m: 2 }}>
      <Typography variant="h6" gutterBottom>
        System Health Check
      </Typography>
      <Box display="flex" gap={1} flexWrap="wrap">
        <Chip 
          label="Frontend" 
          color={status.frontend ? "success" : "error"} 
          variant="outlined"
        />
        <Chip 
          label="Backend API" 
          color={status.backend ? "success" : "error"} 
          variant="outlined"
        />
        <Chip 
          label="WebSocket" 
          color={status.websocket ? "success" : "error"} 
          variant="outlined"
        />
      </Box>
    </Paper>
  )
}

export default HealthCheck
