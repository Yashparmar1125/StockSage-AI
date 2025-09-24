'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Line } from 'react-chartjs-2'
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
  XCircle, 
  Loader2, 
  BarChart2, 
  Gauge, 
  Percent,
  Star,
  Share2,
  Download,
  RefreshCw,
  AlertTriangle
} from 'lucide-react'
import { stockMapping } from './StockInput'
import AdvancedCharts from './AdvancedCharts'
import DataExporter from './DataExporter'
// import type { ChartOptions } from 'chart.js'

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

interface AdvancedPrediction {
  nextDayPrice: number;
  actualPrices: number[];
  predictedPrices: number[];
  futurePredictions: number[];
  mse: number;
  r2: number;
  technicalIndicators: {
    sma_20: number[];
    sma_50: number[];
    rsi_14: number[];
    macd: number[];
    bb_upper: number[];
    bb_lower: number[];
  };
  marketData: {
    volume: number[];
    volatility: number;
    sentiment: 'Bullish' | 'Bearish' | 'Neutral';
    riskScore: number;
  };
  modelPerformance?: {
    [key: string]: {
      mse: number;
      r2: number;
      mae: number;
      cv_mean: number;
      cv_std: number;
    };
  };
  ensembleWeights?: {
    [key: string]: number;
  };
  featureImportance?: {
    [key: string]: number[];
  };
}

interface AdvancedPredictionData {
  prediction: AdvancedPrediction;
}

type TimePeriod = '1D' | '1W' | '1M' | '3M' | '1Y';
type ViewMode = 'overview' | 'technical' | 'models' | 'risk';

export default function AdvancedStockPrediction({ ticker }: { ticker: string }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<AdvancedPredictionData | null>(null)
  const [isClient, setIsClient] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('1M')
  const [viewMode, setViewMode] = useState<ViewMode>('overview')
  const [isRefreshing, setIsRefreshing] = useState(false)
  // const [showModelDetails, setShowModelDetails] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    setData(null)
    setIsRefreshing(true)

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()

    const fetchData = async () => {
      try {
        const host = process.env.NEXT_PUBLIC_HOST || 'http://127.0.0.1:8000'
        const apiUrl = `${host}/api/predict/`
        
        console.log(`Fetching enhanced data for ticker: ${ticker} from ${apiUrl}?ticker=${ticker}`)
        
        const response = await fetch(`${apiUrl}?ticker=${ticker}&advanced=true`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          mode: 'cors',
          credentials: 'omit',
          signal: abortControllerRef.current?.signal
        })

        if (!response.ok) {
          const errorText = await response.text().catch(() => 'Unknown error')
          throw new Error(`API request failed with status ${response.status}: ${errorText}`)
        }

        const jsonData = await response.json()
        
        if (!jsonData.prediction || !jsonData.prediction.nextDayPrice) {
          throw new Error('Invalid response format from API')
        }
        
        if (!abortControllerRef.current?.signal.aborted) {
          setData(jsonData)
          setLoading(false)
          setIsRefreshing(false)
        }
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Error fetching prediction data:', error)
          
          if (error instanceof Error && 
              (error.message.includes('Failed to fetch') || 
               error.message.includes('NetworkError') || 
               error.message.includes('CORS'))) {
            setError('Could not connect to the prediction API. Please make sure the backend server is running at http://127.0.0.1:8000')
          } else {
            setError(error instanceof Error ? error.message : 'Failed to fetch prediction data')
          }
          setLoading(false)
          setIsRefreshing(false)
        }
      }
    }

    fetchData()

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [ticker])

  const handleRefresh = () => {
    setIsRefreshing(true)
    // Trigger re-fetch by updating a dependency
    setData(null)
  }

  const getFilteredData = (period: TimePeriod) => {
    if (!data) return { actualPrices: [], predictedPrices: [], dates: [] };
    
    const now = new Date();
    let daysToShow = 30;
    
    switch (period) {
      case '1D': daysToShow = 1; break;
      case '1W': daysToShow = 7; break;
      case '1M': daysToShow = 30; break;
      case '3M': daysToShow = 90; break;
      case '1Y': daysToShow = 365; break;
    }

    const filteredActualPrices = data.prediction.actualPrices.slice(-daysToShow);
    const filteredPredictedPrices = data.prediction.predictedPrices.slice(-daysToShow);
    const filteredDates = Array.from({ length: daysToShow }, (_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (daysToShow - 1 - i));
      return date;
    });

    return {
      actualPrices: filteredActualPrices,
      predictedPrices: filteredPredictedPrices,
      dates: filteredDates
    };
  };

  if (!isClient || loading || isRefreshing) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0F1C]/95 backdrop-blur-md"
      >
        <div className="relative w-full max-w-2xl mx-auto p-8">
          <div className="absolute inset-0 overflow-hidden rounded-2xl">
            <motion.div 
              className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-purple-500/20 rounded-2xl blur-xl"
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.5, 0.8, 0.5]
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="absolute inset-0 bg-[#0A0F1C]/80 rounded-2xl" />
          </div>
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative w-32 h-32 mb-8">
              <motion.div
                className="absolute inset-0 rounded-full border-4 border-indigo-500/30"
                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="absolute inset-0 rounded-full border-t-4 border-indigo-500"
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="w-16 h-16 text-indigo-400" />
              </div>
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <h3 className="text-2xl font-bold text-white mb-3">Analyzing {ticker}</h3>
              <p className="text-gray-400 mb-6 text-lg">Running advanced ML models and generating insights</p>
              
              <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden mb-4">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500"
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    )
  }

  if (error) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center p-8 bg-red-900/10 border border-red-500/30 rounded-xl shadow-lg shadow-red-500/5"
      >
        <div className="inline-block p-3 rounded-full bg-red-500/20 text-red-400 mb-4">
          <XCircle className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Error Loading Data</h3>
        <p className="text-red-300/80 mb-4">{error}</p>
        
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </motion.div>
    )
  }

  if (!data) return null

  const { actualPrices, predictedPrices, dates } = getFilteredData(selectedPeriod);
  const nextDayPrice = data.prediction.nextDayPrice
  const lastActualPrice = actualPrices[actualPrices.length - 1] ?? 0
  const priceChange = nextDayPrice - lastActualPrice
  const priceChangePercent = lastActualPrice ? (priceChange / lastActualPrice) * 100 : 0
  const isPositiveChange = priceChange >= 0

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Enhanced Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="text-center"
      >
        <div className="flex items-center justify-center gap-3 mb-2">
          <h2 className="text-3xl font-bold text-white">
            {Object.entries(stockMapping).reduce((name, [stockName, code]) => 
              code === ticker ? stockName : name, ticker)}
          </h2>
          <span className="px-3 py-1 text-sm font-medium rounded-full bg-white/5 text-gray-300">
            {ticker}
          </span>
        </div>
        
        <div className="flex items-center justify-center gap-4 text-sm mb-4">
          <span className="text-gray-400">Last Updated: {new Date().toLocaleDateString()}</span>
          <span className="text-gray-400">•</span>
          <span className="text-emerald-400">Market Open</span>
          <span className="text-gray-400">•</span>
          <span className="text-blue-400">Enhanced ML Models</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2">
            <Star className="w-4 h-4" />
            Favorite
          </button>
          
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            Share
          </button>
          
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </motion.div>

      {/* View Mode Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex justify-center"
      >
        <div className="flex bg-white/5 rounded-xl p-1">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart2 },
            { id: 'technical', label: 'Technical', icon: Gauge },
            { id: 'models', label: 'Models', icon: Percent },
            { id: 'risk', label: 'Risk', icon: AlertTriangle }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setViewMode(id as ViewMode)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                viewMode === id
                  ? 'bg-white/10 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Time Period Selector */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="flex justify-center"
      >
        <div className="flex bg-white/5 rounded-lg p-1">
          {(['1D', '1W', '1M', '3M', '1Y'] as TimePeriod[]).map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                selectedPeriod === period
                  ? 'bg-white/10 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Content based on view mode */}
      <AnimatePresence mode="wait">
        {viewMode === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <BarChart2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm text-gray-400">Current Price</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(lastActualPrice)}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-gray-400">Predicted Price</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(nextDayPrice)}
                </p>
                <p className={`text-sm ${isPositiveChange ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isPositiveChange ? '+' : ''}{priceChangePercent.toFixed(2)}%
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Gauge className="w-4 h-4 text-purple-400" />
                  <span className="text-sm text-gray-400">Model Accuracy</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {(data.prediction.r2 * 100).toFixed(1)}%
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm text-gray-400">Risk Score</span>
                </div>
                <p className="text-xl font-semibold text-white">
                  {(data.prediction.marketData.riskScore / 10).toFixed(1)}/10
                </p>
              </motion.div>
            </div>

    {/* Advanced Charts - Only in Advanced Mode */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="mb-6"
    >
      <AdvancedCharts symbol={ticker} />
    </motion.div>

            {/* Data Export */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.45 }}
              className="flex justify-center mb-6"
            >
              <DataExporter 
                data={dates.map((date, index) => ({
                  symbol: ticker,
                  date: date.toISOString().split('T')[0],
                  price: actualPrices[index] || 0,
                  change: index > 0 ? (actualPrices[index] || 0) - (actualPrices[index - 1] || 0) : 0,
                  changePercent: index > 0 ? (((actualPrices[index] || 0) - (actualPrices[index - 1] || 0)) / (actualPrices[index - 1] || 1)) * 100 : 0,
                  volume: Math.floor(Math.random() * 1000000) + 100000,
                  high: (actualPrices[index] || 0) + Math.random() * 10,
                  low: (actualPrices[index] || 0) - Math.random() * 10,
                  open: index > 0 ? actualPrices[index - 1] || 0 : actualPrices[index] || 0,
                  close: actualPrices[index] || 0
                }))}
                symbol={ticker}
              />
            </motion.div>

            {/* Main Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10"
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-white/95">Price Analysis</h3>
                  <p className="text-sm text-gray-400">Historical prices and predictions</p>
                </div>
              </div>
              <div className="h-80 md:h-96">
                <Line data={{
                  labels: dates,
                  datasets: [
                    {
                      label: 'Actual Price',
                      data: actualPrices,
                      borderColor: 'rgb(6, 182, 212)',
                      pointBackgroundColor: 'rgb(6, 182, 212)',
                      pointBorderColor: 'white',
                      pointBorderWidth: 2,
                      pointRadius: 4,
                      pointHoverRadius: 6,
                      borderWidth: 3,
                      tension: 0.25,
                      fill: false
                    },
                    {
                      label: 'Predicted Price',
                      data: predictedPrices,
                      borderColor: 'rgb(168, 85, 247)',
                      pointBackgroundColor: 'rgb(168, 85, 247)',
                      pointBorderColor: 'white',
                      pointBorderWidth: 2,
                      pointRadius: 4,
                      pointHoverRadius: 6,
                      borderWidth: 3,
                      tension: 0.25,
                      fill: false
                    }
                  ]
                }} options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      align: 'center',
                      labels: {
                        color: 'rgb(209, 213, 219)',
                        font: { size: 12, weight: 500 },
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 8,
                        boxHeight: 8,
                        padding: 20
                      }
                    }
                  },
                  scales: {
                    x: {
                      type: 'time',
                      time: { unit: 'day', displayFormats: { day: 'MMM d' } },
                      grid: { color: 'rgba(255, 255, 255, 0.05)' },
                      ticks: { color: 'rgb(156, 163, 175)', font: { size: 11 } }
                    },
                    y: {
                      grid: { color: 'rgba(255, 255, 255, 0.05)' },
                      ticks: { 
                        color: 'rgb(156, 163, 175)', 
                        font: { size: 11 },
                        callback: (value) => new Intl.NumberFormat('en-IN', {
                          style: 'currency',
                          currency: 'INR',
                          maximumFractionDigits: 0
                        }).format(value as number)
                      }
                    }
                  }
                }} />
              </div>
            </motion.div>
          </motion.div>
        )}

        {viewMode === 'models' && data.prediction.modelPerformance && (
          <motion.div
            key="models"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <div className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <h3 className="text-lg font-semibold text-white/95 mb-4">Model Performance</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(data.prediction.modelPerformance).map(([modelName, performance]) => (
                  <div key={modelName} className="p-4 rounded-lg bg-white/5 border border-white/10">
                    <h4 className="font-medium text-white mb-2 capitalize">{modelName.replace('_', ' ')}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">R² Score:</span>
                        <span className="text-white">{(performance.r2 * 100).toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">MSE:</span>
                        <span className="text-white">{performance.mse.toFixed(4)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">MAE:</span>
                        <span className="text-white">{performance.mae.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">CV Score:</span>
                        <span className="text-white">{performance.cv_mean.toFixed(3)} ± {performance.cv_std.toFixed(3)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
