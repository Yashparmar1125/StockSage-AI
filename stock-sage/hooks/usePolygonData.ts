'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { polygonApiCorrected as polygonApi, type PolygonQuote } from '@/services/polygonApiCorrected'
import { polygonWebSocketCorrected as polygonWebSocket, type PolygonWebSocketQuote } from '@/services/polygonWebSocketCorrected'

export interface StockPriceUpdate {
  symbol: string
  price: number
  change: number
  changePercent: number
  volume: number
  timestamp: number
  high: number
  low: number
  open: number
  previousClose: number
}

interface UsePolygonDataOptions {
  symbols: string[]
  enableWebSocket?: boolean
  updateInterval?: number
  onError?: (error: Error) => void
}

export function usePolygonData({
  symbols,
  enableWebSocket = true,
  updateInterval = 30000, // 30 seconds
  onError
}: UsePolygonDataOptions) {
  const [priceUpdates, setPriceUpdates] = useState<Map<string, StockPriceUpdate>>(new Map())
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [apiStatus, setApiStatus] = useState<{ available: boolean; key: string }>({ available: false, key: '' })

  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const previousClosesRef = useRef<Map<string, number>>(new Map())

  // Initialize API status
  useEffect(() => {
    setApiStatus(polygonApi.getApiStatus())
  }, [])

  // Fetch initial data and previous closes
  const fetchInitialData = useCallback(async () => {
    if (symbols.length === 0) return

    setIsLoading(true)
    setError(null)

    try {
      // Fetch previous closes for all symbols
      const previousClosePromises = symbols.map(async (symbol) => {
        const previousClose = await polygonApi.getPreviousClose(symbol)
        previousClosesRef.current.set(symbol, previousClose)
        return { symbol, previousClose }
      })

      await Promise.all(previousClosePromises)

      // Fetch current quotes
      const quotes = await polygonApi.getMultipleQuotes(symbols)
      
      const updates = new Map<string, StockPriceUpdate>()
      
      quotes.forEach(quote => {
        const previousClose = previousClosesRef.current.get(quote.symbol) || quote.price
        const change = quote.price - previousClose
        const changePercent = (change / previousClose) * 100

        updates.set(quote.symbol, {
          symbol: quote.symbol,
          price: quote.price,
          change,
          changePercent,
          volume: quote.volume,
          timestamp: quote.timestamp,
          high: quote.high,
          low: quote.low,
          open: quote.open,
          previousClose
        })
      })

      setPriceUpdates(updates)
      setIsConnected(true)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch data')
      setError(error.message)
      onError?.(error)
      setIsConnected(false)
    } finally {
      setIsLoading(false)
    }
  }, [symbols, onError])

  // Update single stock price
  const updateStockPrice = useCallback((symbol: string, quote: PolygonWebSocketQuote) => {
    setPriceUpdates(prev => {
      const current = prev.get(symbol)
      const previousClose = previousClosesRef.current.get(symbol) || quote.price
      const change = quote.price - previousClose
      const changePercent = (change / previousClose) * 100

      const updated = new Map(prev)
      updated.set(symbol, {
        symbol,
        price: quote.price,
        change,
        changePercent,
        volume: quote.volume,
        timestamp: quote.timestamp,
        high: current?.high || quote.price,
        low: current?.low || quote.price,
        open: current?.open || quote.price,
        previousClose
      })

      return updated
    })
  }, [])

  // Setup WebSocket connection
  useEffect(() => {
    if (!enableWebSocket || !polygonWebSocket.isApiKeyAvailable() || symbols.length === 0) {
      return
    }

    const connectWebSocket = async () => {
      try {
        const connected = await polygonWebSocket.connect()
        if (connected) {
          setIsConnected(true)
          
          // Subscribe to symbols
          polygonWebSocket.subscribe(symbols)
          
          // Add message handlers
          symbols.forEach(symbol => {
            polygonWebSocket.addMessageHandler(symbol, (quote) => {
              updateStockPrice(symbol, quote)
            })
          })
        }
      } catch (error) {
        console.error('WebSocket connection failed:', error)
        setIsConnected(false)
      }
    }

    connectWebSocket()

    return () => {
      // Cleanup WebSocket handlers
      symbols.forEach(symbol => {
        polygonWebSocket.removeMessageHandler(symbol)
      })
    }
  }, [symbols, enableWebSocket, updateStockPrice])

  // Setup polling fallback
  useEffect(() => {
    if (enableWebSocket && polygonWebSocket.isApiKeyAvailable()) {
      return // WebSocket is handling updates
    }

    // Use polling as fallback
    const startPolling = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }

      intervalRef.current = setInterval(async () => {
        try {
          const quotes = await polygonApi.getMultipleQuotes(symbols)
          
          const updates = new Map<string, StockPriceUpdate>()
          
          quotes.forEach(quote => {
            const previousClose = previousClosesRef.current.get(quote.symbol) || quote.price
            const change = quote.price - previousClose
            const changePercent = (change / previousClose) * 100

            updates.set(quote.symbol, {
              symbol: quote.symbol,
              price: quote.price,
              change,
              changePercent,
              volume: quote.volume,
              timestamp: quote.timestamp,
              high: quote.high,
              low: quote.low,
              open: quote.open,
              previousClose
            })
          })

          setPriceUpdates(updates)
          setIsConnected(true)
        } catch (error) {
          console.error('Polling error:', error)
          setIsConnected(false)
        }
      }, updateInterval)
    }

    startPolling()

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [symbols, enableWebSocket, updateInterval])

  // Fetch initial data when symbols change
  useEffect(() => {
    fetchInitialData()
  }, [fetchInitialData])

  // Get price update for a specific symbol
  const getPriceUpdate = useCallback((symbol: string): StockPriceUpdate | undefined => {
    return priceUpdates.get(symbol)
  }, [priceUpdates])

  // Refresh data manually
  const refresh = useCallback(() => {
    fetchInitialData()
  }, [fetchInitialData])

  // Get connection status
  const getConnectionStatus = useCallback(() => {
    if (enableWebSocket && polygonWebSocket.isApiKeyAvailable()) {
      return polygonWebSocket.getConnectionStatus()
    }
    
    return {
      connected: isConnected,
      connecting: isLoading,
      subscribedSymbols: symbols,
      reconnectAttempts: 0
    }
  }, [enableWebSocket, isConnected, isLoading, symbols])

  return {
    priceUpdates,
    isConnected,
    isLoading,
    error,
    apiStatus,
    getPriceUpdate,
    refresh,
    getConnectionStatus
  }
}

// Hook for single stock
export function usePolygonStock(symbol: string, options?: Omit<UsePolygonDataOptions, 'symbols'>) {
  return usePolygonData({
    symbols: [symbol],
    ...options
  })
}

// Hook for multiple stocks
export function usePolygonStocks(symbols: string[], options?: Omit<UsePolygonDataOptions, 'symbols'>) {
  return usePolygonData({
    symbols,
    ...options
  })
}
