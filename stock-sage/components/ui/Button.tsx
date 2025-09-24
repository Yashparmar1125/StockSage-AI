'use client'

import { ReactNode, ButtonHTMLAttributes } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost' | 'gradient' | 'glass'
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  loading?: boolean
  animate?: boolean
}

const variantClasses = {
  primary: 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg shadow-cyan-500/25',
  secondary: 'bg-white/10 dark:bg-white/10 light:bg-gray-100/80 border border-white/20 dark:border-white/20 light:border-gray-200/50 text-gray-900 dark:text-white light:text-gray-900 hover:bg-white/20 dark:hover:bg-white/20 light:hover:bg-gray-200/80',
  ghost: 'text-gray-300 dark:text-gray-300 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-gray-900 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-100/80',
  gradient: 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg shadow-purple-500/25',
  glass: 'bg-white/10 dark:bg-white/10 light:bg-white/80 backdrop-blur-xl border border-white/20 dark:border-white/20 light:border-gray-200/50 text-gray-900 dark:text-white light:text-gray-900 hover:bg-white/20 dark:hover:bg-white/20 light:hover:bg-white/90'
}

const sizeClasses = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base'
}

export default function Button({ 
  children, 
  className = '', 
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  animate = true,
  disabled,
  ...props
}: ButtonProps) {
  const content = (
    <button
      className={cn(
        'relative inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
        />
      )}
      {!loading && icon && <span className="w-4 h-4">{icon}</span>}
      {children}
    </button>
  )

  if (animate) {
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {content}
      </motion.div>
    )
  }

  return content
}
