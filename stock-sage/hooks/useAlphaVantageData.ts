'use client'

import { useState, useEffect, useCallback } from 'react'
import { alphaVantageApi, type ProcessedOHLCData, type ProcessedTechnicalData } from '@/services/alphaVantageApi'

export interface AlphaVantageStockData {
  symbol: string
  quote: {
    price: number
    change: number
    changePercent: number
    volume: number
    high: number
    low: number
    open: number
    close: number
    lastTradingDay: string
  }
  timeSeries: ProcessedOHLCData[]
  technicalIndicators: {
    [indicator: string]: ProcessedTechnicalData[]
  }
  isLoading: boolean
  error: string | null
  lastUpdated: number
}

export interface UseAlphaVantageOptions {
  enableRealTime?: boolean
  updateInterval?: number
  indicators?: string[]
  outputSize?: 'compact' | 'full'
}

export function useAlphaVantageStock(
  symbol: string, 
  options: UseAlphaVantageOptions = {}
): AlphaVantageStockData {
  const {
    enableRealTime = true,
    updateInterval = 30000, // 30 seconds
    indicators = ['SMA', 'EMA', 'RSI', 'MACD', 'BBANDS'],
    outputSize = 'compact'
  } = options

  const [data, setData] = useState<AlphaVantageStockData>({
    symbol,
    quote: {
      price: 0,
      change: 0,
      changePercent: 0,
      volume: 0,
      high: 0,
      low: 0,
      open: 0,
      close: 0,
      lastTradingDay: ''
    },
    timeSeries: [],
    technicalIndicators: {},
    isLoading: true,
    error: null,
    lastUpdated: 0
  })

  const fetchData = useCallback(async () => {
    if (!symbol) return

    try {
      setData(prev => ({ ...prev, isLoading: true, error: null }))

      // Fetch quote, time series, and technical indicators in parallel
      const [quoteResult, timeSeriesResult, indicatorsResult] = await Promise.allSettled([
        alphaVantageApi.getQuote(symbol),
        alphaVantageApi.getTimeSeries(symbol, outputSize),
        alphaVantageApi.getMultipleIndicators(symbol, indicators)
      ])

      // Process quote data
      let quote = data.quote
      if (quoteResult.status === 'fulfilled' && quoteResult.value) {
        const quoteData = quoteResult.value
        quote = {
          price: parseFloat(quoteData['05. price']) || 0,
          change: parseFloat(quoteData['09. change']) || 0,
          changePercent: parseFloat(quoteData['10. change percent'].replace('%', '')) || 0,
          volume: parseInt(quoteData['06. volume']) || 0,
          high: parseFloat(quoteData['03. high']) || 0,
          low: parseFloat(quoteData['04. low']) || 0,
          open: parseFloat(quoteData['02. open']) || 0,
          close: parseFloat(quoteData['05. price']) || 0,
          lastTradingDay: quoteData['07. latest trading day'] || ''
        }
      }

      // Process time series data
      let timeSeries: ProcessedOHLCData[] = []
      if (timeSeriesResult.status === 'fulfilled') {
        timeSeries = timeSeriesResult.value
      }

      // Process technical indicators
      let technicalIndicators: { [indicator: string]: ProcessedTechnicalData[] } = {}
      if (indicatorsResult.status === 'fulfilled') {
        technicalIndicators = indicatorsResult.value
      }

      setData({
        symbol,
        quote,
        timeSeries,
        technicalIndicators,
        isLoading: false,
        error: null,
        lastUpdated: Date.now()
      })

    } catch (error) {
      console.error('Error fetching Alpha Vantage data:', error)
      setData(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch data'
      }))
    }
  }, [symbol, outputSize, indicators])

  // Initial data fetch
  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Real-time updates
  useEffect(() => {
    if (!enableRealTime || !symbol) return

    const interval = setInterval(fetchData, updateInterval)
    return () => clearInterval(interval)
  }, [enableRealTime, updateInterval, fetchData, symbol])

  return data
}

export function useAlphaVantageIndicators(
  symbol: string,
  indicators: string[] = ['SMA', 'EMA', 'RSI', 'MACD']
) {
  const [data, setData] = useState<{ [indicator: string]: ProcessedTechnicalData[] }>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchIndicators = async () => {
      if (!symbol || indicators.length === 0) return

      try {
        setIsLoading(true)
        setError(null)

        const result = await alphaVantageApi.getMultipleIndicators(symbol, indicators)
        setData(result)
      } catch (err) {
        console.error('Error fetching technical indicators:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch indicators')
      } finally {
        setIsLoading(false)
      }
    }

    fetchIndicators()
  }, [symbol, indicators.join(',')])

  return { data, isLoading, error }
}

export function useAlphaVantageTimeSeries(
  symbol: string,
  outputSize: 'compact' | 'full' = 'compact'
) {
  const [data, setData] = useState<ProcessedOHLCData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTimeSeries = async () => {
      if (!symbol) return

      try {
        setIsLoading(true)
        setError(null)

        const result = await alphaVantageApi.getTimeSeries(symbol, outputSize)
        setData(result)
      } catch (err) {
        console.error('Error fetching time series:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch time series')
      } finally {
        setIsLoading(false)
      }
    }

    fetchTimeSeries()
  }, [symbol, outputSize])

  return { data, isLoading, error }
}

// Hook for getting API status
export function useAlphaVantageStatus() {
  const [status, setStatus] = useState(alphaVantageApi.getApiStatus())

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(alphaVantageApi.getApiStatus())
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return status
}
