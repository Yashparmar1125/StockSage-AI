'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Settings, 
  Bell, 
  Star, 
  TrendingUp, 
  LogOut, 
  Edit3, 
  Save, 
  X,
  Crown,
  CheckCircle
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

interface UserProfileProps {
  isOpen: boolean
  onClose: () => void
}

export default function UserProfile({ isOpen, onClose }: UserProfileProps) {
  const { user, updateProfile, updatePreferences, logout } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [editedName, setEditedName] = useState(user?.name || '')
  const [editedEmail, setEditedEmail] = useState(user?.email || '')
  const [notifications, setNotifications] = useState(user?.preferences.notifications || false)

  if (!user || !isOpen) return null

  const handleSave = async () => {
    await updateProfile({
      name: editedName,
      email: editedEmail
    })
    await updatePreferences({
      notifications
    })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedName(user.name)
    setEditedEmail(user.email)
    setNotifications(user.preferences.notifications)
    setIsEditing(false)
  }

  const getSubscriptionBadge = () => {
    switch (user.subscription.plan) {
      case 'pro':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white text-sm font-medium">
            <Crown className="w-4 h-4" />
            Pro
          </div>
        )
      case 'premium':
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-white text-sm font-medium">
            <Star className="w-4 h-4" />
            Premium
          </div>
        )
      default:
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-gray-500 to-gray-600 rounded-full text-white text-sm font-medium">
            <CheckCircle className="w-4 h-4" />
            Free
          </div>
        )
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl mx-4 bg-white/10 dark:bg-white/10 light:bg-white/90 backdrop-blur-xl border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-2xl shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-white/10 dark:bg-white/10 light:bg-gray-100/80 text-gray-400 dark:text-gray-400 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-gray-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="relative inline-block">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-20 h-20 rounded-2xl border-4 border-white/20"
                />
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
              </div>
              
              <h2 className="text-2xl font-bold text-white dark:text-white light:text-gray-900 mt-4 mb-2">
                {user.name}
              </h2>
              <p className="text-gray-400 dark:text-gray-400 light:text-gray-600 mb-4">
                {user.email}
              </p>
              {getSubscriptionBadge()}
            </div>

            {/* Profile Information */}
            <div className="space-y-6">
              {/* Personal Information */}
              <div className="bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white dark:text-white light:text-gray-900 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Personal Information
                  </h3>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 rounded-lg bg-white/10 dark:bg-white/10 light:bg-gray-200/80 text-gray-400 hover:text-white dark:hover:text-white light:hover:text-gray-900 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 dark:text-gray-300 light:text-gray-700 mb-2">
                      Full Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                        className="w-full px-3 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-100/80 border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-lg text-white dark:text-white light:text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                      />
                    ) : (
                      <p className="text-white dark:text-white light:text-gray-900">{user.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 dark:text-gray-300 light:text-gray-700 mb-2">
                      Email Address
                    </label>
                    {isEditing ? (
                      <input
                        type="email"
                        value={editedEmail}
                        onChange={(e) => setEditedEmail(e.target.value)}
                        className="w-full px-3 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-100/80 border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-lg text-white dark:text-white light:text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                      />
                    ) : (
                      <p className="text-white dark:text-white light:text-gray-900">{user.email}</p>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                    >
                      <Save className="w-4 h-4" />
                      Save Changes
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-200/80 text-gray-300 dark:text-gray-300 light:text-gray-700 rounded-lg font-medium hover:bg-white/20 transition-all"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Preferences */}
              <div className="bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white dark:text-white light:text-gray-900 flex items-center gap-2 mb-4">
                  <Settings className="w-5 h-5" />
                  Preferences
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-white dark:text-white light:text-gray-900 font-medium">
                          Push Notifications
                        </p>
                        <p className="text-sm text-gray-400 dark:text-gray-400 light:text-gray-600">
                          Get notified about price alerts and market updates
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifications}
                        onChange={(e) => setNotifications(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-cyan-400" />
                    <span className="text-sm font-medium text-gray-300 dark:text-gray-300 light:text-gray-700">
                      Watchlist
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-white dark:text-white light:text-gray-900">
                    {user.preferences.watchlist.length}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">
                    stocks tracked
                  </p>
                </div>

                <div className="bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span className="text-sm font-medium text-gray-300 dark:text-gray-300 light:text-gray-700">
                      Favorites
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-white dark:text-white light:text-gray-900">
                    {user.preferences.favoriteStocks.length}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">
                    favorite stocks
                  </p>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 py-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl font-medium hover:bg-red-500/20 transition-all"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
