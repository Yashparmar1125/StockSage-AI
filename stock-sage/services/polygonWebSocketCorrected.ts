// Corrected Polygon WebSocket service based on official documentation
import { polygonApiCorrected, type PolygonQuote } from './polygonApiCorrected'

export interface PolygonWebSocketMessage {
  ev: string // Event type
  sym: string // Symbol
  p: number // Price
  s: number // Size
  t: number // Timestamp
  x: number // Exchange
}

export interface PolygonWebSocketQuote {
  symbol: string
  price: number
  volume: number
  timestamp: number
  exchange: number
}

class PolygonWebSocketService {
  private ws: WebSocket | null = null
  private apiKey: string
  private subscribedSymbols: Set<string> = new Set()
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5
  private reconnectInterval: number = 3000
  private isConnecting: boolean = false
  private messageHandlers: Map<string, (data: PolygonWebSocketQuote) => void> = new Map()
  private isAuthenticated: boolean = false

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_POLYGON_API_KEY || ''
  }

  // Connect to Polygon WebSocket
  async connect(): Promise<boolean> {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return true
    }

    if (!this.apiKey) {
      console.warn('Polygon API key not available. WebSocket connection skipped.')
      return false
    }

    this.isConnecting = true

    try {
      // Polygon WebSocket URL
      const wsUrl = `wss://socket.polygon.io/stocks`
      
      this.ws = new WebSocket(wsUrl)

      return new Promise((resolve, reject) => {
        if (!this.ws) {
          reject(new Error('Failed to create WebSocket'))
          return
        }

        this.ws.onopen = () => {
          console.log('Connected to Polygon WebSocket')
          this.isConnecting = false
          this.reconnectAttempts = 0
          
          // Authenticate with correct format
          this.ws?.send(JSON.stringify({
            action: 'auth',
            params: this.apiKey
          }))
        }

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data)
            this.handleMessage(data)
            
            // Check if authentication was successful
            if (data.ev === 'status' && data.message === 'authenticated') {
              this.isAuthenticated = true
              console.log('Polygon WebSocket authenticated successfully')
            }
          } catch (error) {
            console.error('Error parsing WebSocket message:', error)
          }
        }

        this.ws.onerror = (error) => {
          console.error('Polygon WebSocket error:', error)
          this.isConnecting = false
          reject(error)
        }

        this.ws.onclose = (event) => {
          console.log('Polygon WebSocket closed:', event.code, event.reason)
          this.isConnecting = false
          this.isAuthenticated = false
          this.ws = null
          
          // Attempt to reconnect if not manually closed
          if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect()
          }
        }

        // Resolve after a short delay to allow authentication
        setTimeout(() => {
          resolve(true)
        }, 1000)
      })
    } catch (error) {
      this.isConnecting = false
      console.error('Failed to connect to Polygon WebSocket:', error)
      return false
    }
  }

  // Disconnect from WebSocket
  disconnect(): void {
    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect')
      this.ws = null
    }
    this.subscribedSymbols.clear()
    this.messageHandlers.clear()
    this.isAuthenticated = false
  }

  // Subscribe to stock symbols
  subscribe(symbols: string[]): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.isAuthenticated) {
      console.warn('WebSocket not connected or not authenticated. Cannot subscribe to symbols.')
      return
    }

    const newSymbols = symbols.filter(symbol => !this.subscribedSymbols.has(symbol))
    
    if (newSymbols.length === 0) {
      return
    }

    // Subscribe to trades for each symbol
    this.ws.send(JSON.stringify({
      action: 'subscribe',
      params: newSymbols.map(symbol => `T.${symbol}`) // T. prefix for trades
    }))

    // Add to subscribed symbols
    newSymbols.forEach(symbol => this.subscribedSymbols.add(symbol))
    
    console.log(`Subscribed to symbols: ${newSymbols.join(', ')}`)
  }

  // Unsubscribe from stock symbols
  unsubscribe(symbols: string[]): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.isAuthenticated) {
      return
    }

    const symbolsToUnsubscribe = symbols.filter(symbol => this.subscribedSymbols.has(symbol))
    
    if (symbolsToUnsubscribe.length === 0) {
      return
    }

    this.ws.send(JSON.stringify({
      action: 'unsubscribe',
      params: symbolsToUnsubscribe.map(symbol => `T.${symbol}`)
    }))

    // Remove from subscribed symbols
    symbolsToUnsubscribe.forEach(symbol => this.subscribedSymbols.delete(symbol))
    
    console.log(`Unsubscribed from symbols: ${symbolsToUnsubscribe.join(', ')}`)
  }

  // Add message handler for a specific symbol
  addMessageHandler(symbol: string, handler: (data: PolygonWebSocketQuote) => void): void {
    this.messageHandlers.set(symbol, handler)
  }

  // Remove message handler for a specific symbol
  removeMessageHandler(symbol: string): void {
    this.messageHandlers.delete(symbol)
  }

  // Handle incoming WebSocket messages
  private handleMessage(data: any): void {
    if (data.ev === 'status') {
      console.log('Polygon WebSocket status:', data.message)
      return
    }

    if (data.ev === 'T') { // Trade event
      const quote: PolygonWebSocketQuote = {
        symbol: data.sym,
        price: data.p,
        volume: data.s,
        timestamp: data.t,
        exchange: data.x
      }

      // Call handler for this symbol
      const handler = this.messageHandlers.get(quote.symbol)
      if (handler) {
        handler(quote)
      }
    }
  }

  // Schedule reconnection
  private scheduleReconnect(): void {
    this.reconnectAttempts++
    console.log(`Scheduling reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`)
    
    setTimeout(() => {
      this.connect().then(() => {
        // Re-subscribe to all symbols after reconnection
        if (this.subscribedSymbols.size > 0) {
          this.subscribe(Array.from(this.subscribedSymbols))
        }
      }).catch((error) => {
        console.error('Reconnection failed:', error)
      })
    }, this.reconnectInterval)
  }

  // Get connection status
  getConnectionStatus(): {
    connected: boolean
    connecting: boolean
    authenticated: boolean
    subscribedSymbols: string[]
    reconnectAttempts: number
  } {
    return {
      connected: this.ws?.readyState === WebSocket.OPEN,
      connecting: this.isConnecting,
      authenticated: this.isAuthenticated,
      subscribedSymbols: Array.from(this.subscribedSymbols),
      reconnectAttempts: this.reconnectAttempts
    }
  }

  // Check if API key is available
  isApiKeyAvailable(): boolean {
    return !!this.apiKey
  }
}

// Export singleton instance
export const polygonWebSocketCorrected = new PolygonWebSocketService()

// Types are already exported above
