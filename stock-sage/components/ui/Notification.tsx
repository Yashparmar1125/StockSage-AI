'use client'

import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '@/contexts/ThemeContext'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'

export interface NotificationData {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  action?: {
    label: string
    onClick: () => void
  }
}

interface NotificationProps {
  notification: NotificationData
  onRemove: (id: string) => void
}

const Notification: React.FC<NotificationProps> = ({ notification, onRemove }) => {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    if (notification.duration) {
      const timer = setTimeout(() => {
        onRemove(notification.id)
      }, notification.duration)

      return () => clearTimeout(timer)
    }
  }, [notification.duration, notification.id, onRemove])

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info
  }

  const colors = {
    success: {
      bg: 'bg-green-500/10',
      border: 'border-green-500/30',
      icon: 'text-green-500',
      title: resolvedTheme === 'dark' ? 'text-green-400' : 'text-green-600'
    },
    error: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      icon: 'text-red-500',
      title: resolvedTheme === 'dark' ? 'text-red-400' : 'text-red-600'
    },
    warning: {
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500/30',
      icon: 'text-yellow-500',
      title: resolvedTheme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
    },
    info: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/30',
      icon: 'text-blue-500',
      title: resolvedTheme === 'dark' ? 'text-blue-400' : 'text-blue-600'
    }
  }

  const Icon = icons[notification.type]
  const colorScheme = colors[notification.type]

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`relative overflow-hidden rounded-xl border ${colorScheme.bg} ${colorScheme.border} ${
        resolvedTheme === 'dark' 
          ? 'bg-slate-800/50 backdrop-blur-sm' 
          : 'bg-white/90 backdrop-blur-sm'
      } shadow-lg`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <Icon className={`w-5 h-5 mt-0.5 ${colorScheme.icon}`} />
          <div className="flex-1 min-w-0">
            <h4 className={`font-semibold ${colorScheme.title}`}>
              {notification.title}
            </h4>
            {notification.message && (
              <p className={`mt-1 text-sm ${
                resolvedTheme === 'dark' ? 'text-gray-300' : 'text-slate-600'
              }`}>
                {notification.message}
              </p>
            )}
            {notification.action && (
              <button
                onClick={notification.action.onClick}
                className={`mt-2 text-sm font-medium ${
                  resolvedTheme === 'dark' ? 'text-cyan-400 hover:text-cyan-300' : 'text-blue-600 hover:text-blue-500'
                } transition-colors`}
              >
                {notification.action.label}
              </button>
            )}
          </div>
          <button
            onClick={() => onRemove(notification.id)}
            className={`p-1 rounded-lg transition-colors ${
              resolvedTheme === 'dark' 
                ? 'text-gray-400 hover:text-white hover:bg-slate-700' 
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Progress bar */}
      {notification.duration && (
        <motion.div
          className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-cyan-500 to-purple-500"
          initial={{ width: '100%' }}
          animate={{ width: '0%' }}
          transition={{ duration: notification.duration / 1000, ease: "linear" }}
        />
      )}
    </motion.div>
  )
}

export default Notification
