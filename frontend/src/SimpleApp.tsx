import React from 'react'
import { Box, Typography } from '@mui/material'

function SimpleApp() {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4">Media-X Test</Typography>
      <Typography variant="body1">
        If you see this, the basic React app is working!
      </Typography>
    </Box>
  )
}

export default SimpleApp
