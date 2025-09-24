'use client'

import { motion } from 'framer-motion'
import { TrendingUp, PieChart, Star, BarChart3 } from 'lucide-react'
import Card from './ui/Card'

interface NavigationTabsProps {
  currentView: 'prediction' | 'portfolio' | 'watchlist' | 'analytics'
  setCurrentView: (view: 'prediction' | 'portfolio' | 'watchlist' | 'analytics') => void
  resolvedTheme: 'light' | 'dark'
}

export default function NavigationTabs({ currentView, setCurrentView, resolvedTheme }: NavigationTabsProps) {
  const tabs = [
    { id: 'prediction', label: 'Stock Predictions', icon: TrendingUp, color: 'from-cyan-500 to-blue-500' },
    { id: 'portfolio', label: 'Portfolio', icon: PieChart, color: 'from-purple-500 to-pink-500' },
    { id: 'watchlist', label: 'Watchlist', icon: Star, color: 'from-yellow-500 to-orange-500' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, color: 'from-emerald-500 to-teal-500' }
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="flex justify-center mb-8"
    >
      <Card variant="glass" padding="sm" className="p-2 shadow-xl">
        <div className="flex gap-1">
          {tabs.map(({ id, label, icon: Icon, color }) => (
            <motion.button
              key={id}
              onClick={() => setCurrentView(id as 'prediction' | 'portfolio' | 'watchlist' | 'analytics')}
              className={`relative px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-3 ${
                currentView === id
                  ? resolvedTheme === 'dark' ? 'text-white' : 'text-gray-900'
                  : resolvedTheme === 'dark' 
                    ? 'text-gray-300 hover:text-white' 
                    : 'text-gray-600 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {currentView === id && (
                <motion.div
                  layoutId="activeTab"
                  className={`absolute inset-0 bg-gradient-to-r ${color} rounded-xl shadow-lg`}
                  initial={false}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon className={`relative z-10 w-5 h-5 ${currentView === id ? 'text-white' : 'text-gray-400'}`} />
              <span className="relative z-10">{label}</span>
              {currentView === id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="relative z-10 w-2 h-2 bg-white rounded-full"
                />
              )}
            </motion.button>
          ))}
        </div>
      </Card>
    </motion.div>
  )
}
