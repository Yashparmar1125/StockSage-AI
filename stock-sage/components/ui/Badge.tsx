'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '@/contexts/ThemeContext'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'gradient'
  size?: 'sm' | 'md' | 'lg'
  animated?: boolean
  className?: string
}

const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  animated = false,
  className = ''
}) => {
  const { resolvedTheme } = useTheme()

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  }

  const variants = {
    default: resolvedTheme === 'dark' 
      ? 'bg-white/10 text-gray-300 border border-white/20' 
      : 'bg-slate-100 text-slate-700 border border-slate-200',
    success: 'bg-green-500/20 text-green-400 border border-green-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    error: 'bg-red-500/20 text-red-400 border border-red-500/30',
    info: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    gradient: 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white border-0'
  }

  const baseClasses = `inline-flex items-center font-semibold rounded-full transition-all duration-300 ${sizeClasses[size]} ${variants[variant]} ${className}`

  if (animated) {
    return (
      <motion.span
        className={baseClasses}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        animate={{
          boxShadow: variant === 'gradient' 
            ? ['0 0 0 0 rgba(6, 182, 212, 0.4)', '0 0 0 8px rgba(6, 182, 212, 0)', '0 0 0 0 rgba(6, 182, 212, 0)']
            : undefined
        }}
        transition={{
          boxShadow: {
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }
        }}
      >
        {children}
      </motion.span>
    )
  }

  return (
    <span className={baseClasses}>
      {children}
    </span>
  )
}

export default Badge
