'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

interface WebSocketMessage {
  type: string
  data: any
  timestamp: number
}

interface StockPriceUpdate {
  symbol: string
  price: number
  change: number
  changePercent: number
  volume: number
  timestamp: number
}

interface UseWebSocketOptions {
  url: string
  reconnectInterval?: number
  maxReconnectAttempts?: number
  onMessage?: (message: WebSocketMessage) => void
  onError?: (error: Event) => void
  onOpen?: () => void
  onClose?: () => void
}

export function useWebSocket({
  url,
  reconnectInterval = 3000,
  maxReconnectAttempts = 5,
  onMessage,
  onError,
  onOpen,
  onClose
}: UseWebSocketOptions) {
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null)
  
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const isManualCloseRef = useRef(false)

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return
    }

    try {
      const ws = new WebSocket(url)
      wsRef.current = ws

      ws.onopen = () => {
        setIsConnected(true)
        setError(null)
        reconnectAttemptsRef.current = 0
        onOpen?.()
      }

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data)
          setLastMessage(message)
          onMessage?.(message)
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err)
        }
      }

      ws.onerror = (event) => {
        setError('WebSocket connection error')
        onError?.(event)
      }

      ws.onclose = () => {
        setIsConnected(false)
        onClose?.()

        if (!isManualCloseRef.current && reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current++
          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, reconnectInterval)
        }
      }
    } catch (err) {
      setError('Failed to create WebSocket connection')
    }
  }, [url, reconnectInterval, maxReconnectAttempts, onMessage, onError, onOpen, onClose])

  const disconnect = useCallback(() => {
    isManualCloseRef.current = true
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    if (wsRef.current) {
      wsRef.current.close()
    }
  }, [])

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
    }
  }, [])

  useEffect(() => {
    connect()
    
    return () => {
      disconnect()
    }
  }, [connect, disconnect])

  return {
    isConnected,
    error,
    lastMessage,
    sendMessage,
    connect,
    disconnect
  }
}

// Hook specifically for stock price updates
export function useStockPriceUpdates(symbols: string[]) {
  const [priceUpdates, setPriceUpdates] = useState<Map<string, StockPriceUpdate>>(new Map())
  const [isConnected, setIsConnected] = useState(false)

  const { sendMessage } = useWebSocket({
    url: process.env.NODE_ENV === 'production' 
      ? 'wss://stocksage-api.herokuapp.com/ws' 
      : 'ws://localhost:8000/ws',
    onMessage: (message) => {
      if (message.type === 'price_update') {
        const update: StockPriceUpdate = message.data
        setPriceUpdates(prev => new Map(prev.set(update.symbol, update)))
      } else if (message.type === 'connection_status') {
        setIsConnected(message.data.connected)
      }
    },
    onOpen: () => {
      // Subscribe to price updates for the given symbols
      sendMessage({
        type: 'subscribe',
        symbols: symbols
      })
    },
    onError: (error) => {
      console.error('WebSocket error:', error)
    }
  })

  // Subscribe to new symbols when they change
  useEffect(() => {
    if (symbols.length > 0) {
      sendMessage({
        type: 'subscribe',
        symbols: symbols
      })
    }
  }, [symbols, sendMessage])

  return {
    priceUpdates,
    isConnected,
    getPriceUpdate: (symbol: string) => priceUpdates.get(symbol)
  }
}

// Mock WebSocket for development (when real WebSocket is not available)
export function useMockStockPriceUpdates(symbols: string[]) {
  const [priceUpdates, setPriceUpdates] = useState<Map<string, StockPriceUpdate>>(new Map())
  const [isConnected, setIsConnected] = useState(true)

  useEffect(() => {
    if (symbols.length === 0) return

    // Generate mock price updates
    const generateMockUpdate = (symbol: string): StockPriceUpdate => {
      const basePrice = Math.random() * 1000 + 100
      const change = (Math.random() - 0.5) * 20
      const changePercent = (change / basePrice) * 100
      
      return {
        symbol,
        price: basePrice,
        change,
        changePercent,
        volume: Math.floor(Math.random() * 1000000),
        timestamp: Date.now()
      }
    }

    // Initial prices
    const initialUpdates = new Map<string, StockPriceUpdate>()
    symbols.forEach(symbol => {
      initialUpdates.set(symbol, generateMockUpdate(symbol))
    })
    setPriceUpdates(initialUpdates)

    // Update prices every 2-5 seconds
    const interval = setInterval(() => {
      setPriceUpdates(prev => {
        const newUpdates = new Map(prev)
        symbols.forEach(symbol => {
          const current = newUpdates.get(symbol)
          if (current) {
            const change = (Math.random() - 0.5) * 10
            const newPrice = Math.max(50, current.price + change)
            const changePercent = (change / current.price) * 100
            
            newUpdates.set(symbol, {
              ...current,
              price: newPrice,
              change: change,
              changePercent: changePercent,
              volume: current.volume + Math.floor(Math.random() * 10000),
              timestamp: Date.now()
            })
          }
        })
        return newUpdates
      })
    }, Math.random() * 3000 + 2000)

    return () => clearInterval(interval)
  }, [symbols])

  return {
    priceUpdates,
    isConnected,
    getPriceUpdate: (symbol: string) => priceUpdates.get(symbol)
  }
}
