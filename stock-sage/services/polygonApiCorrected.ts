// Corrected Polygon API service based on official documentation
export interface PolygonQuote {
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

export interface PolygonAggregate {
  symbol: string
  price: number
  change: number
  changePercent: number
  volume: number
  timestamp: number
  high: number
  low: number
  open: number
  close: number
}

class PolygonApiService {
  private apiKey: string
  private baseUrl: string = 'https://api.polygon.io'
  private wsUrl: string = 'wss://socket.polygon.io/stocks'

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_POLYGON_API_KEY || ''
    
    if (!this.apiKey) {
      console.warn('Polygon API key not found. Using mock data instead.')
    }
  }

  // Get real-time quote for a single stock using correct endpoint
  async getQuote(symbol: string): Promise<PolygonQuote | null> {
    if (!this.apiKey) {
      return this.getMockQuote(symbol)
    }

    try {
      // Use the correct endpoint for last trade
      const response = await fetch(
        `${this.baseUrl}/v2/last/trade/${symbol}?apikey=${this.apiKey}`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.status === 'OK' && data.results) {
        const trade = data.results
        return {
          symbol: symbol,
          price: trade.p, // Price
          change: 0, // Will be calculated with previous close
          changePercent: 0, // Will be calculated with previous close
          volume: trade.s || 0, // Size
          timestamp: trade.t, // Timestamp
          high: trade.p, // Single trade, so high = price
          low: trade.p,  // Single trade, so low = price
          open: trade.p, // Single trade, so open = price
          previousClose: 0 // Will be fetched separately
        }
      }
      
      return null
    } catch (error) {
      console.error('Error fetching quote from Polygon API:', error)
      return this.getMockQuote(symbol)
    }
  }

  // Get previous close for change calculation using correct endpoint
  async getPreviousClose(symbol: string): Promise<number> {
    if (!this.apiKey) {
      return 100 // Mock previous close
    }

    try {
      // Use the correct endpoint for previous close
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const dateStr = yesterday.toISOString().split('T')[0]

      const response = await fetch(
        `${this.baseUrl}/v1/open-close/${symbol}/${dateStr}?apikey=${this.apiKey}`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.status === 'OK') {
        return data.close
      }
      
      return 100 // Default fallback
    } catch (error) {
      console.error('Error fetching previous close from Polygon API:', error)
      return 100 // Default fallback
    }
  }

  // Get aggregates (OHLCV data) for a stock using correct endpoint
  async getAggregates(symbol: string, timespan: string = 'day', limit: number = 30): Promise<PolygonAggregate[]> {
    if (!this.apiKey) {
      return this.getMockAggregates(symbol, limit)
    }

    try {
      const to = new Date()
      const from = new Date()
      from.setDate(from.getDate() - limit)

      // Use the correct endpoint for aggregates
      const response = await fetch(
        `${this.baseUrl}/v2/aggs/ticker/${symbol}/range/1/${timespan}/${from.toISOString().split('T')[0]}/${to.toISOString().split('T')[0]}?apikey=${this.apiKey}`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.status === 'OK' && data.results) {
        return data.results.map((result: any) => ({
          symbol: symbol,
          price: result.c, // Close price
          change: result.c - result.o, // Close - Open
          changePercent: ((result.c - result.o) / result.o) * 100,
          volume: result.v,
          timestamp: result.t,
          high: result.h,
          low: result.l,
          open: result.o,
          close: result.c
        }))
      }
      
      return []
    } catch (error) {
      console.error('Error fetching aggregates from Polygon API:', error)
      return this.getMockAggregates(symbol, limit)
    }
  }

  // Get multiple quotes at once with proper rate limiting
  async getMultipleQuotes(symbols: string[]): Promise<PolygonQuote[]> {
    const quotes: PolygonQuote[] = []
    
    // Process in batches to avoid rate limits
    const batchSize = 5
    for (let i = 0; i < symbols.length; i += batchSize) {
      const batch = symbols.slice(i, i + batchSize)
      const batchPromises = batch.map(symbol => this.getQuote(symbol))
      const batchResults = await Promise.all(batchPromises)
      
      quotes.push(...batchResults.filter(quote => quote !== null) as PolygonQuote[])
      
      // Add delay between batches to respect rate limits
      if (i + batchSize < symbols.length) {
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }
    
    return quotes
  }

  // Mock data for development/testing
  private getMockQuote(symbol: string): PolygonQuote {
    const basePrice = Math.random() * 1000 + 100
    const change = (Math.random() - 0.5) * 20
    const changePercent = (change / basePrice) * 100
    
    return {
      symbol,
      price: basePrice,
      change,
      changePercent,
      volume: Math.floor(Math.random() * 1000000),
      timestamp: Date.now(),
      high: basePrice + Math.random() * 10,
      low: basePrice - Math.random() * 10,
      open: basePrice + (Math.random() - 0.5) * 5,
      previousClose: basePrice - change
    }
  }

  private getMockAggregates(symbol: string, limit: number): PolygonAggregate[] {
    const aggregates: PolygonAggregate[] = []
    let basePrice = Math.random() * 1000 + 100
    
    for (let i = 0; i < limit; i++) {
      const change = (Math.random() - 0.5) * 10
      const newPrice = Math.max(50, basePrice + change)
      const changePercent = (change / basePrice) * 100
      
      aggregates.push({
        symbol,
        price: newPrice,
        change,
        changePercent,
        volume: Math.floor(Math.random() * 1000000),
        timestamp: Date.now() - (limit - i) * 24 * 60 * 60 * 1000, // Daily timestamps
        high: newPrice + Math.random() * 5,
        low: newPrice - Math.random() * 5,
        open: basePrice,
        close: newPrice
      })
      
      basePrice = newPrice
    }
    
    return aggregates
  }

  // Check if API key is available
  isApiKeyAvailable(): boolean {
    return !!this.apiKey
  }

  // Get API status
  getApiStatus(): { available: boolean; key: string } {
    return {
      available: !!this.apiKey,
      key: this.apiKey ? `${this.apiKey.substring(0, 8)}...` : 'Not set'
    }
  }
}

// Export singleton instance
export const polygonApiCorrected = new PolygonApiService()

// Types are already exported above
