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
          transform: 'translateY(0px)',
        }
      case 2:
        return {
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.15)',
          transform: 'translateY(-5px)',
        }
      case 3:
        return {
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
          transform: 'translateY(-10px)',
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
        ...getDepthStyles(),
        ...(hover && {
          '&:hover': {
            transform: `translateY(-${5 + depth * 2}px) scale(1.02)`,
            boxShadow: `0 ${8 + depth * 4}px ${30 + depth * 10}px rgba(0, 0, 0, ${0.1 + depth * 0.05})`,
          },
        }),
        '@keyframes parallaxFloat1': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-3px)' },
        },
        '@keyframes parallaxFloat2': {
          '0%, 100%': { transform: 'translateY(-5px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        '@keyframes parallaxFloat3': {
          '0%, 100%': { transform: 'translateY(-10px)' },
          '50%': { transform: 'translateY(-15px)' },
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
