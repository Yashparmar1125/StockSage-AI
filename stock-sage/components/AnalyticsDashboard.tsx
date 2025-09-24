'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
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
  ArcElement
} from 'chart.js'
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart,
  Activity,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react'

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
  ArcElement
)

interface MarketData {
  sector: string;
  performance: number;
  volume: number;
  marketCap: number;
  change: number;
}

interface TopPerformer {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

interface MarketInsight {
  title: string;
  value: string;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  description: string;
}

export default function AnalyticsDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'sectors' | 'performers' | 'insights'>('overview')
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [topPerformers, setTopPerformers] = useState<TopPerformer[]>([])
  const [marketInsights, setMarketInsights] = useState<MarketInsight[]>([])

  // Mock data - in real app, fetch from API
  useEffect(() => {
    // Simulate loading market data
    const mockMarketData: MarketData[] = [
      { sector: 'Technology', performance: 12.5, volume: 1500000, marketCap: 2500000, change: 2.3 },
      { sector: 'Banking', performance: 8.2, volume: 1200000, marketCap: 1800000, change: 1.8 },
      { sector: 'Healthcare', performance: 15.7, volume: 800000, marketCap: 1200000, change: 3.1 },
      { sector: 'Energy', performance: -5.2, volume: 900000, marketCap: 1500000, change: -1.2 },
      { sector: 'Automotive', performance: 6.8, volume: 600000, marketCap: 800000, change: 1.5 },
      { sector: 'Consumer Goods', performance: 4.3, volume: 700000, marketCap: 1000000, change: 0.8 }
    ]

    const mockTopPerformers: TopPerformer[] = [
      { ticker: 'RELIANCE', name: 'Reliance Industries', price: 2450.50, change: 125.30, changePercent: 5.4 },
      { ticker: 'TCS', name: 'Tata Consultancy Services', price: 3850.75, change: 98.25, changePercent: 2.6 },
      { ticker: 'INFY', name: 'Infosys Limited', price: 1650.40, change: 45.60, changePercent: 2.8 },
      { ticker: 'HDFCBANK', name: 'HDFC Bank', price: 1650.80, change: 32.15, changePercent: 2.0 },
      { ticker: 'BHARTIARTL', name: 'Bharti Airtel', price: 850.25, change: 28.75, changePercent: 3.5 }
    ]

    const mockInsights: MarketInsight[] = [
      {
        title: 'Market Sentiment',
        value: 'Bullish',
        change: 5.2,
        trend: 'up',
        description: 'Overall market sentiment is positive with strong buying interest'
      },
      {
        title: 'Volatility Index',
        value: '15.3%',
        change: -2.1,
        trend: 'down',
        description: 'Market volatility has decreased, indicating more stable conditions'
      },
      {
        title: 'Volume Trend',
        value: 'High',
        change: 12.8,
        trend: 'up',
        description: 'Trading volume is above average, showing increased market activity'
      },
      {
        title: 'Risk Level',
        value: 'Medium',
        change: 0,
        trend: 'neutral',
        description: 'Current risk level is moderate, suitable for balanced portfolios'
      }
    ]

    setMarketData(mockMarketData)
    setTopPerformers(mockTopPerformers)
    setMarketInsights(mockInsights)
  }, [])

  const sectorChartData = {
    labels: marketData.map(sector => sector.sector),
    datasets: [
      {
        label: 'Performance (%)',
        data: marketData.map(sector => sector.performance),
        backgroundColor: [
          'rgba(6, 182, 212, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(99, 102, 241, 0.8)'
        ],
        borderColor: [
          'rgba(6, 182, 212, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(99, 102, 241, 1)'
        ],
        borderWidth: 2
      }
    ]
  }

  const volumeChartData = {
    labels: marketData.map(sector => sector.sector),
    datasets: [
      {
        label: 'Trading Volume',
        data: marketData.map(sector => sector.volume),
        backgroundColor: 'rgba(168, 85, 247, 0.6)',
        borderColor: 'rgba(168, 85, 247, 1)',
        borderWidth: 2
      }
    ]
  }

  const marketCapData = {
    labels: marketData.map(sector => sector.sector),
    datasets: [
      {
        data: marketData.map(sector => sector.marketCap),
        backgroundColor: [
          'rgba(6, 182, 212, 0.8)',
          'rgba(168, 85, 247, 0.8)',
          'rgba(34, 197, 94, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(99, 102, 241, 0.8)'
        ],
        borderColor: [
          'rgba(6, 182, 212, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(34, 197, 94, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(99, 102, 241, 1)'
        ],
        borderWidth: 2
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: 'rgb(209, 213, 219)',
          font: { size: 12, weight: 500 }
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: 'rgb(156, 163, 175)', font: { size: 11 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: 'rgb(156, 163, 175)', font: { size: 11 } }
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold text-white mb-4">Market Analytics</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Comprehensive market analysis, sector performance, and trading insights to help you make informed investment decisions.
        </p>
      </motion.div>

      {/* Navigation Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex justify-center"
      >
        <div className="flex bg-white/5 rounded-xl p-1">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'sectors', label: 'Sectors', icon: PieChart },
            { id: 'performers', label: 'Top Performers', icon: TrendingUp },
            { id: 'insights', label: 'Insights', icon: Activity }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as 'overview' | 'sectors' | 'performers' | 'insights')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === id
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

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Market Insights Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {marketInsights.map((insight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm text-gray-400">{insight.title}</h3>
                  {insight.trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-400" />}
                  {insight.trend === 'down' && <TrendingDown className="w-4 h-4 text-red-400" />}
                  {insight.trend === 'neutral' && <Activity className="w-4 h-4 text-blue-400" />}
                </div>
                <p className="text-xl font-semibold text-white mb-1">{insight.value}</p>
                <p className="text-xs text-gray-400">{insight.description}</p>
                {insight.change !== 0 && (
                  <p className={`text-xs mt-1 ${insight.change > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {insight.change > 0 ? '+' : ''}{insight.change}%
                  </p>
                )}
              </motion.div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <h3 className="text-lg font-semibold text-white/95 mb-4">Sector Performance</h3>
              <div className="h-80">
                <Bar data={sectorChartData} options={chartOptions} />
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <h3 className="text-lg font-semibold text-white/95 mb-4">Trading Volume</h3>
              <div className="h-80">
                <Line data={volumeChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Sectors Tab */}
      {activeTab === 'sectors' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <h3 className="text-lg font-semibold text-white/95 mb-4">Market Cap Distribution</h3>
              <div className="h-80">
                <Doughnut data={marketCapData} options={chartOptions} />
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <h3 className="text-lg font-semibold text-white/95 mb-4">Sector Analysis</h3>
              <div className="space-y-4">
                {marketData.map((sector, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div>
                      <h4 className="font-medium text-white">{sector.sector}</h4>
                      <p className="text-sm text-gray-400">Volume: {sector.volume.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${sector.performance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {sector.performance >= 0 ? '+' : ''}{sector.performance}%
                      </p>
                      <p className="text-sm text-gray-400">₹{sector.marketCap.toLocaleString()}M</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Top Performers Tab */}
      {activeTab === 'performers' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <div className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
            <h3 className="text-lg font-semibold text-white/95 mb-6">Top Performing Stocks</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Stock</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Price</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Change</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">% Change</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {topPerformers.map((stock, index) => (
                    <tr key={index} className="border-b border-white/5">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-white">{stock.name}</div>
                          <div className="text-sm text-gray-400">{stock.ticker}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-white">
                        ₹{stock.price.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={stock.change >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {stock.change >= 0 ? '+' : ''}₹{stock.change.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={stock.changePercent >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent}%
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {stock.changePercent >= 0 ? (
                          <TrendingUp className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Insights Tab */}
      {activeTab === 'insights' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <h3 className="text-lg font-semibold text-white/95 mb-4">Market Trends</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/10">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-white">Bullish Trend</h4>
                    <p className="text-sm text-gray-400">Technology and Healthcare sectors showing strong growth</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-yellow-500/10">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-white">Energy Sector</h4>
                    <p className="text-sm text-gray-400">Energy sector experiencing volatility due to market conditions</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-500/10">
                    <Info className="w-4 h-4 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-white">Volume Analysis</h4>
                    <p className="text-sm text-gray-400">Trading volume above average indicates strong market interest</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <h3 className="text-lg font-semibold text-white/95 mb-4">Investment Recommendations</h3>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                  <h4 className="font-medium text-emerald-400 mb-2">Strong Buy</h4>
                  <p className="text-sm text-gray-300">Technology and Healthcare sectors showing strong fundamentals</p>
                </div>
                <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <h4 className="font-medium text-yellow-400 mb-2">Hold</h4>
                  <p className="text-sm text-gray-300">Banking and Consumer Goods sectors maintaining stable performance</p>
                </div>
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <h4 className="font-medium text-red-400 mb-2">Caution</h4>
                  <p className="text-sm text-gray-300">Energy sector showing signs of volatility</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
