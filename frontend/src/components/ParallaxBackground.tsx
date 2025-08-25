import { Box } from '@mui/material'
import { ReactNode } from 'react'

interface ParallaxBackgroundProps {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'chat'
}

export default function ParallaxBackground({ children, variant = 'primary' }: ParallaxBackgroundProps) {
  const getBackgroundStyle = () => {
    switch (variant) {
      case 'primary':
        return {
          background: `
            radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 80%, rgba(120, 219, 255, 0.3) 0%, transparent 50%),
            linear-gradient(135deg, #667eea 0%, #764ba2 100%)
          `,
        }
      case 'secondary':
        return {
          background: `
            radial-gradient(circle at 60% 30%, rgba(99, 102, 241, 0.4) 0%, transparent 50%),
            radial-gradient(circle at 30% 70%, rgba(139, 92, 246, 0.4) 0%, transparent 50%),
            linear-gradient(45deg, #f093fb 0%, #f5576c 100%)
          `,
        }
      case 'chat':
        return {
          background: `
            radial-gradient(circle at 10% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 90% 80%, rgba(255, 255, 255, 0.05) 0%, transparent 50%),
            linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)
          `,
        }
      default:
        return {}
    }
  }

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        overflow: 'hidden',
        willChange: 'transform', // Optimize animations
        transform: 'translateZ(0)', // Force hardware acceleration
        ...getBackgroundStyle(),
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 0.1) 0%, transparent 25%),
            radial-gradient(circle at 75% 75%, rgba(255, 255, 255, 0.05) 0%, transparent 25%)
          `,
          animation: 'parallaxFloat 20s ease-in-out infinite',
          zIndex: 1,
          willChange: 'transform',
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 60% 40%, rgba(255, 255, 255, 0.08) 0%, transparent 30%),
            radial-gradient(circle at 40% 80%, rgba(255, 255, 255, 0.03) 0%, transparent 30%)
          `,
          animation: 'parallaxFloat 15s ease-in-out infinite reverse',
          zIndex: 2,
          willChange: 'transform',
        },
        '@keyframes parallaxFloat': {
          '0%, 100%': {
            transform: 'translate3d(0, 0, 0) scale(1)',
          },
          '33%': {
            transform: 'translate3d(30px, -30px, 0) scale(1.1)',
          },
          '66%': {
            transform: 'translate3d(-20px, 20px, 0) scale(0.9)',
          },
        },
      }}
    >
      <Box 
        sx={{ 
          position: 'relative', 
          zIndex: 10,
          height: '100%',
          minHeight: 'inherit',
        }}
      >
        {children}
      </Box>
    </Box>
  )
}
