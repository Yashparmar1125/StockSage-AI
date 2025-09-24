'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Clock, Star, TrendingUp, X, Zap } from 'lucide-react'

interface EnhancedStockInputProps {
  onSubmit: (ticker: string) => void
}

// Enhanced stock data with more information
const enhancedStockData = {
  'RELIANCE': { name: 'Reliance Industries', sector: 'Energy', description: 'India\'s largest conglomerate' },
  'TCS': { name: 'Tata Consultancy Services', sector: 'Technology', description: 'Global IT services leader' },
  'INFY': { name: 'Infosys', sector: 'Technology', description: 'Digital transformation services' },
  'HDFCBANK': { name: 'HDFC Bank', sector: 'Banking', description: 'India\'s largest private bank' },
  'ICICIBANK': { name: 'ICICI Bank', sector: 'Banking', description: 'Major private sector bank' },
  'SBIN': { name: 'State Bank of India', sector: 'Banking', description: 'India\'s largest public bank' },
  'HINDUNILVR': { name: 'Hindustan Unilever', sector: 'Consumer Goods', description: 'Leading FMCG company' },
  'ITC': { name: 'ITC Limited', sector: 'Consumer Goods', description: 'Diversified conglomerate' },
  'TATAMOTORS': { name: 'Tata Motors', sector: 'Automotive', description: 'Automotive manufacturer' },
  'BHARTIARTL': { name: 'Bharti Airtel', sector: 'Telecom', description: 'India\'s largest telecom' },
  'SUNPHARMA': { name: 'Sun Pharma', sector: 'Healthcare', description: 'India\'s largest pharma' },
  'DRREDDY': { name: 'Dr. Reddy\'s', sector: 'Healthcare', description: 'Global pharma company' },
  'ONGC': { name: 'ONGC', sector: 'Energy', description: 'Oil & gas exploration' },
  'TATASTEEL': { name: 'Tata Steel', sector: 'Metals', description: 'Steel manufacturer' },
  'WIPRO': { name: 'Wipro', sector: 'Technology', description: 'IT services company' },
  'AXISBANK': { name: 'Axis Bank', sector: 'Banking', description: 'Private sector bank' },
  'KOTAKBANK': { name: 'Kotak Bank', sector: 'Banking', description: 'Private sector bank' },
  'BRITANNIA': { name: 'Britannia', sector: 'Consumer Goods', description: 'Food company' },
  'DABUR': { name: 'Dabur', sector: 'Consumer Goods', description: 'Ayurvedic products' },
  'MARICO': { name: 'Marico', sector: 'Consumer Goods', description: 'Personal care products' }
}

const popularStocks = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'SBIN', 'HINDUNILVR', 'ITC']
const trendingStocks = ['ADANIGREEN', 'TATAPOWER', 'NTPC', 'POWERGRID', 'SUNPHARMA', 'DRREDDY']

export default function EnhancedStockInput({ onSubmit }: EnhancedStockInputProps) {
  const [ticker, setTicker] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [isFocused, setIsFocused] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [favoriteStocks, setFavoriteStocks] = useState<string[]>([])
  // const [showCategories, setShowCategories] = useState(false)
  // const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  // Load data from localStorage
  useEffect(() => {
    const savedRecent = localStorage.getItem('stockSage_recentSearches')
    const savedFavorites = localStorage.getItem('stockSage_favoriteStocks')
    
    if (savedRecent) {
      setRecentSearches(JSON.parse(savedRecent))
    }
    if (savedFavorites) {
      setFavoriteStocks(JSON.parse(savedFavorites))
    }
  }, [])

  // Filter suggestions based on input
  useEffect(() => {
    if (ticker.length === 0) {
      setSuggestions([])
      return
    }

    const filtered = Object.keys(enhancedStockData).filter(stock => 
      stock.toLowerCase().includes(ticker.toLowerCase()) ||
      enhancedStockData[stock as keyof typeof enhancedStockData].name.toLowerCase().includes(ticker.toLowerCase())
    ).slice(0, 8)

    setSuggestions(filtered)
  }, [ticker])

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const normalizedTicker = ticker.trim().toUpperCase()
    
    if (normalizedTicker && enhancedStockData[normalizedTicker as keyof typeof enhancedStockData]) {
      onSubmit(normalizedTicker)
      addToRecentSearches(normalizedTicker)
      setTicker('')
      setIsFocused(false)
    }
  }

  // Add to recent searches
  const addToRecentSearches = (stock: string) => {
    const updated = [stock, ...recentSearches.filter(s => s !== stock)].slice(0, 5)
    setRecentSearches(updated)
    localStorage.setItem('stockSage_recentSearches', JSON.stringify(updated))
  }

  // Toggle favorite
  const toggleFavorite = (stock: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const updated = favoriteStocks.includes(stock)
      ? favoriteStocks.filter(s => s !== stock)
      : [...favoriteStocks, stock]
    
    setFavoriteStocks(updated)
    localStorage.setItem('stockSage_favoriteStocks', JSON.stringify(updated))
  }

  // Handle suggestion click
  const handleSuggestionClick = (stock: string) => {
    onSubmit(stock)
    addToRecentSearches(stock)
    setTicker('')
    setIsFocused(false)
  }

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isFocused) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => Math.min(prev + 1, suggestions.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => Math.max(prev - 1, -1))
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          handleSuggestionClick(suggestions[selectedIndex])
        } else if (ticker.trim()) {
          handleSubmit(e)
        }
        break
      case 'Escape':
        setIsFocused(false)
        setSelectedIndex(-1)
        break
    }
  }

  // Get suggestions to show
  const getSuggestionsToShow = () => {
    if (ticker.length > 0) {
      return suggestions
    }
    
    const allSuggestions = []
    if (favoriteStocks.length > 0) {
      allSuggestions.push(...favoriteStocks.slice(0, 3))
    }
    if (recentSearches.length > 0) {
      allSuggestions.push(...recentSearches.slice(0, 3))
    }
    if (allSuggestions.length < 6) {
      allSuggestions.push(...popularStocks.slice(0, 6 - allSuggestions.length))
    }
    
    return [...new Set(allSuggestions)].slice(0, 6)
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <motion.form
        onSubmit={handleSubmit}
        className="relative"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400 dark:text-gray-500 light:text-gray-400" />
          </div>
          
          <input
            ref={inputRef}
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search stocks (e.g., RELIANCE, TCS, HDFC Bank...)"
            className="w-full pl-12 pr-4 py-4 text-lg bg-white/10 dark:bg-white/10 light:bg-gray-100/80 backdrop-blur-xl border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-2xl text-white dark:text-white light:text-gray-900 placeholder-gray-400 dark:placeholder-gray-500 light:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300"
          />
          
          {ticker && (
            <motion.button
              type="button"
              onClick={() => setTicker('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="h-5 w-5 text-gray-400 hover:text-white transition-colors" />
            </motion.button>
          )}
        </div>

        {/* Enhanced Suggestions Dropdown */}
        <AnimatePresence>
          {isFocused && (
            <motion.div
              ref={suggestionsRef}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute top-full left-0 right-0 mt-2 bg-white/10 dark:bg-white/10 light:bg-white/90 backdrop-blur-xl border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-2xl shadow-2xl overflow-hidden z-50"
            >
              {getSuggestionsToShow().length > 0 ? (
                <div className="p-2">
                  {/* Section Headers */}
                  {ticker.length === 0 && (
                    <>
                      {favoriteStocks.length > 0 && (
                        <div className="px-3 py-2 text-xs font-semibold text-gray-400 dark:text-gray-400 light:text-gray-600 flex items-center gap-2">
                          <Star className="w-3 h-3" />
                          Favorites
                        </div>
                      )}
                      {recentSearches.length > 0 && (
                        <div className="px-3 py-2 text-xs font-semibold text-gray-400 dark:text-gray-400 light:text-gray-600 flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          Recent
                        </div>
                      )}
                      {ticker.length === 0 && (
                        <div className="px-3 py-2 text-xs font-semibold text-gray-400 dark:text-gray-400 light:text-gray-600 flex items-center gap-2">
                          <TrendingUp className="w-3 h-3" />
                          Popular
                        </div>
                      )}
                    </>
                  )}
                  
                  {/* Suggestions */}
                  {getSuggestionsToShow().map((stock, index) => {
                    const stockData = enhancedStockData[stock as keyof typeof enhancedStockData]
                    const isSelected = index === selectedIndex
                    const isFavorite = favoriteStocks.includes(stock)
                    
                    return (
                      <motion.button
                        key={stock}
                        onClick={() => handleSuggestionClick(stock)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${
                          isSelected
                            ? 'bg-white/20 dark:bg-white/20 light:bg-gray-200/80'
                            : 'hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-100/80'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                            {stock.slice(0, 2)}
                          </div>
                          <div className="text-left">
                            <div className="font-semibold text-white dark:text-white light:text-gray-900">
                              {stock}
                            </div>
                            {stockData && (
                              <div className="text-sm text-gray-400 dark:text-gray-400 light:text-gray-600">
                                {stockData.name} • {stockData.sector}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {stockData && (
                            <div className="px-2 py-1 bg-white/10 dark:bg-white/10 light:bg-gray-200/80 rounded-lg text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">
                              {stockData.sector}
                            </div>
                          )}
                          <motion.button
                            onClick={(e) => toggleFavorite(stock, e)}
                            className="p-1 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-200/80 transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Star 
                              className={`w-4 h-4 ${
                                isFavorite 
                                  ? 'text-yellow-400 fill-yellow-400' 
                                  : 'text-gray-400 dark:text-gray-400 light:text-gray-600'
                              }`} 
                            />
                          </motion.button>
                        </div>
                      </motion.button>
                    )
                  })}
                </div>
              ) : (
                <div className="p-6 text-center">
                  <div className="text-gray-400 dark:text-gray-400 light:text-gray-600 mb-2">
                    No stocks found
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-500 light:text-gray-500">
                    Try searching for popular stocks like RELIANCE, TCS, or HDFCBANK
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.form>

      {/* Quick Access Pills */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-6 flex flex-wrap gap-2 justify-center"
      >
        {trendingStocks.slice(0, 4).map((stock, index) => (
          <motion.button
            key={stock}
            onClick={() => handleSuggestionClick(stock)}
            className="px-4 py-2 bg-white/5 dark:bg-white/5 light:bg-gray-100/80 border border-white/10 dark:border-white/10 light:border-gray-200/50 rounded-full text-sm text-gray-300 dark:text-gray-300 light:text-gray-700 hover:text-white dark:hover:text-white light:hover:text-gray-900 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-200/80 transition-all duration-300 flex items-center gap-2"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Zap className="w-3 h-3 text-yellow-400" />
            {stock}
          </motion.button>
        ))}
      </motion.div>
    </div>
  )
}
