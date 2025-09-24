'use client'

import { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface SectionProps {
  children: ReactNode
  className?: string
  spacing?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  background?: 'none' | 'subtle' | 'glass' | 'gradient'
  animate?: boolean
}

const spacingClasses = {
  none: '',
  sm: 'py-8 sm:py-12',
  md: 'py-12 sm:py-16 lg:py-20',
  lg: 'py-16 sm:py-20 lg:py-24',
  xl: 'py-20 sm:py-24 lg:py-32'
}

const backgroundClasses = {
  none: '',
  subtle: 'bg-white/5 dark:bg-white/5 light:bg-gray-50/80',
  glass: 'bg-white/10 dark:bg-white/10 light:bg-white/80 backdrop-blur-xl border border-white/20 dark:border-white/20 light:border-gray-200/50',
  gradient: 'bg-gradient-to-br from-white/5 via-transparent to-white/5 dark:from-white/5 dark:via-transparent dark:to-white/5 light:from-gray-50/50 light:via-transparent light:to-gray-50/50'
}

export default function Section({ 
  children, 
  className = '', 
  spacing = 'md',
  background = 'none',
  animate = true
}: SectionProps) {
  const content = (
    <div className={cn(
      'relative',
      spacingClasses[spacing],
      backgroundClasses[background],
      className
    )}>
      {children}
    </div>
  )

  if (animate) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {content}
      </motion.section>
    )
  }

  return <section>{content}</section>
}
