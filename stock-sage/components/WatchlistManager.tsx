'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Star, 
  StarOff, 
  Trash2, 
  TrendingUp, 
  TrendingDown,
  RefreshCw,
  Search,
  Grid,
  List
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
// Removed Polygon API - using generated data instead
import EnhancedStockInput from './EnhancedStockInput'

export default function WatchlistManager() {
  const { user, addToWatchlist, removeFromWatchlist, addToFavorites, removeFromFavorites } = useAuth()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState<'symbol' | 'price' | 'change'>('symbol')
  const [filter, setFilter] = useState('')
  const [showAddStock, setShowAddStock] = useState(false)

  const watchlistSymbols = user?.preferences.watchlist || []
  // Generate mock price data for watchlist
  const generateMockPrice = (symbol: string) => {
    const basePrices: { [key: string]: number } = {
      'RELIANCE': 2500,
      'TCS': 3500,
      'HDFCBANK': 1500,
      'INFY': 1400,
      'ICICIBANK': 900,
      'SBIN': 600,
      'ADANIGREEN': 500,
      'TATAMOTORS': 400,
      'BHARTIARTL': 800,
      'SUNPHARMA': 1000
    }
    const basePrice = basePrices[symbol] || 100
    const change = (Math.random() - 0.5) * basePrice * 0.05
    return {
      price: basePrice + change,
      change: change,
      changePercent: (change / basePrice) * 100,
      volume: Math.floor(Math.random() * 2000000 + 500000)
    }
  }

  const priceUpdates = new Map()
  watchlistSymbols.forEach(symbol => {
    priceUpdates.set(symbol, generateMockPrice(symbol))
  })
  const isLoading = false

  const handleAddStock = (symbol: string) => {
    addToWatchlist(symbol)
    setShowAddStock(false)
  }

  const handleRemoveStock = (symbol: string) => {
    removeFromWatchlist(symbol)
  }

  const handleToggleFavorite = (symbol: string) => {
    const isFavorite = user?.preferences.favoriteStocks.includes(symbol)
    if (isFavorite) {
      removeFromFavorites(symbol)
    } else {
      addToFavorites(symbol)
    }
  }

  // Get sorted and filtered stocks
  const getSortedStocks = () => {
    if (!priceUpdates) return []

    const stocks = Array.from(priceUpdates.values())
      .filter(stock => 
        stock.symbol.toLowerCase().includes(filter.toLowerCase())
      )
      .sort((a, b) => {
        switch (sortBy) {
          case 'price':
            return b.price - a.price
          case 'change':
            return b.changePercent - a.changePercent
          default:
            return a.symbol.localeCompare(b.symbol)
        }
      })

    return stocks
  }

  const sortedStocks = getSortedStocks()

  if (!user) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center">
          <Star className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-semibold text-white dark:text-white light:text-gray-900 mb-2">
          Sign in to manage your watchlist
        </h3>
        <p className="text-gray-400 dark:text-gray-400 light:text-gray-600">
          Create an account to track your favorite stocks
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white dark:text-white light:text-gray-900 flex items-center gap-2">
            <Star className="w-6 h-6 text-yellow-400" />
            My Watchlist
          </h2>
          <p className="text-gray-400 dark:text-gray-400 light:text-gray-600">
            Track your favorite stocks and get real-time updates
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Add Stock Button */}
          <motion.button
            onClick={() => setShowAddStock(!showAddStock)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-4 h-4" />
            Add Stock
          </motion.button>

          {/* View Mode Toggle */}
          <div className="flex bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-white/20 dark:bg-white/20 light:bg-gray-200/80 text-white dark:text-white light:text-gray-900'
                  : 'text-gray-400 dark:text-gray-400 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-gray-900'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'bg-white/20 dark:bg-white/20 light:bg-gray-200/80 text-white dark:text-white light:text-gray-900'
                  : 'text-gray-400 dark:text-gray-400 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-gray-900'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Stock Form */}
      <AnimatePresence>
        {showAddStock && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl p-6 border border-white/10 dark:border-white/10 light:border-gray-200/50"
          >
            <h3 className="text-lg font-semibold text-white dark:text-white light:text-gray-900 mb-4">
              Add Stock to Watchlist
            </h3>
            <EnhancedStockInput onSubmit={handleAddStock} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters and Sort */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search stocks..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-100/80 border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-xl text-white dark:text-white light:text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'symbol' | 'price' | 'change')}
          className="px-4 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-100/80 border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-xl text-white dark:text-white light:text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        >
          <option value="symbol">Sort by Symbol</option>
          <option value="price">Sort by Price</option>
          <option value="change">Sort by Change</option>
        </select>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin mr-2" />
          <span className="text-gray-400 dark:text-gray-400 light:text-gray-600">
            Loading watchlist data...
          </span>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && sortedStocks.length === 0 && watchlistSymbols.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-2xl flex items-center justify-center">
            <Star className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-semibold text-white dark:text-white light:text-gray-900 mb-2">
            Your watchlist is empty
          </h3>
          <p className="text-gray-400 dark:text-gray-400 light:text-gray-600 mb-6">
            Add stocks to start tracking their performance
          </p>
          <motion.button
            onClick={() => setShowAddStock(true)}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Add Your First Stock
          </motion.button>
        </div>
      )}

      {/* No Results */}
      {!isLoading && watchlistSymbols.length > 0 && sortedStocks.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-gray-500 to-gray-600 rounded-2xl flex items-center justify-center">
            <Search className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-semibold text-white dark:text-white light:text-gray-900 mb-2">
            No stocks found
          </h3>
          <p className="text-gray-400 dark:text-gray-400 light:text-gray-600">
            Try adjusting your search or filter
          </p>
        </div>
      )}

      {/* Stock Grid/List */}
      {!isLoading && sortedStocks.length > 0 && (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
        }>
          {sortedStocks.map((stock, index) => {
            const isFavorite = user?.preferences.favoriteStocks.includes(stock.symbol)
            const isPositive = stock.change >= 0

            return (
              <motion.div
                key={stock.symbol}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-white/5 dark:bg-white/5 light:bg-gray-100/80 backdrop-blur-xl border border-white/10 dark:border-white/10 light:border-gray-200/50 rounded-xl p-6 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-200/80 transition-all duration-300 ${
                  viewMode === 'list' ? 'flex items-center justify-between' : ''
                }`}
              >
                <div className={viewMode === 'list' ? 'flex items-center gap-4' : ''}>
                  {/* Stock Logo */}
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-lg mb-4">
                    {stock.symbol.slice(0, 2)}
                  </div>

                  <div className={viewMode === 'list' ? 'flex-1' : ''}>
                    {/* Symbol and Name */}
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-white dark:text-white light:text-gray-900">
                        {stock.symbol}
                      </h3>
                      <button
                        onClick={() => handleToggleFavorite(stock.symbol)}
                        className="p-1 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-200/80 transition-colors"
                      >
                        {isFavorite ? (
                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        ) : (
                          <StarOff className="w-4 h-4 text-gray-400 dark:text-gray-400 light:text-gray-600" />
                        )}
                      </button>
                    </div>

                    {/* Price and Change */}
                    <div className="space-y-1">
                      <div className="text-2xl font-bold text-white dark:text-white light:text-gray-900">
                        ₹{stock.price.toFixed(2)}
                      </div>
                      <div className={`flex items-center gap-1 text-sm font-medium ${
                        isPositive ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {isPositive ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : (
                          <TrendingDown className="w-4 h-4" />
                        )}
                        {isPositive ? '+' : ''}{stock.change.toFixed(2)} ({isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRemoveStock(stock.symbol)}
                    className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                    title="Remove from watchlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
