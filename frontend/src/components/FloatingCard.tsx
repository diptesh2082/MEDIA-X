import { Box, Paper } from '@mui/material'
import { ReactNode } from 'react'

interface FloatingCardProps {
  children: ReactNode
  depth?: 1 | 2 | 3
  hover?: boolean
  delay?: number
}

export default function FloatingCard({ 
  children, 
  depth = 1, 
  hover = true, 
  delay = 0 
}: FloatingCardProps) {
  const getDepthStyles = () => {
    switch (depth) {
      case 1:
        return {
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
          transform: 'translate3d(0, 0px, 0)',
        }
      case 2:
        return {
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.15)',
          transform: 'translate3d(0, -5px, 0)',
        }
      case 3:
        return {
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
          transform: 'translate3d(0, -10px, 0)',
        }
      default:
        return {}
    }
  }

  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderRadius: 3,
        border: '1px solid rgba(255, 255, 255, 0.2)',
        transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
        animation: `parallaxFloat${depth} 6s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        willChange: 'transform',
        ...getDepthStyles(),
        ...(hover && {
          '&:hover': {
            transform: `translate3d(0, -${5 + depth * 2}px, 0) scale(1.02)`,
            boxShadow: `0 ${8 + depth * 4}px ${30 + depth * 10}px rgba(0, 0, 0, ${0.1 + depth * 0.05})`,
          },
        }),
        '@keyframes parallaxFloat1': {
          '0%, 100%': { transform: 'translate3d(0, 0px, 0)' },
          '50%': { transform: 'translate3d(0, -3px, 0)' },
        },
        '@keyframes parallaxFloat2': {
          '0%, 100%': { transform: 'translate3d(0, -5px, 0)' },
          '50%': { transform: 'translate3d(0, -8px, 0)' },
        },
        '@keyframes parallaxFloat3': {
          '0%, 100%': { transform: 'translate3d(0, -10px, 0)' },
          '50%': { transform: 'translate3d(0, -15px, 0)' },
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.5), transparent)',
          borderRadius: '3px 3px 0 0',
        }}
      />
      {children}
    </Paper>
  )
}
