'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '@/contexts/ThemeContext'

interface ProgressBarProps {
  value: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'gradient' | 'striped' | 'animated'
  showLabel?: boolean
  className?: string
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  size = 'md',
  variant = 'default',
  showLabel = false,
  className = ''
}) => {
  const { resolvedTheme } = useTheme()
  const percentage = Math.min((value / max) * 100, 100)

  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  }

  const variants = {
    default: `${
      resolvedTheme === 'dark' 
        ? 'bg-gradient-to-r from-cyan-500 to-purple-500' 
        : 'bg-gradient-to-r from-blue-500 to-purple-500'
    }`,
    gradient: 'bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500',
    striped: `${
      resolvedTheme === 'dark' 
        ? 'bg-gradient-to-r from-cyan-500 to-purple-500' 
        : 'bg-gradient-to-r from-blue-500 to-purple-500'
    } bg-stripes`,
    animated: `${
      resolvedTheme === 'dark' 
        ? 'bg-gradient-to-r from-cyan-500 to-purple-500' 
        : 'bg-gradient-to-r from-blue-500 to-purple-500'
    }`
  }

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-2">
          <span className={`text-sm font-medium ${
            resolvedTheme === 'dark' ? 'text-gray-300' : 'text-slate-600'
          }`}>
            Progress
          </span>
          <span className={`text-sm font-bold ${
            resolvedTheme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}>
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      
      <div className={`w-full ${sizeClasses[size]} rounded-full overflow-hidden ${
        resolvedTheme === 'dark' 
          ? 'bg-white/10' 
          : 'bg-slate-200'
      }`}>
        <motion.div
          className={`h-full rounded-full ${variants[variant]} ${
            variant === 'striped' ? 'bg-stripes' : ''
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          {variant === 'animated' && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default ProgressBar
