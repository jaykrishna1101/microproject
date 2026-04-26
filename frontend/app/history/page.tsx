"use client"

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ClockIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('history')
    if (stored) {
      setHistory(JSON.parse(stored))
    }
  }, [])

  return (
    <div className="max-w-4xl mx-auto animation-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <ClockIcon className="w-8 h-8 text-blue-500" />
        <h2 className="text-3xl font-bold">Analysis History</h2>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-20 opacity-50">
          <MagnifyingGlassIcon className="w-16 h-16 mx-auto mb-4" />
          <p className="text-xl">No history found. Run an analysis first!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass dark:glass-dark p-6 rounded-2xl flex flex-col sm:flex-row gap-6 items-center hover:border-blue-500/50 transition-colors"
            >
              <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-gray-100 dark:bg-black/30">
                {item.original_image && (
                  <img src={item.original_image} alt="Thumb" className="w-full h-full object-cover" />
                )}
              </div>
              <div className="flex-1 w-full">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-lg leading-tight line-clamp-2">"{item.original_text}"</p>
                  <span className="text-xs opacity-60 shrink-0 ml-4">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 mt-4 text-xs font-bold font-mono">
                  <span className={`px-2 py-1 rounded-md ${item.text_sentiment === 'positive' ? 'bg-green-500/10 text-green-500' : item.text_sentiment === 'negative' ? 'bg-red-500/10 text-red-500' : 'bg-gray-500/10 text-gray-500'}`}>
                    T: {item.text_sentiment.toUpperCase()}
                  </span>
                  <span className={`px-2 py-1 rounded-md ${item.image_sentiment === 'positive' ? 'bg-green-500/10 text-green-500' : item.image_sentiment === 'negative' ? 'bg-red-500/10 text-red-500' : 'bg-gray-500/10 text-gray-500'}`}>
                    I: {item.image_sentiment.toUpperCase()}
                  </span>
                  <span className={`px-3 py-1 rounded-md text-white bg-gradient-to-r from-blue-500 to-purple-500`}>
                    OVERALL: {item.final_sentiment.toUpperCase()} ({(item.confidence * 100).toFixed(0)}%)
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
