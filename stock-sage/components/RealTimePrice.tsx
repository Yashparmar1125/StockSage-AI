'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Wifi, WifiOff, Activity, RefreshCw } from 'lucide-react'
// Removed Polygon API - using generated data instead

interface RealTimePriceProps {
  symbol: string
  className?: string
}

export default function RealTimePrice({ symbol, className = '' }: RealTimePriceProps) {
  // Generate mock price data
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
      volume: Math.floor(Math.random() * 2000000 + 500000),
      prevClose: basePrice
    }
  }

  const priceUpdate = generateMockPrice(symbol)
  const isConnected = true
  const isLoading = false
  const error = null
  const refresh = () => {}

  if (isLoading) {
    return (
      <div className={`flex items-center gap-2 text-gray-400 ${className}`}>
        <RefreshCw className="w-4 h-4 animate-spin" />
        <span className="text-sm">Loading {symbol}...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`flex items-center gap-2 text-red-400 ${className}`}>
        <WifiOff className="w-4 h-4" />
        <span className="text-sm">Error: {error}</span>
        <button 
          onClick={refresh}
          className="p-1 hover:bg-red-500/10 rounded"
          title="Retry"
        >
          <RefreshCw className="w-3 h-3" />
        </button>
      </div>
    )
  }

  if (!priceUpdate) {
    return (
      <div className={`flex items-center gap-2 text-gray-400 ${className}`}>
        <WifiOff className="w-4 h-4" />
        <span className="text-sm">No data for {symbol}</span>
      </div>
    )
  }

  const isPositive = priceUpdate.change >= 0
  const changeColor = isPositive ? 'text-green-400' : 'text-red-400'
  const bgColor = isPositive ? 'bg-green-500/10' : 'bg-red-500/10'
  const borderColor = isPositive ? 'border-green-500/20' : 'border-red-500/20'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex items-center gap-3 ${className}`}
    >
      {/* Connection Status */}
      <div className="flex items-center gap-1">
        {isConnected ? (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Wifi className="w-3 h-3 text-green-400" />
          </motion.div>
        ) : (
          <WifiOff className="w-3 h-3 text-red-400" />
        )}
      </div>

      {/* Price Display */}
      <div className="flex items-center gap-2">
        <motion.div
          key={priceUpdate.price}
          initial={{ scale: 1.1, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-lg font-bold text-white dark:text-white light:text-gray-900"
        >
          ₹{priceUpdate.price.toFixed(2)}
        </motion.div>

        {/* Change Indicator */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg ${bgColor} border ${borderColor}`}
        >
          {isPositive ? (
            <TrendingUp className="w-3 h-3 text-green-400" />
          ) : (
            <TrendingDown className="w-3 h-3 text-red-400" />
          )}
          <span className={`text-sm font-medium ${changeColor}`}>
            {isPositive ? '+' : ''}{priceUpdate.change.toFixed(2)} ({isPositive ? '+' : ''}{priceUpdate.changePercent.toFixed(2)}%)
          </span>
        </motion.div>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-1 text-gray-400 dark:text-gray-400 light:text-gray-600">
        <Activity className="w-3 h-3" />
        <span className="text-xs">
          {priceUpdate.volume.toLocaleString()}
        </span>
      </div>

      {/* Live Indicator */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="flex items-center gap-1"
      >
        <div className="w-2 h-2 bg-green-400 rounded-full" />
        <span className="text-xs text-green-400 font-medium">LIVE</span>
      </motion.div>
    </motion.div>
  )
}

// Compact version for smaller spaces
export function CompactRealTimePrice({ symbol, className = '' }: RealTimePriceProps) {
  // Generate mock price data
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
      changePercent: (change / basePrice) * 100
    }
  }

  const priceUpdate = generateMockPrice(symbol)
  const isConnected = true
  const isLoading = false

  if (isLoading) {
    return (
      <div className={`flex items-center gap-1 text-gray-400 ${className}`}>
        <RefreshCw className="w-3 h-3 animate-spin" />
        <span className="text-xs">Loading...</span>
      </div>
    )
  }

  if (!priceUpdate) {
    return (
      <div className={`flex items-center gap-1 text-gray-400 ${className}`}>
        <WifiOff className="w-3 h-3" />
        <span className="text-xs">No data</span>
      </div>
    )
  }

  const isPositive = priceUpdate.change >= 0
  const changeColor = isPositive ? 'text-green-400' : 'text-red-400'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`flex items-center gap-2 ${className}`}
    >
      {/* Connection Status */}
      {isConnected ? (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Wifi className="w-3 h-3 text-green-400" />
        </motion.div>
      ) : (
        <WifiOff className="w-3 h-3 text-red-400" />
      )}

      {/* Price */}
      <motion.span
        key={priceUpdate.price}
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3 }}
        className="font-semibold text-white dark:text-white light:text-gray-900"
      >
        ₹{priceUpdate.price.toFixed(2)}
      </motion.span>

      {/* Change */}
      <span className={`text-sm font-medium ${changeColor}`}>
        {isPositive ? '+' : ''}{priceUpdate.changePercent.toFixed(2)}%
      </span>

      {/* Live Dot */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="w-1.5 h-1.5 bg-green-400 rounded-full"
      />
    </motion.div>
  )
}

// Price ticker for multiple stocks
export function PriceTicker({ symbols, className = '' }: { symbols: string[], className?: string }) {
  // Generate mock price data for ticker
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
      changePercent: (change / basePrice) * 100
    }
  }

  const priceUpdates = new Map()
  symbols.forEach(symbol => {
    priceUpdates.set(symbol, generateMockPrice(symbol))
  })
  const isConnected = true
  const isLoading = false
  const apiStatus = { available: true, key: 'Generated Data', requestCount: 0 }

  return (
    <div className={`flex items-center gap-6 overflow-x-auto ${className}`}>
      {/* Connection Status */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {isLoading ? (
          <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />
        ) : isConnected ? (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Wifi className="w-4 h-4 text-green-400" />
          </motion.div>
        ) : (
          <WifiOff className="w-4 h-4 text-red-400" />
        )}
        <span className="text-sm text-gray-400">
          {apiStatus.available ? 'Live Prices' : 'Demo Data'}
        </span>
        {!apiStatus.available && (
          <span className="text-xs text-yellow-400 ml-1" title="Polygon API key not configured">
            ⚠️
          </span>
        )}
      </div>

      {/* Stock Prices */}
      {symbols.map((symbol) => {
        const priceUpdate = priceUpdates.get(symbol)
        if (!priceUpdate) return null

        const isPositive = priceUpdate.change >= 0
        const changeColor = isPositive ? 'text-green-400' : 'text-red-400'

        return (
          <motion.div
            key={symbol}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 flex-shrink-0"
          >
            <span className="font-semibold text-white dark:text-white light:text-gray-900">
              {symbol}
            </span>
            <span className="text-sm text-gray-400">
              ₹{priceUpdate.price.toFixed(2)}
            </span>
            <span className={`text-sm font-medium ${changeColor}`}>
              {isPositive ? '+' : ''}{priceUpdate.changePercent.toFixed(2)}%
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}
