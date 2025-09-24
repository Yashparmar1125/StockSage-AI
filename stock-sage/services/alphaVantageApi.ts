// Alpha Vantage API service for advanced charting and technical indicators
export interface AlphaVantageQuote {
  '01. symbol': string
  '02. open': string
  '03. high': string
  '04. low': string
  '05. price': string
  '06. volume': string
  '07. latest trading day': string
  '08. previous close': string
  '09. change': string
  '10. change percent': string
}

export interface AlphaVantageTimeSeries {
  'Meta Data': {
    '1. Information': string
    '2. Symbol': string
    '3. Last Refreshed': string
    '4. Interval': string
    '5. Output Size': string
    '6. Time Zone': string
  }
  'Time Series (Daily)': {
    [date: string]: {
      '1. open': string
      '2. high': string
      '3. low': string
      '4. close': string
      '5. volume': string
    }
  }
}

export interface AlphaVantageTechnicalIndicator {
  'Meta Data': {
    '1: Symbol': string
    '2: Indicator': string
    '3: Last Refreshed': string
    '4: Interval': string
    '5: Time Period': string
    '6: Series Type': string
    '7: Time Zone': string
  }
  [indicatorName: string]: {
    [date: string]: string
  } | {
    '1: Symbol': string
    '2: Indicator': string
    '3: Last Refreshed': string
    '4: Interval': string
    '5: Time Period': string
    '6: Series Type': string
    '7: Time Zone': string
  }
}

export interface ProcessedOHLCData {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface ProcessedTechnicalData {
  date: string
  value: number
}

class AlphaVantageApiService {
  private apiKey: string
  private baseUrl: string = 'https://www.alphavantage.co/query'
  private requestCount: number = 0
  private lastRequestTime: number = 0
  private readonly RATE_LIMIT_MS = 12000 // 12 seconds between requests for free tier

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || ''
    
    if (!this.apiKey) {
      console.warn('Alpha Vantage API key not found. Using mock data instead.')
    }
  }

  // Rate limiting helper
  private async waitForRateLimit(): Promise<void> {
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    
    if (timeSinceLastRequest < this.RATE_LIMIT_MS) {
      const waitTime = this.RATE_LIMIT_MS - timeSinceLastRequest
      await new Promise(resolve => setTimeout(resolve, waitTime))
    }
    
    this.lastRequestTime = Date.now()
    this.requestCount++
  }

  // Get real-time quote
  async getQuote(symbol: string): Promise<AlphaVantageQuote | null> {
    if (!this.apiKey) {
      return this.getMockQuote(symbol)
    }

    try {
      await this.waitForRateLimit()
      
      const response = await fetch(
        `${this.baseUrl}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${this.apiKey}`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data['Global Quote']) {
        return data['Global Quote']
      }
      
      return null
    } catch (error) {
      console.error('Error fetching quote from Alpha Vantage:', error)
      return this.getMockQuote(symbol)
    }
  }

  // Get historical time series data
  async getTimeSeries(symbol: string, outputsize: 'compact' | 'full' = 'compact'): Promise<ProcessedOHLCData[]> {
    if (!this.apiKey) {
      return this.getMockTimeSeries(symbol)
    }

    try {
      await this.waitForRateLimit()
      
      const response = await fetch(
        `${this.baseUrl}?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=${outputsize}&apikey=${this.apiKey}`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: AlphaVantageTimeSeries = await response.json()
      
      if (data['Time Series (Daily)']) {
        return this.processTimeSeriesData(data['Time Series (Daily)'])
      }
      
      return this.getMockTimeSeries(symbol)
    } catch (error) {
      console.error('Error fetching time series from Alpha Vantage:', error)
      return this.getMockTimeSeries(symbol)
    }
  }

  // Get technical indicators
  async getTechnicalIndicator(
    symbol: string, 
    indicator: string, 
    interval: string = 'daily',
    time_period: number = 20,
    series_type: string = 'close'
  ): Promise<ProcessedTechnicalData[]> {
    if (!this.apiKey) {
      return this.getMockTechnicalIndicator(symbol, indicator)
    }

    try {
      await this.waitForRateLimit()
      
      const response = await fetch(
        `${this.baseUrl}?function=${indicator}&symbol=${symbol}&interval=${interval}&time_period=${time_period}&series_type=${series_type}&apikey=${this.apiKey}`
      )
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: AlphaVantageTechnicalIndicator = await response.json()
      
      // Find the indicator data (it's usually the second key after Meta Data)
      const indicatorKey = Object.keys(data).find(key => key !== 'Meta Data')
      
      if (indicatorKey && data[indicatorKey] && typeof data[indicatorKey] === 'object') {
        return this.processTechnicalIndicatorData(data[indicatorKey] as { [date: string]: string })
      }
      
      return this.getMockTechnicalIndicator(symbol, indicator)
    } catch (error) {
      console.error(`Error fetching ${indicator} from Alpha Vantage:`, error)
      return this.getMockTechnicalIndicator(symbol, indicator)
    }
  }

  // Get multiple technical indicators at once
  async getMultipleIndicators(symbol: string, indicators: string[]): Promise<{ [indicator: string]: ProcessedTechnicalData[] }> {
    const results: { [indicator: string]: ProcessedTechnicalData[] } = {}
    
    for (const indicator of indicators) {
      try {
        results[indicator] = await this.getTechnicalIndicator(symbol, indicator)
      } catch (error) {
        console.error(`Error fetching ${indicator}:`, error)
        results[indicator] = this.getMockTechnicalIndicator(symbol, indicator)
      }
    }
    
    return results
  }

  // Process time series data
  private processTimeSeriesData(timeSeries: { [date: string]: { [key: string]: string } }): ProcessedOHLCData[] {
    return Object.entries(timeSeries)
      .map(([date, data]) => ({
        date,
        open: parseFloat(data['1. open']),
        high: parseFloat(data['2. high']),
        low: parseFloat(data['3. low']),
        close: parseFloat(data['4. close']),
        volume: parseInt(data['5. volume'])
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  // Process technical indicator data
  private processTechnicalIndicatorData(indicatorData: { [date: string]: string }): ProcessedTechnicalData[] {
    return Object.entries(indicatorData)
      .map(([date, value]) => ({
        date,
        value: parseFloat(value)
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  // Mock data generators
  private getMockQuote(symbol: string): AlphaVantageQuote {
    // Generate more realistic stock prices based on symbol
    const symbolPrices: { [key: string]: number } = {
      'RELIANCE': 2500 + Math.random() * 500,
      'TCS': 3500 + Math.random() * 1000,
      'HDFCBANK': 1500 + Math.random() * 300,
      'INFY': 1400 + Math.random() * 400,
      'ICICIBANK': 900 + Math.random() * 200,
      'SBIN': 600 + Math.random() * 100,
      'ADANIGREEN': 500 + Math.random() * 200,
      'TATAMOTORS': 400 + Math.random() * 100,
      'BHARTIARTL': 800 + Math.random() * 200,
      'SUNPHARMA': 1000 + Math.random() * 300
    }
    
    const basePrice = symbolPrices[symbol] || (100 + Math.random() * 200)
    const change = (Math.random() - 0.5) * basePrice * 0.05 // 5% max change
    const changePercent = (change / basePrice) * 100
    
    return {
      '01. symbol': symbol,
      '02. open': (basePrice - change * 0.3).toFixed(2),
      '03. high': (basePrice + Math.abs(change) * 0.7).toFixed(2),
      '04. low': (basePrice - Math.abs(change) * 0.7).toFixed(2),
      '05. price': basePrice.toFixed(2),
      '06. volume': Math.floor(Math.random() * 2000000 + 500000).toString(),
      '07. latest trading day': new Date().toISOString().split('T')[0],
      '08. previous close': (basePrice - change).toFixed(2),
      '09. change': change.toFixed(2),
      '10. change percent': changePercent.toFixed(2)
    }
  }

  private getMockTimeSeries(symbol: string): ProcessedOHLCData[] {
    const data: ProcessedOHLCData[] = []
    const days = 100
    
    // Get realistic base price for symbol
    const symbolPrices: { [key: string]: number } = {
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
    
    let basePrice = symbolPrices[symbol] || (100 + Math.random() * 200)
    
    for (let i = days; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      
      // More realistic price movement
      const dailyVolatility = basePrice * 0.02 // 2% daily volatility
      const trend = Math.sin(i / 20) * 0.01 // Slight trend
      const randomChange = (Math.random() - 0.5) * dailyVolatility
      
      const open = basePrice + randomChange * 0.3
      const close = basePrice + randomChange + trend * basePrice
      const high = Math.max(open, close) + Math.random() * dailyVolatility * 0.5
      const low = Math.min(open, close) - Math.random() * dailyVolatility * 0.5
      
      data.push({
        date: date.toISOString().split('T')[0],
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        volume: Math.floor(Math.random() * 2000000 + 500000)
      })
      
      basePrice = close
    }
    
    return data
  }

  private getMockTechnicalIndicator(symbol: string, indicator: string): ProcessedTechnicalData[] {
    const data: ProcessedTechnicalData[] = []
    const days = 100
    
    // Get base price for realistic indicators
    const symbolPrices: { [key: string]: number } = {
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
    
    const basePrice = symbolPrices[symbol] || 100
    let baseValue = basePrice
    
    for (let i = days; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      
      let value: number
      
      switch (indicator) {
        case 'RSI':
          // RSI oscillates between 30-70 with some trending behavior
          value = 50 + Math.sin(i / 10) * 15 + (Math.random() - 0.5) * 10
          value = Math.max(20, Math.min(80, value))
          break
        case 'MACD':
          // MACD oscillates around 0
          value = Math.sin(i / 15) * 5 + (Math.random() - 0.5) * 2
          break
        case 'SMA':
          // SMA follows price with some lag
          value = baseValue + Math.sin(i / 20) * baseValue * 0.1 + (Math.random() - 0.5) * baseValue * 0.05
          break
        case 'EMA':
          // EMA is more responsive than SMA
          value = baseValue + Math.sin(i / 15) * baseValue * 0.08 + (Math.random() - 0.5) * baseValue * 0.03
          break
        case 'BBANDS':
          // Bollinger Bands around price
          value = baseValue + (Math.random() - 0.5) * baseValue * 0.1
          break
        case 'STOCH':
          // Stochastic oscillates between 0-100
          value = 50 + Math.sin(i / 8) * 30 + (Math.random() - 0.5) * 20
          value = Math.max(0, Math.min(100, value))
          break
        case 'ADX':
          // ADX measures trend strength (0-100)
          value = 25 + Math.sin(i / 12) * 20 + (Math.random() - 0.5) * 15
          value = Math.max(0, Math.min(100, value))
          break
        default:
          value = baseValue + (Math.random() - 0.5) * baseValue * 0.1
      }
      
      data.push({
        date: date.toISOString().split('T')[0],
        value: parseFloat(value.toFixed(4))
      })
      
      baseValue = baseValue * (1 + (Math.random() - 0.5) * 0.02) // Slight price drift
    }
    
    return data
  }

  // Get API status
  getApiStatus(): { available: boolean; key: string; requestCount: number } {
    return {
      available: !!this.apiKey,
      key: this.apiKey ? `${this.apiKey.substring(0, 8)}...` : 'Not set',
      requestCount: this.requestCount
    }
  }

  // Get available technical indicators
  getAvailableIndicators(): string[] {
    return [
      'SMA', 'EMA', 'WMA', 'DEMA', 'TEMA', 'TRIMA', 'KAMA', 'MAMA', 'VWMA', 'T3',
      'RSI', 'STOCH', 'STOCHF', 'STOCHRSI', 'WILLR', 'ADX', 'ADXR', 'APO', 'PPO',
      'MOM', 'BOP', 'CCI', 'CMO', 'ROC', 'ROCR', 'AROON', 'AROONOSC', 'MFI', 'TRIX',
      'ULTOSC', 'DX', 'MINUS_DI', 'PLUS_DI', 'MINUS_DM', 'PLUS_DM', 'BBANDS',
      'MIDPOINT', 'MIDPRICE', 'SAR', 'TRANGE', 'ATR', 'NATR', 'AD', 'ADOSC',
      'OBV', 'HT_TRENDLINE', 'HT_SINE', 'HT_PHASOR', 'HT_DCPERIOD', 'HT_DCPHASE',
      'HT_PHASOR_INPHASE', 'HT_PHASOR_QUADRATURE'
    ]
  }
}

// Export singleton instance
export const alphaVantageApi = new AlphaVantageApiService()

// Types are already exported above
