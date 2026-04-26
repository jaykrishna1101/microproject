"use client"

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ClockIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'

type HistoryItem = {
  analysis_type?: 'text' | 'image' | 'multimodal'
  text_sentiment?: string
  image_sentiment?: string
  final_sentiment?: string
  confidence: number
  original_text?: string
  original_image?: string
  original_label?: string
  timestamp: string
}

const loadHistory = () => {
  if (typeof window === 'undefined') return []

  const stored = localStorage.getItem('history')
  return stored ? JSON.parse(stored) as HistoryItem[] : []
}

const getAnalysisColor = (analysisType?: HistoryItem['analysis_type']) => {
  switch (analysisType) {
    case 'text':
      return 'text-amber-600 dark:text-amber-300'
    case 'image':
      return 'text-cyan-600 dark:text-cyan-300'
    default:
      return 'text-violet-600 dark:text-violet-300'
  }
}

const getSentimentBadge = (sentiment?: string) => {
  switch (sentiment) {
    case 'positive':
      return 'border border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E]'
    case 'negative':
      return 'border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]'
    case 'neutral':
      return 'border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]'
    default:
      return 'border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]'
  }
}

export default function HistoryPage() {
  const [history] = useState<HistoryItem[]>(loadHistory)

  return (
    <div className="animation-fade-in space-y-6">
      <div className="rounded-2xl border border-amber-300/30 dark:border-white/10 bg-amber-50/40 dark:bg-slate-900/30 p-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100/50 dark:bg-amber-400/15 text-amber-600 dark:text-amber-300">
          <ClockIcon className="w-6 h-6" />
        </span>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-amber-600 dark:text-amber-300">Saved Runs</p>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Analysis History</h2>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-blue-50/40 dark:bg-slate-900/30 py-20 text-center">
          <MagnifyingGlassIcon className="mx-auto mb-4 w-14 h-14 text-cyan-600 dark:text-cyan-300" />
          <p className="text-lg font-bold text-slate-700 dark:text-slate-200">No history found</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Run an analysis first.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((item, i) => {
            const analysisType = item.analysis_type === 'text'
              ? 'Text Analysis'
              : item.analysis_type === 'image'
                ? 'Image Analysis'
                : 'Multimodal(Text + Visual)'

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl p-5 border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex flex-col gap-5 transition-all hover:-translate-y-0.5 hover:border-blue-400/50 dark:hover:border-cyan-300/40 sm:flex-row sm:items-center"
              >
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-100 dark:bg-[#020617]/70">
                  {item.original_image ? (
                    <img src={item.original_image} alt="Thumb" className="w-full h-full object-cover" />
                  ) : (
                    <MagnifyingGlassIcon className="w-8 h-8 text-cyan-600 dark:text-cyan-300" />
                  )}
                </div>
                <div className="flex-1 w-full">
                  <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div>
                      <p className={`text-xs font-bold ${getAnalysisColor(item.analysis_type)}`}>{analysisType}</p>
                      <p className="mt-1 line-clamp-2 text-lg font-bold leading-6 text-slate-900 dark:text-white">
                        {item.original_text ? `"${item.original_text}"` : item.original_label || 'Image-only analysis'}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-600 dark:text-slate-400">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    {item.text_sentiment && (
                      <span className={`rounded-md px-2 py-1 ${getSentimentBadge(item.text_sentiment)}`}>
                        T: {item.text_sentiment.toUpperCase()}
                      </span>
                    )}
                    {item.image_sentiment && (
                      <span className={`rounded-md px-2 py-1 ${getSentimentBadge(item.image_sentiment)}`}>
                        I: {item.image_sentiment.toUpperCase()}
                      </span>
                    )}
                    <span className={`rounded-md px-3 py-1 ${getSentimentBadge(item.final_sentiment)}`}>
                      OVERALL: {item.final_sentiment?.toUpperCase()} ({(item.confidence * 100).toFixed(0)}%)
                    </span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
