'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import EnhancedStockInput from '@/components/EnhancedStockInput'
import StockPrediction from '@/components/StockPrediction'
import AdvancedStockPrediction from '@/components/AdvancedStockPrediction'
import PortfolioManager from '@/components/PortfolioManager'
import WatchlistManager from '@/components/WatchlistManager'
import AnalyticsDashboard from '@/components/AnalyticsDashboard'
import { useTheme } from '@/contexts/ThemeContext'
import { useNotifications } from '@/contexts/NotificationContext'
import Container from '@/components/ui/Container'
import Section from '@/components/ui/Section'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Tooltip from '@/components/ui/Tooltip'
import NavigationTabs from '@/components/NavigationTabs'
import HeroSection from '@/components/HeroSection'
import { Target, Brain, Activity, Sparkles } from 'lucide-react'

export default function Home() {
  const { resolvedTheme } = useTheme()
  const { addNotification } = useNotifications()
  
  /* eslint-disable @typescript-eslint/no-unused-vars */
  // Example notification usage
  const showNotification = () => {
    addNotification({
      type: 'success',
      title: 'Welcome to StockSage!',
      message: 'Your premium AI-powered stock prediction platform',
      duration: 3000
    })
  }
  const [ticker, setTicker] = useState('')
  const [key, setKey] = useState(0)
  const [currentView, setCurrentView] = useState<'prediction' | 'portfolio' | 'watchlist' | 'analytics'>('prediction')
  const [useAdvancedPrediction, setUseAdvancedPrediction] = useState(true)

  useEffect(() => {
    // Set background color for html and body based on theme
    const bgColor = resolvedTheme === 'dark' ? '#0A0F1C' : '#f8fafc'
    document.documentElement.style.backgroundColor = bgColor
    document.body.style.backgroundColor = bgColor
    
    return () => {
      document.documentElement.style.backgroundColor = ''
      document.body.style.backgroundColor = ''
    }
  }, [resolvedTheme])

  const handleTickerSubmit = (newTicker: string) => {
    // Reset ticker to trigger loading state
    setTicker('')
    // Increment key to force re-render of StockPrediction
    setKey(prev => prev + 1)
    
    // Set the new ticker immediately to trigger loading state
    setTicker(newTicker)
  }

  return (
        <main className={`min-h-screen bg-gradient-to-br ${
          resolvedTheme === 'dark' 
            ? 'from-[#0A0F1C] via-[#0F1419] to-[#1A1F2E] text-white' 
            : 'from-slate-50 via-blue-50 to-indigo-100 text-slate-900'
        } relative overflow-hidden transition-all duration-500 ease-in-out`}>
      {/* Enhanced Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Animated gradient orbs */}
        <motion.div 
          className={`absolute top-1/4 -left-1/4 w-96 h-96 bg-gradient-to-r ${
            resolvedTheme === 'dark' 
              ? 'from-cyan-500/30 to-blue-500/20' 
              : 'from-blue-400/20 to-indigo-400/15'
          } rounded-full blur-3xl`}
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className={`absolute top-1/3 -right-1/4 w-96 h-96 bg-gradient-to-r ${
            resolvedTheme === 'dark' 
              ? 'from-indigo-500/30 to-purple-500/20' 
              : 'from-purple-400/20 to-pink-400/15'
          } rounded-full blur-3xl`}
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, -40, 0],
            y: [0, 20, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className={`absolute bottom-1/4 left-1/3 w-96 h-96 bg-gradient-to-r ${
            resolvedTheme === 'dark' 
              ? 'from-purple-500/30 to-pink-500/20' 
              : 'from-emerald-400/20 to-teal-400/15'
          } rounded-full blur-3xl`}
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
            x: [0, 30, 0],
            y: [0, -40, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Floating particles */}
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className={`absolute w-1 h-1 ${
                  resolvedTheme === 'dark' 
                    ? 'bg-white/20' 
                    : 'bg-slate-600/30'
                } rounded-full`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
        
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
      </div>

      <Header />
      
      {/* Enhanced Navigation Tabs */}
      <Container size="lg" className="pt-32">
        <NavigationTabs 
          currentView={currentView} 
          setCurrentView={setCurrentView} 
          resolvedTheme={resolvedTheme} 
        />

        {currentView === 'prediction' && (
          <>
            <HeroSection />

            {/* Input Section */}
            <Section spacing="md" className="text-center">
              <Container size="md">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="mb-6"
                >
                  <EnhancedStockInput onSubmit={handleTickerSubmit} />
                </motion.div>

                {/* Enhanced Prediction Mode Toggle */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="flex justify-center"
                >
                  <Card variant="glass" padding="sm" className="p-2 shadow-xl">
                    <div className="flex gap-2">
                      <motion.button
                        onClick={() => setUseAdvancedPrediction(false)}
                        className={`relative px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
                          !useAdvancedPrediction
                            ? resolvedTheme === 'dark' ? 'text-white' : 'text-gray-900'
                            : resolvedTheme === 'dark' 
                              ? 'text-gray-300 hover:text-white' 
                              : 'text-gray-600 hover:text-gray-900'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {!useAdvancedPrediction && (
                          <motion.div
                            layoutId="activeMode"
                            className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl shadow-lg"
                            initial={false}
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                        <Target className={`relative z-10 w-4 h-4 ${
                          !useAdvancedPrediction 
                            ? resolvedTheme === 'dark' ? 'text-white' : 'text-gray-900'
                            : resolvedTheme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`} />
                        <span className="relative z-10">Basic Prediction</span>
                      </motion.button>
                      
                      <motion.button
                        onClick={() => setUseAdvancedPrediction(true)}
                        className={`relative px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
                          useAdvancedPrediction
                            ? resolvedTheme === 'dark' ? 'text-white' : 'text-gray-900'
                            : resolvedTheme === 'dark' 
                              ? 'text-gray-300 hover:text-white' 
                              : 'text-gray-600 hover:text-gray-900'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {useAdvancedPrediction && (
                          <motion.div
                            layoutId="activeMode"
                            className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg"
                            initial={false}
                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                        <Brain className={`relative z-10 w-4 h-4 ${
                          useAdvancedPrediction 
                            ? resolvedTheme === 'dark' ? 'text-white' : 'text-gray-900'
                            : resolvedTheme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                        }`} />
                        <span className="relative z-10">Advanced ML Models</span>
                        {useAdvancedPrediction && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="relative z-10 w-2 h-2 bg-white rounded-full"
                          />
                        )}
                      </motion.button>
                    </div>
                  </Card>
                </motion.div>
              </Container>
            </Section>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8"
        >
              {ticker && (
                useAdvancedPrediction ? 
                  <AdvancedStockPrediction key={`${ticker}-${key}`} ticker={ticker} /> :
                  <StockPrediction key={`${ticker}-${key}`} ticker={ticker} />
              )}
        </motion.div>

            {/* Enhanced Feature Cards - Only show when no ticker is selected */}
            {!ticker && (
              <Section spacing="xl" className="mt-20">
                <Container size="lg">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    className="text-center mb-12"
                  >
                    <h2 className="text-3xl sm:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400">
                      Why Choose StockSage?
                    </h2>
                    <p className="text-lg text-gray-300 max-w-xl mx-auto">
                      Experience the future of stock prediction with our cutting-edge AI technology
                    </p>
                  </motion.div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                      {
                        title: 'Advanced ML Models',
                        description: 'Powered by state-of-the-art machine learning algorithms for accurate predictions',
                        icon: Brain,
                        gradient: 'from-purple-500 to-pink-500',
                        features: ['XGBoost', 'Random Forest', 'Neural Networks'],
                        stats: '99.2% Accuracy'
                      },
                      {
                        title: 'Real-time Data',
                        description: 'Get up-to-the-minute stock data and predictions for informed decisions',
                        icon: Activity,
                        gradient: 'from-cyan-500 to-blue-500',
                        features: ['Live Updates', 'Market Analysis', 'Trend Detection'],
                        stats: 'Real-time Updates'
                      },
                      {
                        title: 'Easy to Use',
                        description: 'Simple and intuitive interface for both beginners and experienced traders',
                        icon: Sparkles,
                        gradient: 'from-emerald-500 to-teal-500',
                        features: ['Intuitive UI', 'Quick Setup', 'Smart Insights'],
                        stats: '5 Min Setup'
                      }
                    ].map((feature) => (
                      <Card
                        key={feature.title}
                        variant="elevated"
                        className={`group relative overflow-hidden p-8 text-center h-full flex flex-col premium-card ${
                          resolvedTheme === 'dark' 
                            ? 'bg-white/5 border-white/10' 
                            : 'bg-white/80 border-slate-200/50'
                        }`}
                        animate={true}
                      >
                        {/* Background gradient */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                        
                        {/* Stats badge */}
                        <div className="absolute top-4 right-4">
                          <Tooltip content={`${feature.stats} accuracy rate`}>
                            <Badge variant="gradient" size="sm" animated>
                              {feature.stats}
                            </Badge>
                          </Tooltip>
                        </div>
                        
                        {/* Icon */}
                        <div className={`relative mb-6 w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-300`}>
                          <feature.icon className="w-10 h-10 text-white" />
                        </div>
                        
                        {/* Content */}
                        <div className="flex-grow flex flex-col justify-center">
                          <h3 className={`text-2xl font-bold mb-4 ${
                            resolvedTheme === 'dark' 
                              ? 'text-white group-hover:text-cyan-300' 
                              : 'text-slate-900 group-hover:text-blue-600'
                          } transition-colors duration-300`}>
                            {feature.title}
                          </h3>
                          <p className={`mb-6 leading-relaxed ${
                            resolvedTheme === 'dark' 
                              ? 'text-gray-300 group-hover:text-gray-200' 
                              : 'text-slate-600 group-hover:text-slate-700'
                          } transition-colors duration-300`}>
                            {feature.description}
                          </p>
                        </div>
                        
                        {/* Features */}
                        <div className="flex flex-wrap gap-2 justify-center">
                          {feature.features.map((tag, index) => (
                            <motion.div
                              key={tag}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.1 }}
                            >
                              <Tooltip content={`Learn more about ${tag}`}>
                                <Badge 
                                  variant="default" 
                                  size="sm"
                                  className="group-hover:scale-105 transition-transform duration-300"
                                >
                                  {tag}
                                </Badge>
                              </Tooltip>
                            </motion.div>
                          ))}
                        </div>
                      </Card>
                    ))}
                  </div>
                </Container>
              </Section>
            )}
          </>
        )}

            <AnimatePresence mode="wait">
              {currentView === 'portfolio' && (
                <motion.div
                  key="portfolio"
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  <PortfolioManager />
                </motion.div>
              )}

              {currentView === 'watchlist' && (
                <motion.div
                  key="watchlist"
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  <WatchlistManager />
                </motion.div>
              )}

              {currentView === 'analytics' && (
                <motion.div
                  key="analytics"
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  <AnalyticsDashboard />
                </motion.div>
              )}
            </AnimatePresence>
      </Container>
      
      {/* Enhanced Footer Component */}
      <Footer />
    </main>
  )
}