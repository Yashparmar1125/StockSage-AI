import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { 
  Menu, 
  X, 
  Github, 
  Bell,
  Search,
  LogIn
} from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import { PriceTicker } from './RealTimePrice'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import AuthModal from './AuthModal'
import UserProfile from './UserProfile'
import Container from './ui/Container'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifications] = useState(3)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [userProfileOpen, setUserProfileOpen] = useState(false)
  const { user, isAuthenticated } = useAuth()
  const { resolvedTheme } = useTheme()
  
  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled)
      }
    }
    
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [scrolled])

  const navigationItems: Array<{ name: string; path: string; icon: React.ComponentType<{ className?: string }> }> = [
    // { name: 'Predictions', path: '#predictions', icon: TrendingUp },
    // { name: 'Portfolio', path: '#portfolio', icon: PieChart },
    // { name: 'Analytics', path: '#analytics', icon: BarChart3 },
    // { name: 'About', path: '/about', icon: User }
  ]

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled 
            ? resolvedTheme === 'dark'
              ? 'bg-[#0A0F1C]/90 backdrop-blur-xl border-b border-white/[0.08] shadow-2xl shadow-indigo-500/10'
              : 'bg-white/90 backdrop-blur-xl border-b border-slate-200/50 shadow-2xl shadow-slate-500/10'
            : 'bg-transparent'
        }`}
      >
        <Container size="lg" className="py-3">
          <div className="flex justify-between items-center gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3 group">
              <motion.div 
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="relative w-12 h-12 rounded-2xl overflow-hidden"
              >
                {/* Enhanced logo background */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500 via-purple-500 to-pink-500" />
                
                {/* Logo SVG */}
                <svg 
                  className="absolute inset-0 w-full h-full p-2.5" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <motion.path
                    d="M4 14h4v6H4v-6zM10 10h4v10h-4V10zM16 6h4v14h-4V6z"
                    fill="white"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ 
                      duration: 0.8,
                      delay: 0.2,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                  />
                  <motion.path
                    d="M3 8C7 8 9 4 13 4C17 4 19 8 21 8"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ 
                      duration: 1.2,
                      delay: 0.4,
                      ease: "easeInOut"
                    }}
                  />
                </svg>
                
                {/* Animated glow effect */}
                <motion.div
                  className="absolute inset-0 rounded-2xl bg-white/10"
                  animate={{ 
                    opacity: [0.1, 0.2, 0.1],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </motion.div>
              
              <div className="flex flex-col">
                <motion.span 
                  className={`text-2xl font-bold bg-clip-text text-transparent ${
                    resolvedTheme === 'dark' 
                      ? 'bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400'
                      : 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                >
                  StockSage
                </motion.span>
                <motion.span 
                  className={`text-xs -mt-1 ${
                    resolvedTheme === 'dark' 
                      ? 'text-gray-400' 
                      : 'text-slate-500'
                  }`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    duration: 0.8,
                    delay: 0.6,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                >
                  AI-Powered Predictions
                </motion.span>
              </div>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8">
              {navigationItems.map((item) => (
                <motion.a
                  key={item.name}
                  href={item.path}
                  className="relative group flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 hover:bg-white/5"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <item.icon className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
                  <span className={`font-medium transition-colors ${
                    resolvedTheme === 'dark' 
                      ? 'text-gray-300 group-hover:text-white' 
                      : 'text-slate-600 group-hover:text-slate-900'
                  }`}>
                    {item.name}
                  </span>
                  <motion.div
                    className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-cyan-500 to-purple-500 origin-left opacity-0 group-hover:opacity-100"
                    initial={false}
                    whileHover={{ scaleX: 1 }}
                    style={{ scaleX: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  />
                </motion.a>
              ))}
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              {/* Search Button */}
              <motion.button
                className={`p-1.5 rounded-lg transition-all duration-300 ${
                  resolvedTheme === 'dark' 
                    ? 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10' 
                    : 'bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Search className="w-4 h-4" />
              </motion.button>
              
              {/* Theme Toggle */}
              <ThemeToggle />
              
              {/* Notifications */}
              <motion.button
                className={`relative p-1.5 rounded-lg transition-all duration-300 ${
                  resolvedTheme === 'dark' 
                    ? 'bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10' 
                    : 'bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Bell className="w-4 h-4" />
                {notifications > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold"
                  >
                    {notifications}
                  </motion.span>
                )}
              </motion.button>
              
              {/* Authentication Button */}
              {isAuthenticated ? (
                <motion.button
                  onClick={() => setUserProfileOpen(true)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 text-white text-sm transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <img
                    src={user?.avatar}
                    alt={user?.name}
                    className="w-5 h-5 rounded-full border border-white/20"
                  />
                  <span className="hidden sm:inline text-xs">{user?.name}</span>
                </motion.button>
              ) : (
                <motion.button
                  onClick={() => setAuthModalOpen(true)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 text-white text-sm transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <LogIn className="w-4 h-4" />
                  <span className="text-xs">Sign In</span>
                </motion.button>
              )}

              {/* GitHub Button */}
              <motion.a
                href="https://github.com/Yashparmar1125/StockSage-AI"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-lg bg-gradient-to-r from-gray-800 to-gray-700 border border-gray-600 text-white text-sm transition-all duration-300 hover:from-gray-700 hover:to-gray-600 flex items-center gap-2 hover:shadow-lg hover:shadow-gray-500/20"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
              >
                <Github className="w-4 h-4" />
                <span className="text-xs">GitHub</span>
              </motion.a>
              
              {/* Mobile Menu Button */}
              <motion.button
                className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <AnimatePresence mode="wait">
                  {mobileMenuOpen ? (
                    <motion.div
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <X className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Menu className="w-5 h-5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </Container>
        
        {/* Price Ticker */}
        <div className="hidden lg:block border-t border-white/10 bg-white/5 backdrop-blur-xl">
          <div className="container mx-auto px-6 py-2">
            <PriceTicker 
              symbols={['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'SBIN']} 
              className="text-sm"
            />
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed top-20 left-0 right-0 z-40 bg-[#0A0F1C]/95 backdrop-blur-xl border-b border-white/10 lg:hidden"
          >
            <div className="container mx-auto px-6 py-6">
              <div className="space-y-4">
                {navigationItems.map((item, index) => (
                  <motion.a
                    key={item.name}
                    href={item.path}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
          </AnimatePresence>

          {/* Auth Modal */}
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
          />

          {/* User Profile Modal */}
          <UserProfile
            isOpen={userProfileOpen}
            onClose={() => setUserProfileOpen(false)}
          />
        </>
      )
    }

