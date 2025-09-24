'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '@/contexts/ThemeContext'
import { ChevronUp, ChevronDown, Search } from 'lucide-react'

interface Column<T> {
  key: keyof T
  label: string
  sortable?: boolean
  render?: (value: unknown, row: T) => React.ReactNode
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  searchable?: boolean
  sortable?: boolean
  pagination?: boolean
  pageSize?: number
  className?: string
}

function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  searchable = true,
  sortable = true,
  pagination = true,
  pageSize = 10,
  className = ''
}: DataTableProps<T>) {
  const { resolvedTheme } = useTheme()
  const [searchTerm, setSearchTerm] = useState('')
  const [sortConfig, setSortConfig] = useState<{ key: keyof T; direction: 'asc' | 'desc' } | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  const filteredData = data.filter(item =>
    Object.values(item).some(value =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  )

  const sortedData = sortConfig
    ? [...filteredData].sort((a, b) => {
        const aVal = a[sortConfig.key]
        const bVal = b[sortConfig.key]
        
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1
        return 0
      })
    : filteredData

  const paginatedData = pagination
    ? sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : sortedData

  const totalPages = Math.ceil(sortedData.length / pageSize)

  const handleSort = (key: keyof T) => {
    if (!sortable) return
    
    setSortConfig(prev => ({
      key,
      direction: prev?.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  return (
    <div className={`w-full ${className}`}>
      {/* Search and Filters */}
      {searchable && (
        <div className="mb-6 flex gap-4">
          <div className="relative flex-1">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
              resolvedTheme === 'dark' ? 'text-gray-400' : 'text-slate-500'
            }`} />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-lg border transition-colors ${
                resolvedTheme === 'dark' 
                  ? 'bg-slate-800 border-slate-700 text-white placeholder-gray-400 focus:border-cyan-500' 
                  : 'bg-white border-slate-200 text-slate-900 placeholder-slate-500 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-cyan-500/20`}
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className={`rounded-xl overflow-hidden border ${
        resolvedTheme === 'dark' 
          ? 'bg-slate-800 border-slate-700' 
          : 'bg-white border-slate-200'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={`border-b ${
                resolvedTheme === 'dark' ? 'border-slate-700' : 'border-slate-200'
              }`}>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className={`px-6 py-4 text-left font-semibold ${
                      resolvedTheme === 'dark' ? 'text-gray-300' : 'text-slate-700'
                    } ${sortable && column.sortable !== false ? 'cursor-pointer hover:bg-slate-700/50' : ''}`}
                    onClick={() => column.sortable !== false && handleSort(column.key)}
                  >
                    <div className="flex items-center gap-2">
                      {column.label}
                      {sortable && column.sortable !== false && (
                        <div className="flex flex-col">
                          <ChevronUp 
                            className={`w-3 h-3 ${
                              sortConfig?.key === column.key && sortConfig.direction === 'asc'
                                ? resolvedTheme === 'dark' ? 'text-cyan-400' : 'text-blue-500'
                                : resolvedTheme === 'dark' ? 'text-gray-500' : 'text-slate-400'
                            }`} 
                          />
                          <ChevronDown 
                            className={`w-3 h-3 -mt-1 ${
                              sortConfig?.key === column.key && sortConfig.direction === 'desc'
                                ? resolvedTheme === 'dark' ? 'text-cyan-400' : 'text-blue-500'
                                : resolvedTheme === 'dark' ? 'text-gray-500' : 'text-slate-400'
                            }`} 
                          />
                        </div>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className={`border-b ${
                    resolvedTheme === 'dark' 
                      ? 'border-slate-700 hover:bg-slate-700/50' 
                      : 'border-slate-200 hover:bg-slate-50'
                  } transition-colors`}
                >
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      className={`px-6 py-4 ${
                        resolvedTheme === 'dark' ? 'text-gray-300' : 'text-slate-700'
                      }`}
                    >
                      {column.render 
                        ? column.render(row[column.key], row)
                        : String(row[column.key])
                      }
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <div className={`text-sm ${
            resolvedTheme === 'dark' ? 'text-gray-400' : 'text-slate-600'
          }`}>
            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} results
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentPage === 1
                  ? resolvedTheme === 'dark' 
                    ? 'bg-slate-700 text-gray-500 cursor-not-allowed' 
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : resolvedTheme === 'dark' 
                    ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' 
                    : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Previous
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === page
                        ? resolvedTheme === 'dark' 
                          ? 'bg-cyan-500 text-white' 
                          : 'bg-blue-500 text-white'
                        : resolvedTheme === 'dark' 
                          ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' 
                          : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                )
              })}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentPage === totalPages
                  ? resolvedTheme === 'dark' 
                    ? 'bg-slate-700 text-gray-500 cursor-not-allowed' 
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : resolvedTheme === 'dark' 
                    ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' 
                    : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
