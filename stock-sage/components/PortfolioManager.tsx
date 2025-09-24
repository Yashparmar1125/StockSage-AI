'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Percent,
  BarChart3,
  PieChart,
  Download,
  Upload
} from 'lucide-react'

interface PortfolioItem {
  id: string;
  ticker: string;
  name: string;
  shares: number;
  avgPrice: number;
  currentPrice: number;
  change: number;
  changePercent: number;
  value: number;
  profitLoss: number;
  profitLossPercent: number;
}

interface Portfolio {
  id: string;
  name: string;
  items: PortfolioItem[];
  totalValue: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

export default function PortfolioManager() {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([])
  const [activePortfolio, setActivePortfolio] = useState<string | null>(null)
  const [showAddStock, setShowAddStock] = useState(false)
  const [newStock, setNewStock] = useState({
    ticker: '',
    shares: 0,
    avgPrice: 0
  })
  const [viewMode, setViewMode] = useState<'overview' | 'performance' | 'allocation'>('overview')

  // Load portfolios from localStorage
  useEffect(() => {
    const savedPortfolios = localStorage.getItem('stockSagePortfolios')
    if (savedPortfolios) {
      const parsed = JSON.parse(savedPortfolios)
      setPortfolios(parsed)
      if (parsed.length > 0 && !activePortfolio) {
        setActivePortfolio(parsed[0].id)
      }
    }
  }, [])

  // Save portfolios to localStorage
  useEffect(() => {
    if (portfolios.length > 0) {
      localStorage.setItem('stockSagePortfolios', JSON.stringify(portfolios))
    }
  }, [portfolios])

  const createPortfolio = (name: string) => {
    const newPortfolio: Portfolio = {
      id: Date.now().toString(),
      name,
      items: [],
      totalValue: 0,
      totalProfitLoss: 0,
      totalProfitLossPercent: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    setPortfolios(prev => [...prev, newPortfolio])
    setActivePortfolio(newPortfolio.id)
  }

  const addStockToPortfolio = (portfolioId: string, stock: Omit<PortfolioItem, 'id' | 'change' | 'changePercent' | 'value' | 'profitLoss' | 'profitLossPercent'>) => {
    // Mock current price (in real app, fetch from API)
    const currentPrice = stock.avgPrice * (0.8 + Math.random() * 0.4) // Random price between 80% and 120% of avg price
    const change = currentPrice - stock.avgPrice
    const changePercent = (change / stock.avgPrice) * 100
    const value = stock.shares * currentPrice
    const profitLoss = value - (stock.shares * stock.avgPrice)
    const profitLossPercent = (profitLoss / (stock.shares * stock.avgPrice)) * 100

    const newItem: PortfolioItem = {
      id: Date.now().toString(),
      ...stock,
      currentPrice,
      change,
      changePercent,
      value,
      profitLoss,
      profitLossPercent
    }

    setPortfolios(prev => prev.map(portfolio => {
      if (portfolio.id === portfolioId) {
        const updatedItems = [...portfolio.items, newItem]
        const totalValue = updatedItems.reduce((sum, item) => sum + item.value, 0)
        const totalCost = updatedItems.reduce((sum, item) => sum + (item.shares * item.avgPrice), 0)
        const totalProfitLoss = totalValue - totalCost
        const totalProfitLossPercent = (totalProfitLoss / totalCost) * 100

        return {
          ...portfolio,
          items: updatedItems,
          totalValue,
          totalProfitLoss,
          totalProfitLossPercent,
          updatedAt: new Date()
        }
      }
      return portfolio
    }))
  }

  const removeStockFromPortfolio = (portfolioId: string, stockId: string) => {
    setPortfolios(prev => prev.map(portfolio => {
      if (portfolio.id === portfolioId) {
        const updatedItems = portfolio.items.filter(item => item.id !== stockId)
        const totalValue = updatedItems.reduce((sum, item) => sum + item.value, 0)
        const totalCost = updatedItems.reduce((sum, item) => sum + (item.shares * item.avgPrice), 0)
        const totalProfitLoss = totalValue - totalCost
        const totalProfitLossPercent = (totalProfitLoss / totalCost) * 100

        return {
          ...portfolio,
          items: updatedItems,
          totalValue,
          totalProfitLoss,
          totalProfitLossPercent,
          updatedAt: new Date()
        }
      }
      return portfolio
    }))
  }

  const currentPortfolio = portfolios.find(p => p.id === activePortfolio)

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold text-white">Portfolio Manager</h2>
          <p className="text-gray-400">Track and analyze your stock investments</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Import
          </button>
          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </motion.div>

      {/* Portfolio Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-4"
      >
        <select
          value={activePortfolio || ''}
          onChange={(e) => setActivePortfolio(e.target.value)}
          className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
        >
          {portfolios.map(portfolio => (
            <option key={portfolio.id} value={portfolio.id}>
              {portfolio.name}
            </option>
          ))}
        </select>
        
        <button
          onClick={() => {
            const name = prompt('Portfolio name:')
            if (name) createPortfolio(name)
          }}
          className="px-4 py-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg hover:bg-indigo-500/30 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Portfolio
        </button>
      </motion.div>

      {currentPortfolio && (
        <>
          {/* Portfolio Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4"
          >
            <div className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-gray-400">Total Value</span>
              </div>
              <p className="text-xl font-semibold text-white">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(currentPortfolio.totalValue)}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                {currentPortfolio.totalProfitLoss >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-400" />
                )}
                <span className="text-sm text-gray-400">P&L</span>
              </div>
              <p className={`text-xl font-semibold ${currentPortfolio.totalProfitLoss >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(currentPortfolio.totalProfitLoss)}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <Percent className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-gray-400">Return %</span>
              </div>
              <p className={`text-xl font-semibold ${currentPortfolio.totalProfitLossPercent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {currentPortfolio.totalProfitLossPercent.toFixed(2)}%
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0A0F1C]/80 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-400">Holdings</span>
              </div>
              <p className="text-xl font-semibold text-white">
                {currentPortfolio.items.length}
              </p>
            </div>
          </motion.div>

          {/* View Mode Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex justify-center"
          >
            <div className="flex bg-white/5 rounded-xl p-1">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'performance', label: 'Performance', icon: TrendingUp },
                { id: 'allocation', label: 'Allocation', icon: PieChart }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setViewMode(id as 'overview' | 'performance' | 'allocation')}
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

          {/* Holdings Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="p-6 rounded-xl bg-[#0A0F1C]/80 border border-white/10"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white/95">Holdings</h3>
              <button
                onClick={() => setShowAddStock(true)}
                className="px-4 py-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg hover:bg-indigo-500/30 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Stock
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Stock</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Shares</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Avg Price</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Current</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Change</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Value</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">P&L</th>
                    <th className="text-left py-3 px-4 text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentPortfolio.items.map((item) => (
                    <tr key={item.id} className="border-b border-white/5">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-white">{item.name}</div>
                          <div className="text-sm text-gray-400">{item.ticker}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-white">{item.shares}</td>
                      <td className="py-3 px-4 text-white">
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.avgPrice)}
                      </td>
                      <td className="py-3 px-4 text-white">
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.currentPrice)}
                      </td>
                      <td className="py-3 px-4">
                        <div className={`flex items-center gap-1 ${item.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {item.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          <span>{item.changePercent.toFixed(2)}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-white">
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.value)}
                      </td>
                      <td className="py-3 px-4">
                        <div className={`${item.profitLoss >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.profitLoss)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => removeStockFromPortfolio(currentPortfolio.id, item.id)}
                          className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}

      {/* Add Stock Modal */}
      <AnimatePresence>
        {showAddStock && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#0A0F1C] border border-white/10 rounded-xl p-6 w-full max-w-md"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Add Stock to Portfolio</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Ticker Symbol</label>
                  <input
                    type="text"
                    value={newStock.ticker}
                    onChange={(e) => setNewStock(prev => ({ ...prev, ticker: e.target.value.toUpperCase() }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                    placeholder="e.g., RELIANCE"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Number of Shares</label>
                  <input
                    type="number"
                    value={newStock.shares}
                    onChange={(e) => setNewStock(prev => ({ ...prev, shares: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                    placeholder="100"
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Average Price</label>
                  <input
                    type="number"
                    value={newStock.avgPrice}
                    onChange={(e) => setNewStock(prev => ({ ...prev, avgPrice: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                    placeholder="2500.00"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    if (currentPortfolio && newStock.ticker && newStock.shares > 0 && newStock.avgPrice > 0) {
                      addStockToPortfolio(currentPortfolio.id, {
                        ticker: newStock.ticker,
                        name: newStock.ticker, // In real app, fetch company name
                        shares: newStock.shares,
                        avgPrice: newStock.avgPrice,
                        currentPrice: newStock.avgPrice // Use avgPrice as initial currentPrice
                      })
                      setNewStock({ ticker: '', shares: 0, avgPrice: 0 })
                      setShowAddStock(false)
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                >
                  Add Stock
                </button>
                <button
                  onClick={() => setShowAddStock(false)}
                  className="flex-1 px-4 py-2 bg-white/5 text-white/80 rounded-lg hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
