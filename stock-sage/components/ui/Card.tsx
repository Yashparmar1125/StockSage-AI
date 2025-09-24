'use client'

import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface CardProps {
  children: ReactNode
  className?: string
  variant?: 'default' | 'glass' | 'gradient' | 'elevated'
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  animate?: boolean
}

const variantClasses = {
  default: 'bg-white/5 dark:bg-white/5 light:bg-white/80 border border-white/10 dark:border-white/10 light:border-gray-200/50',
  glass: 'bg-white/10 dark:bg-white/10 light:bg-white/90 backdrop-blur-xl border border-white/20 dark:border-white/20 light:border-gray-200/50 shadow-2xl',
  gradient: 'bg-gradient-to-br from-white/10 via-white/5 to-white/10 dark:from-white/10 dark:via-white/5 dark:to-white/10 light:from-white/90 light:via-white/80 light:to-white/90 border border-white/20 dark:border-white/20 light:border-gray-200/50',
  elevated: 'bg-white/10 dark:bg-white/10 light:bg-white/90 backdrop-blur-xl border border-white/20 dark:border-white/20 light:border-gray-200/50 shadow-2xl shadow-indigo-500/10 dark:shadow-indigo-500/10'
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8'
}

export default function Card({ 
  children, 
  className = '', 
  variant = 'glass',
  hover = true,
  padding = 'md',
  animate = true
}: CardProps) {
  const content = (
    <div className={cn(
      'rounded-2xl transition-all duration-300',
      variantClasses[variant],
      paddingClasses[padding],
      hover && 'hover:scale-[1.02] hover:shadow-2xl hover:shadow-indigo-500/20 dark:hover:shadow-indigo-500/20',
      className
    )}>
      {children}
    </div>
  )

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        whileHover={hover ? { scale: 1.02 } : undefined}
      >
        {content}
      </motion.div>
    )
  }

  return content
}
