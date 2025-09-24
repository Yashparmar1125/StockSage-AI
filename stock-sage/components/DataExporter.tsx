'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Download, 
  FileText, 
  FileSpreadsheet, 
  FileImage, 
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react'

interface ExportData {
  symbol: string
  date: string
  price: number
  change: number
  changePercent: number
  volume: number
  high: number
  low: number
  open: number
  close: number
  sma20?: number
  ema12?: number
  rsi?: number
  macd?: number
  signal?: number
}

interface DataExporterProps {
  data: ExportData[]
  symbol: string
  className?: string
}

type ExportFormat = 'csv' | 'excel' | 'pdf' | 'json'
type DateRange = '1D' | '1W' | '1M' | '3M' | '1Y' | 'custom'

export default function DataExporter({ data, symbol, className = '' }: DataExporterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv')
  const [dateRange, setDateRange] = useState<DateRange>('1M')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [includeTechnicalIndicators, setIncludeTechnicalIndicators] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const formatOptions = [
    { id: 'csv', label: 'CSV', icon: FileText, description: 'Comma-separated values' },
    { id: 'excel', label: 'Excel', icon: FileSpreadsheet, description: 'Microsoft Excel format' },
    { id: 'pdf', label: 'PDF', icon: FileImage, description: 'Portable Document Format' },
    { id: 'json', label: 'JSON', icon: FileText, description: 'JavaScript Object Notation' }
  ]

  const dateRangeOptions = [
    { id: '1D', label: '1 Day' },
    { id: '1W', label: '1 Week' },
    { id: '1M', label: '1 Month' },
    { id: '3M', label: '3 Months' },
    { id: '1Y', label: '1 Year' },
    { id: 'custom', label: 'Custom Range' }
  ]

  // Filter data based on date range
  const getFilteredData = () => {
    let filteredData = [...data]
    
    if (dateRange === 'custom') {
      if (customStartDate && customEndDate) {
        const startDate = new Date(customStartDate)
        const endDate = new Date(customEndDate)
        filteredData = data.filter(item => {
          const itemDate = new Date(item.date)
          return itemDate >= startDate && itemDate <= endDate
        })
      }
    } else {
      const now = new Date()
      const days = dateRange === '1D' ? 1 : dateRange === '1W' ? 7 : dateRange === '1M' ? 30 : dateRange === '3M' ? 90 : 365
      const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
      filteredData = data.filter(item => new Date(item.date) >= startDate)
    }

    return filteredData
  }

  // Calculate technical indicators
  const calculateTechnicalIndicators = (data: ExportData[]) => {
    const sma20 = calculateSMA(data, 20)
    const ema12 = calculateEMA(data, 12)
    const rsi = calculateRSI(data, 14)
    
    return data.map((item, index) => ({
      ...item,
      sma20: sma20[index] || undefined,
      ema12: ema12[index] || undefined,
      rsi: rsi[index] || undefined
    }))
  }

  const calculateSMA = (data: ExportData[], period: number) => {
    return data.map((_, index) => {
      if (index < period - 1) return undefined
      const sum = data.slice(index - period + 1, index + 1).reduce((acc, item) => acc + item.close, 0)
      return sum / period
    })
  }

  const calculateEMA = (data: ExportData[], period: number) => {
    const multiplier = 2 / (period + 1)
    const ema = [data[0].close]
    
    for (let i = 1; i < data.length; i++) {
      ema.push((data[i].close - ema[i - 1]) * multiplier + ema[i - 1])
    }
    
    return ema
  }

  const calculateRSI = (data: ExportData[], period: number = 14) => {
    const gains = []
    const losses = []
    
    for (let i = 1; i < data.length; i++) {
      const change = data[i].close - data[i - 1].close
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

  // Export functions
  const exportToCSV = (data: ExportData[]) => {
    const headers = ['Date', 'Symbol', 'Open', 'High', 'Low', 'Close', 'Change', 'Change %', 'Volume']
    if (includeTechnicalIndicators) {
      headers.push('SMA 20', 'EMA 12', 'RSI')
    }
    
    const csvContent = [
      headers.join(','),
      ...data.map(item => [
        item.date,
        item.symbol,
        item.open.toFixed(2),
        item.high.toFixed(2),
        item.low.toFixed(2),
        item.close.toFixed(2),
        item.change.toFixed(2),
        item.changePercent.toFixed(2),
        item.volume,
        ...(includeTechnicalIndicators ? [
          item.sma20?.toFixed(2) || '',
          item.ema12?.toFixed(2) || '',
          item.rsi?.toFixed(2) || ''
        ] : [])
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${symbol}_data_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  const exportToExcel = async (data: ExportData[]) => {
    // For Excel export, we'll use a simple CSV approach
    // In a real app, you'd use a library like xlsx
    exportToCSV(data)
  }

  const exportToPDF = (data: ExportData[]) => {
    // For PDF export, we'll create a simple HTML table and print it
    // In a real app, you'd use a library like jsPDF or Puppeteer
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      const headers = ['Date', 'Symbol', 'Open', 'High', 'Low', 'Close', 'Change', 'Change %', 'Volume']
      if (includeTechnicalIndicators) {
        headers.push('SMA 20', 'EMA 12', 'RSI')
      }

      const tableRows = data.map(item => {
        const row = [
          item.date,
          item.symbol,
          item.open.toFixed(2),
          item.high.toFixed(2),
          item.low.toFixed(2),
          item.close.toFixed(2),
          item.change.toFixed(2),
          item.changePercent.toFixed(2),
          item.volume
        ]
        if (includeTechnicalIndicators) {
          row.push(
            item.sma20?.toFixed(2) || '',
            item.ema12?.toFixed(2) || '',
            item.rsi?.toFixed(2) || ''
          )
        }
        return `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`
      }).join('')

      printWindow.document.write(`
        <html>
          <head>
            <title>${symbol} Stock Data</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              table { border-collapse: collapse; width: 100%; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <h1>${symbol} Stock Data</h1>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
            <table>
              <thead>
                <tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const exportToJSON = (data: ExportData[]) => {
    const jsonContent = JSON.stringify(data, null, 2)
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${symbol}_data_${new Date().toISOString().split('T')[0]}.json`
    link.click()
  }

  const handleExport = async () => {
    setIsExporting(true)
    setExportStatus('idle')

    try {
      let filteredData = getFilteredData()
      
      if (includeTechnicalIndicators) {
        filteredData = calculateTechnicalIndicators(filteredData)
      }

      switch (exportFormat) {
        case 'csv':
          exportToCSV(filteredData)
          break
        case 'excel':
          await exportToExcel(filteredData)
          break
        case 'pdf':
          exportToPDF(filteredData)
          break
        case 'json':
          exportToJSON(filteredData)
          break
      }

      setExportStatus('success')
      setTimeout(() => {
        setExportStatus('idle')
        setIsOpen(false)
      }, 2000)
    } catch (error) {
      console.error('Export error:', error)
      setExportStatus('error')
      setTimeout(() => setExportStatus('idle'), 3000)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <>
      {/* Export Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all ${className}`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Download className="w-4 h-4" />
        Export Data
      </motion.button>

      {/* Export Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl mx-4 bg-white/10 dark:bg-white/10 light:bg-white/90 backdrop-blur-xl border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 border-b border-white/10 dark:border-white/10 light:border-gray-200/50">
                <h3 className="text-xl font-semibold text-white dark:text-white light:text-gray-900 flex items-center gap-2">
                  <Download className="w-5 h-5 text-cyan-400" />
                  Export {symbol} Data
                </h3>
                <p className="text-sm text-gray-400 dark:text-gray-400 light:text-gray-600 mt-1">
                  Choose format and date range for your export
                </p>
              </div>

              <div className="p-6 space-y-6">
                {/* Format Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 dark:text-gray-300 light:text-gray-700 mb-3">
                    Export Format
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {formatOptions.map(({ id, label, icon: Icon, description }) => (
                      <label
                        key={id}
                        className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all ${
                          exportFormat === id
                            ? 'bg-cyan-500/20 border-2 border-cyan-500'
                            : 'bg-white/5 dark:bg-white/5 light:bg-gray-100/80 border border-white/10 dark:border-white/10 light:border-gray-200/50 hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-200/80'
                        }`}
                      >
                        <input
                          type="radio"
                          name="format"
                          value={id}
                          checked={exportFormat === id}
                          onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
                          className="w-4 h-4 text-cyan-500"
                        />
                        <Icon className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm font-medium text-white dark:text-white light:text-gray-900">
                            {label}
                          </div>
                          <div className="text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">
                            {description}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Date Range Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 dark:text-gray-300 light:text-gray-700 mb-3">
                    Date Range
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {dateRangeOptions.map(({ id, label }) => (
                      <button
                        key={id}
                        onClick={() => setDateRange(id as DateRange)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          dateRange === id
                            ? 'bg-cyan-500 text-white'
                            : 'bg-white/5 dark:bg-white/5 light:bg-gray-100/80 text-gray-400 dark:text-gray-400 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-gray-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Custom Date Range */}
                  {dateRange === 'custom' && (
                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-300 dark:text-gray-300 light:text-gray-700 mb-1">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={customStartDate}
                          onChange={(e) => setCustomStartDate(e.target.value)}
                          className="w-full px-3 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-100/80 border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-lg text-white dark:text-white light:text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-300 dark:text-gray-300 light:text-gray-700 mb-1">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={customEndDate}
                          onChange={(e) => setCustomEndDate(e.target.value)}
                          className="w-full px-3 py-2 bg-white/10 dark:bg-white/10 light:bg-gray-100/80 border border-white/20 dark:border-white/20 light:border-gray-200/50 rounded-lg text-white dark:text-white light:text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Additional Options */}
                <div>
                  <label className="flex items-center gap-3 p-4 bg-white/5 dark:bg-white/5 light:bg-gray-100/80 rounded-xl cursor-pointer hover:bg-white/10 dark:hover:bg-white/10 light:hover:bg-gray-200/80 transition-all">
                    <input
                      type="checkbox"
                      checked={includeTechnicalIndicators}
                      onChange={(e) => setIncludeTechnicalIndicators(e.target.checked)}
                      className="w-4 h-4 text-cyan-500 bg-transparent border-gray-300 rounded focus:ring-cyan-500"
                    />
                    <div>
                      <div className="text-sm font-medium text-white dark:text-white light:text-gray-900">
                        Include Technical Indicators
                      </div>
                      <div className="text-xs text-gray-400 dark:text-gray-400 light:text-gray-600">
                        Add SMA, EMA, RSI to your export
                      </div>
                    </div>
                  </label>
                </div>

                {/* Export Status */}
                <AnimatePresence>
                  {exportStatus === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm">Export completed successfully!</span>
                    </motion.div>
                  )}

                  {exportStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400"
                    >
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-sm">Export failed. Please try again.</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions */}
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 text-gray-400 dark:text-gray-400 light:text-gray-600 hover:text-white dark:hover:text-white light:hover:text-gray-900 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleExport}
                    disabled={isExporting}
                    className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isExporting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Export Data
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
