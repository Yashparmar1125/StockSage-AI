'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Line, 
  Bar
} from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale
} from 'chart.js'
import 'chartjs-adapter-date-fns'
import {
  TrendingUp,
  BarChart3,
  Activity,
  Settings,
  Maximize2,
  Minimize2,
  RefreshCw,
  Gauge
} from 'lucide-react'
import { useAlphaVantageStock, useAlphaVantageStatus } from '@/hooks/useAlphaVantageData'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale
)

interface AdvancedChartsProps {
  symbol: string
  className?: string
}

type ChartType = 'line' | 'ohlc' | 'volume' | 'technical'
type Timeframe = '1D' | '1W' | '1M' | '3M' | '1Y'

export default function AdvancedCharts({ symbol, className = '' }: AdvancedChartsProps) {
  const [chartType, setChartType] = useState<ChartType>('line')
  const [timeframe, setTimeframe] = useState<Timeframe>('1M')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showTechnicalIndicators, setShowTechnicalIndicators] = useState(true)
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>(['SMA', 'EMA', 'RSI', 'MACD'])
  
  // Alpha Vantage data
  const alphaVantageData = useAlphaVantageStock(symbol, {
    enableRealTime: true,
    updateInterval: 60000, // 1 minute for Alpha Vantage (rate limited)
    indicators: ['SMA', 'EMA', 'RSI', 'MACD', 'BBANDS', 'STOCH', 'ADX'],
    outputSize: 'compact'
  })

  const apiStatus = useAlphaVantageStatus()

  // Use Alpha Vantage data or fallback to mock data
  const getHistoricalData = () => {
    if (alphaVantageData.timeSeries && alphaVantageData.timeSeries.length > 0) {
      return alphaVantageData.timeSeries.map(item => ({
        x: new Date(item.date),
        o: item.open,
        h: item.high,
        l: item.low,
        c: item.close,
        v: item.volume
      }))
    }

    // Fallback to mock data - generate realistic data
    const data = []
    const now = new Date()
    const days = timeframe === '1D' ? 1 : timeframe === '1W' ? 7 : timeframe === '1M' ? 30 : timeframe === '3M' ? 90 : 365
    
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
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      
      // More realistic price movement
      const dailyVolatility = basePrice * 0.02 // 2% daily volatility
      const trend = Math.sin(i / 20) * 0.01 // Slight trend
      const randomChange = (Math.random() - 0.5) * dailyVolatility
      
      const open = basePrice + randomChange * 0.3
      const close = basePrice + randomChange + trend * basePrice
      const high = Math.max(open, close) + Math.random() * dailyVolatility * 0.5
      const low = Math.min(open, close) - Math.random() * dailyVolatility * 0.5
      const volume = Math.floor(Math.random() * 2000000 + 500000)

      data.push({
        x: date,
        o: parseFloat(open.toFixed(2)),
        h: parseFloat(high.toFixed(2)),
        l: parseFloat(low.toFixed(2)),
        c: parseFloat(close.toFixed(2)),
        v: volume
      })
      
      basePrice = close
    }

    return data
  }

  const historicalData = getHistoricalData()

  // Calculate technical indicators
  const calculateSMA = (data: { c: number }[], period: number) => {
    return data.map((_, index) => {
      if (index < period - 1) return null
      const sum = data.slice(index - period + 1, index + 1).reduce((acc, item) => acc + item.c, 0)
      return sum / period
    })
  }

  const calculateEMA = (data: { c: number }[], period: number) => {
    const multiplier = 2 / (period + 1)
    const ema = [data[0].c]
    
    for (let i = 1; i < data.length; i++) {
      ema.push((data[i].c - ema[i - 1]) * multiplier + ema[i - 1])
    }
    
    return ema
  }

  const calculateRSI = (data: { c: number }[], period: number = 14) => {
    const gains = []
    const losses = []
    
    for (let i = 1; i < data.length; i++) {
      const change = data[i].c - data[i - 1].c
      gains.push(change > 0 ? change : 0)
      losses.push(change < 0 ? Math.abs(change) : 0)
    }
    
    const rsi = []
    for (let i = period - 1; i < gains.length; i++) {
      const avgGain = gains.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period
      const avgLoss = losses.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period
      const rs = avgGain / avgLoss
      const rsiValue = 100 - (100 / (1 + rs))
      rsi.push(rsiValue)
    }
    
    return Array(period - 1).fill(null).concat(rsi)
  }

  const calculateMACD = (data: { c: number }[]) => {
    const ema12 = calculateEMA(data, 12)
    const ema26 = calculateEMA(data, 26)
    const macd = ema12.map((val, index) => val - ema26[index])
    
    const signal = calculateEMA(macd.map((val) => ({ c: val })), 9)
    const histogram = macd.map((val, index) => val - signal[index])
    
    return { macd, signal, histogram }
  }

  // Get technical indicators from Alpha Vantage or calculate them
  const getTechnicalIndicators = () => {
    if (alphaVantageData.technicalIndicators && Object.keys(alphaVantageData.technicalIndicators).length > 0) {
      // Ensure we have the same number of data points as historical data
      const dataLength = historicalData.length
      return {
        sma20: (alphaVantageData.technicalIndicators.SMA?.slice(-dataLength) || []).map(item => item.value),
        ema12: (alphaVantageData.technicalIndicators.EMA?.slice(-dataLength) || []).map(item => item.value),
        rsi: (alphaVantageData.technicalIndicators.RSI?.slice(-dataLength) || []).map(item => item.value),
        macd: (alphaVantageData.technicalIndicators.MACD?.slice(-dataLength) || []).map(item => item.value),
        signal: (alphaVantageData.technicalIndicators.MACD?.slice(-dataLength) || []).map(item => item.value) // Simplified for now
      }
    }

    // Fallback to calculated indicators
    return {
      sma20: calculateSMA(historicalData, 20),
      ema12: calculateEMA(historicalData, 12),
      rsi: calculateRSI(historicalData, 14),
      macd: calculateMACD(historicalData).macd,
      signal: calculateMACD(historicalData).signal
    }
  }

  const technicalIndicatorsData = getTechnicalIndicators()
  const { sma20, ema12, rsi, macd, signal } = technicalIndicatorsData

  // Chart configurations
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          color: '#ffffff',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#374151',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        type: 'time' as const,
        time: {
          unit: (timeframe === '1D' ? 'hour' : 'day') as 'hour' | 'day'
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#9CA3AF'
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#9CA3AF'
        }
      }
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false
    }
  }

  // OHLC chart data (simplified)
  const ohlcData = {
    labels: historicalData.map(d => d.x),
    datasets: [
      {
        label: symbol,
        data: historicalData.map(d => d.c),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)'
      }
    ]
  }

  // Line chart data
  const lineData = {
    labels: historicalData.map(d => d.x),
    datasets: [
      {
        label: 'Price',
        data: historicalData.map(d => d.c),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.1
      },
      ...(selectedIndicators.includes('SMA') ? [{
        label: 'SMA 20',
        data: sma20,
        borderColor: '#F59E0B',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        pointRadius: 0
      }] : []),
      ...(selectedIndicators.includes('EMA') ? [{
        label: 'EMA 12',
        data: ema12,
        borderColor: '#8B5CF6',
        backgroundColor: 'transparent',
        borderDash: [3, 3],
        pointRadius: 0
      }] : [])
    ]
  }

  // Volume chart data
  const volumeData = {
    labels: historicalData.map(d => d.x),
    datasets: [
      {
        label: 'Volume',
        data: historicalData.map(d => d.v),
        backgroundColor: historicalData.map(d => d.o <= d.c ? 'rgba(16, 185, 129, 0.6)' : 'rgba(239, 68, 68, 0.6)'),
        borderColor: historicalData.map(d => d.o <= d.c ? '#10B981' : '#EF4444'),
        borderWidth: 1
      }
    ]
  }

  // Technical indicators data
  const technicalData = {
    labels: historicalData.map(d => d.x),
    datasets: [
      ...(selectedIndicators.includes('RSI') ? [{
        label: 'RSI',
        data: rsi,
        borderColor: '#F59E0B',
        backgroundColor: 'transparent',
        yAxisID: 'rsi',
        pointRadius: 0
      }] : []),
      ...(selectedIndicators.includes('MACD') ? [
        {
          label: 'MACD',
          data: macd,
          borderColor: '#3B82F6',
          backgroundColor: 'transparent',
          yAxisID: 'macd',
          pointRadius: 0
        },
        {
          label: 'Signal',
          data: signal,
          borderColor: '#EF4444',
          backgroundColor: 'transparent',
          yAxisID: 'macd',
          pointRadius: 0
        }
      ] : [])
    ]
  }

  const technicalOptions = {
    ...chartOptions,
    scales: {
      ...chartOptions.scales,
      y: {
        ...chartOptions.scales.y,
        type: 'linear' as const,
        display: true,
        position: 'left' as const
      },
      rsi: {
        type: 'linear' as const,
        display: selectedIndicators.includes('RSI'),
        position: 'right' as const,
        min: 0,
        max: 100,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#9CA3AF'
        }
      },
      macd: {
        type: 'linear' as const,
        display: selectedIndicators.includes('MACD'),
        position: 'right' as const,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#9CA3AF'
        }
      }
    }
  }

  const renderChart = () => {
    switch (chartType) {
      case 'ohlc':
        return <Bar data={ohlcData} options={chartOptions} />
      case 'volume':
        return <Bar data={volumeData} options={chartOptions} />
      case 'technical':
        return <Line data={technicalData} options={technicalOptions} />
      default:
        return <Line data={lineData} options={chartOptions} />
    }
  }

  const indicators = [
    { id: 'SMA', name: 'SMA 20', description: 'Simple Moving Average' },
    { id: 'EMA', name: 'EMA 12', description: 'Exponential Moving Average' },
    { id: 'RSI', name: 'RSI', description: 'Relative Strength Index' },
    { id: 'MACD', name: 'MACD', description: 'Moving Average Convergence Divergence' },
    { id: 'BBANDS', name: 'Bollinger Bands', description: 'Bollinger Bands' },
    { id: 'STOCH', name: 'Stochastic', description: 'Stochastic Oscillator' },
    { id: 'ADX', name: 'ADX', description: 'Average Directional Index' }
  ]

  return (
    <div className={`bg-white/5 dark:bg-white/5 light:bg-gray-100/80 backdrop-blur-xl border border-white/10 dark:border-white/10 light:border-gray-200/50 rounded-2xl p-6 ${className} ${isFullscreen ? 'fixed inset-4 z-50' : ''}`}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h3 className="text-xl font-semibold text-white dark:text-white light:text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            Advanced Charts - {symbol}
          </h3>
          <p className="text-sm text-gray-400 dark:text-gray-400 light:text-gray-600">
            Professional charting with technical indicators
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Chart Type Selector */}
          <div className="flex bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl p-1">
            {[
              { id: 'line', label: 'Line', icon: TrendingUp },
              { id: 'ohlc', label: 'OHLC', icon: BarChart3 },
              { id: 'volume', label: 'Volume', icon: Activity },
              { id: 'technical', label: 'Technical', icon: Gauge }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setChartType(id as ChartType)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  chartType === id
                    ? 'bg-cyan-500 text-white'
                    : 'text-gray-400 dark:text-gray-400 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* Timeframe Selector */}
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as Timeframe)}
            className="px-3 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-100/80 border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-xl text-white dark:text-white light:text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
          >
            <option value="1D">1 Day</option>
            <option value="1W">1 Week</option>
            <option value="1M">1 Month</option>
            <option value="3M">3 Months</option>
            <option value="1Y">1 Year</option>
          </select>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-white/10 dark:bg-white/10 light:bg-gray-100/80 text-gray-400 hover:text-white dark:hover:text-white light:hover:text-gray-900 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Technical Indicators Toggle */}
      {chartType === 'line' && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-medium text-white dark:text-white light:text-gray-900">
              Technical Indicators
            </h4>
            <button
              onClick={() => setShowTechnicalIndicators(!showTechnicalIndicators)}
              className="flex items-center gap-2 px-3 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-100/80 rounded-xl text-sm text-gray-400 hover:text-white dark:hover:text-white light:hover:text-gray-900 transition-colors"
            >
              <Settings className="w-4 h-4" />
              Configure
            </button>
          </div>

          <AnimatePresence>
            {showTechnicalIndicators && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-3"
              >
                {indicators.map((indicator) => (
                  <label
                    key={indicator.id}
                    className="flex items-center gap-2 p-3 bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl cursor-pointer hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-200/80 transition-all"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIndicators.includes(indicator.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIndicators([...selectedIndicators, indicator.id])
                        } else {
                          setSelectedIndicators(selectedIndicators.filter(id => id !== indicator.id))
                        }
                      }}
                      className="w-4 h-4 text-cyan-500 bg-transparent border-gray-300 rounded focus:ring-cyan-500"
                    />
                    <div>
                      <div className="text-sm font-medium text-white dark:text-white light:text-gray-900">
                        {indicator.name}
                      </div>
                      <div className="text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">
                        {indicator.description}
                      </div>
                    </div>
                  </label>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* API Status */}
      <div className="mb-4 flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${apiStatus.available ? 'bg-green-400' : 'bg-yellow-400'}`} />
          <span className="text-gray-400 dark:text-gray-400 light:text-gray-600">
            {apiStatus.available ? 'Alpha Vantage API' : 'Demo Data'}
          </span>
          {apiStatus.available && (
            <span className="text-xs text-gray-500">
              ({apiStatus.requestCount} requests)
            </span>
          )}
        </div>
        {alphaVantageData.error && (
          <span className="text-red-400 text-xs">
            {alphaVantageData.error}
          </span>
        )}
      </div>

      {/* Chart Container */}
      <div className="relative">
        {alphaVantageData.isLoading ? (
          <div className="flex items-center justify-center h-96">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mr-2" />
            <span className="text-gray-400 dark:text-gray-400 light:text-gray-600">
              Loading Alpha Vantage data...
            </span>
          </div>
        ) : (
          <div className="h-96 lg:h-[500px]">
            {renderChart()}
          </div>
        )}

        {/* Current Price Overlay */}
        {alphaVantageData.quote.price > 0 && (
          <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <div className="text-white font-semibold">
              ₹{alphaVantageData.quote.price.toFixed(2)}
            </div>
            <div className={`text-sm ${alphaVantageData.quote.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {alphaVantageData.quote.change >= 0 ? '+' : ''}{alphaVantageData.quote.change.toFixed(2)} ({alphaVantageData.quote.changePercent.toFixed(2)}%)
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {apiStatus.available ? 'Alpha Vantage' : 'Generated Data'}
            </div>
          </div>
        )}
      </div>

      {/* Chart Info */}
      <div className="mt-4 text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">
        {chartType === 'ohlc' && 'OHLC bars show open, high, low, and close prices for each period'}
        {chartType === 'volume' && 'Volume bars show trading activity for each period'}
        {chartType === 'technical' && 'Technical indicators help identify market trends and momentum'}
        {chartType === 'line' && 'Line chart with optional technical indicators overlay'}
      </div>
    </div>
  )
}
