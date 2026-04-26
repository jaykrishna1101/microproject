"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts'
import {
  ArrowUturnLeftIcon,
  PhotoIcon,
  CheckCircleIcon,
  XCircleIcon,
  MinusCircleIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'

type AnalysisResult = {
  analysis_type?: 'text' | 'image' | 'multimodal'
  text_sentiment?: string
  image_sentiment?: string
  final_sentiment?: string
  confidence: number
  original_text?: string
  original_image?: string
  heatmap_url?: string
}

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

const loadCurrentResult = () => {
  if (typeof window === 'undefined') return null
  const stored = localStorage.getItem('currentResult')
  return stored ? JSON.parse(stored) as AnalysisResult : null
}

const loadHistory = () => {
  if (typeof window === 'undefined') return []
  const stored = localStorage.getItem('history')
  return stored ? JSON.parse(stored) as HistoryItem[] : []
}

const calculateCombinedMetrics = (history: HistoryItem[]) => {
  if (history.length === 0) {
    return {
      totalAnalyses: 0,
      averageConfidence: 0,
      sentimentDistribution: { positive: 0, negative: 0, neutral: 0 },
      analysisTypeDistribution: { text: 0, image: 0, multimodal: 0 },
    }
  }

  const sentimentCounts = { positive: 0, negative: 0, neutral: 0 }
  const typesCounts = { text: 0, image: 0, multimodal: 0 }
  let totalConfidence = 0

  history.forEach((item) => {
    totalConfidence += item.confidence
    const sentiment = item.final_sentiment?.toLowerCase() || 'neutral'
    if (sentiment === 'positive' || sentiment === 'negative' || sentiment === 'neutral') {
      sentimentCounts[sentiment as keyof typeof sentimentCounts]++
    }
    const type = item.analysis_type || 'multimodal'
    if (type === 'text' || type === 'image' || type === 'multimodal') {
      typesCounts[type]++
    }
  })

  return {
    totalAnalyses: history.length,
    averageConfidence: totalConfidence / history.length,
    sentimentDistribution: sentimentCounts,
    analysisTypeDistribution: typesCounts,
  }
}

const getEmotion = (sentiment?: string) => {
  switch (sentiment?.toLowerCase()) {
    case 'positive':
      return { label: 'Happy', text: 'text-yellow-300', bg: 'bg-yellow-300' }
    case 'negative':
      return { label: 'Angry', text: 'text-red-300', bg: 'bg-red-300' }
    case 'neutral':
      return { label: 'Calm', text: 'text-cyan-300', bg: 'bg-cyan-300' }
    default:
      return { label: 'Neutral', text: 'text-cyan-300', bg: 'bg-cyan-300' }
  }
}

const getSentimentIcon = (sentiment?: string) => {
  switch(sentiment?.toLowerCase()) {
    case 'positive': return <CheckCircleIcon className="w-8 h-8 text-[#22C55E]" />
    case 'negative': return <XCircleIcon className="w-8 h-8 text-[#EF4444]" />
    case 'neutral': return <MinusCircleIcon className="w-8 h-8 text-[#F59E0B]" />
    default: return null
  }
}

const getSentimentBadge = (sentiment?: string) => {
  switch(sentiment?.toLowerCase()) {
    case 'positive': return 'border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E]'
    case 'negative': return 'border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]'
    case 'neutral': return 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]'
    default: return 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]'
  }
}

const getSentimentColor = (sentiment?: string) => {
  switch(sentiment?.toLowerCase()) {
    case 'positive': return 'text-[#22C55E]'
    case 'negative': return 'text-[#EF4444]'
    case 'neutral': return 'text-[#F59E0B]'
    default: return 'text-[#F59E0B]'
  }
}

export default function ResultsPage() {
  const [data] = useState<AnalysisResult | null>(loadCurrentResult)
  const [showHeatmap, setShowHeatmap] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [metrics, setMetrics] = useState({
    totalAnalyses: 0,
    averageConfidence: 0,
    sentimentDistribution: { positive: 0, negative: 0, neutral: 0 },
    analysisTypeDistribution: { text: 0, image: 0, multimodal: 0 },
  })
  const router = useRouter()

  useEffect(() => {
    const historyData = loadHistory()
    setHistory(historyData)
    setMetrics(calculateCombinedMetrics(historyData))
  }, [])

  useEffect(() => {
    if (!data && history.length === 0) {
      router.push('/upload')
    }
  }, [data, history.length, router])

  if (!data && history.length === 0) return <div className="p-10 text-center animate-pulse text-slate-900 dark:text-slate-100">Loading Results...</div>

  const analysisType = data?.analysis_type || 'multimodal'
  const hasText = Boolean(data?.original_text)
  const hasImage = Boolean(data?.original_image)
  const isMultimodal = analysisType === 'multimodal'
  const analysisColor = analysisType === 'text'
    ? 'text-amber-600 dark:text-amber-300'
    : analysisType === 'image'
      ? 'text-cyan-600 dark:text-cyan-300'
      : 'text-violet-600 dark:text-violet-300'
  const finalAccent = analysisType === 'text'
    ? 'border-amber-400/50'
    : analysisType === 'image'
      ? 'border-cyan-400/50'
      : 'border-violet-400/50'
  const finalBar = analysisType === 'text'
    ? 'bg-amber-400'
    : analysisType === 'image'
      ? 'bg-cyan-400'
      : 'bg-violet-400'

  const chartData = data ? [{ name: 'Confidence', value: data.confidence * 100 }] : []

  const sentimentChartData = [
    { name: 'Positive', value: metrics.sentimentDistribution.positive, fill: '#22C55E' },
    { name: 'Negative', value: metrics.sentimentDistribution.negative, fill: '#EF4444' },
    { name: 'Neutral', value: metrics.sentimentDistribution.neutral, fill: '#F59E0B' },
  ]

  const analysisTypeChartData = [
    { name: 'Text', value: metrics.analysisTypeDistribution.text, fill: '#D97706' },
    { name: 'Image', value: metrics.analysisTypeDistribution.image, fill: '#0891B2' },
    { name: 'Multimodal', value: metrics.analysisTypeDistribution.multimodal, fill: '#A855F7' },
  ]

  const emotion = data ? getEmotion(data.final_sentiment) : getEmotion('neutral')

  return (
    <div className="animation-fade-in space-y-6">
      {data && (
        <>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className={`text-sm font-bold ${analysisColor}`}>
                {analysisType === 'text' ? 'Text Analysis' : analysisType === 'image' ? 'Image Analysis' : 'Multimodal(Text + Visual)'}
              </p>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Live Results Dashboard</h2>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/upload')}
              className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-blue-400/40 dark:border-cyan-400/20 bg-blue-100/50 dark:bg-white/5 px-4 text-sm font-bold text-blue-600 dark:text-slate-200 transition hover:border-blue-500 dark:hover:border-cyan-300 hover:text-blue-700 dark:hover:text-cyan-200"
            >
              <ArrowUturnLeftIcon className="w-4 h-4" /> New Analysis
            </motion.button>
          </div>

          <div className={`grid gap-5 ${isMultimodal ? 'md:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-2'}`}>
            {data.text_sentiment && (
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex min-h-40 flex-col items-center justify-center p-6 text-center">
                <p className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-400">Text Sentiment</p>
                {getSentimentIcon(data.text_sentiment)}
                <p className={`mt-2 rounded-full border px-3 py-1 text-sm font-black uppercase ${getSentimentBadge(data.text_sentiment)}`}>
                  {data.text_sentiment}
                </p>
              </motion.div>
            )}

            {data.image_sentiment && (
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex min-h-40 flex-col items-center justify-center p-6 text-center">
                <p className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-400">Image Sentiment</p>
                {getSentimentIcon(data.image_sentiment)}
                <p className={`mt-2 rounded-full border px-3 py-1 text-sm font-black uppercase ${getSentimentBadge(data.image_sentiment)}`}>
                  {data.image_sentiment}
                </p>
              </motion.div>
            )}

            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }} className={`relative flex min-h-40 flex-col items-center justify-center overflow-hidden rounded-2xl border p-6 text-center bg-gradient-to-br from-white/60 to-white/40 dark:from-slate-900/40 dark:to-slate-900/20 ${finalAccent}`}>
              <div className={`absolute top-0 h-1 w-full ${finalBar}`} />
              <p className={`mb-2 text-sm font-bold ${analysisColor}`}>
                {isMultimodal ? 'FINAL FUSION RESULT' : 'FINAL RESULT'}
              </p>
              {getSentimentIcon(data.final_sentiment)}
              <p className={`mt-2 text-3xl font-black uppercase ${getSentimentColor(data.final_sentiment)}`}>
                {data.final_sentiment}
              </p>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-300/40 dark:bg-white/10">
                <div className={`h-full rounded-full ${finalBar}`} style={{ width: `${Math.round(data.confidence * 100)}%` }} />
              </div>
            </motion.div>

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }} className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex min-h-40 flex-col items-center justify-center p-6 text-center">
              <p className="mb-3 text-sm font-bold text-slate-600 dark:text-slate-400">Primary Emotion</p>
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-slate-300/50 dark:border-white/10 bg-slate-100/40 dark:bg-white/5">
                <span className={`pulse-dot h-8 w-8 rounded-full ${emotion.bg}`} />
              </div>
              <p className={`mt-3 text-xl font-black ${emotion.text}`}>{emotion.label}</p>
            </motion.div>
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-5">
              {hasText && (
                <div className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 p-6">
                  <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Text Input</h3>
                  <p className="rounded-xl bg-blue-100/50 dark:bg-slate-800/50 p-4 text-sm leading-6 text-slate-700 dark:text-slate-300">
                    &quot;{data.original_text}&quot;
                  </p>
                </div>
              )}

              {hasImage && (
                <div className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 p-6">
                  <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Visual Input & Grad-CAM</h3>
                    {data.heatmap_url && (
                      <button
                        onClick={() => setShowHeatmap(!showHeatmap)}
                        className="focus-ring inline-flex h-9 items-center justify-center rounded-xl border border-cyan-400/40 dark:border-cyan-400/20 bg-cyan-100/40 dark:bg-cyan-400/10 px-3 text-xs font-bold text-cyan-600 dark:text-cyan-300 transition hover:bg-cyan-200/40 dark:hover:bg-cyan-400/15"
                      >
                        Toggle Heatmap
                      </button>
                    )}
                  </div>
                  <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-blue-100 dark:bg-slate-800/50">
                    <img
                      src={showHeatmap && data.heatmap_url ? data.heatmap_url : data.original_image || ''}
                      alt="Analyzed visual"
                      className="object-contain w-full h-full transition-all"
                    />
                  </div>
                </div>
              )}

              {!hasText && !hasImage && (
                <div className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex min-h-48 items-center justify-center p-6">
                  <PhotoIcon className="w-12 h-12 text-slate-400 dark:text-slate-500" />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex flex-col p-6">
              <h3 className="mb-6 text-lg font-bold text-slate-900 dark:text-white">
                {isMultimodal ? 'Fusion Confidence Score' : 'Confidence Score'}
              </h3>
              <div className="mb-6">
                <div className="mb-2 flex justify-between text-xs font-bold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
                  <span>Confidence</span>
                  <span>{(data.confidence * 100).toFixed(1)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-300/40 dark:bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#8B5CF6]" style={{ width: `${Math.round(data.confidence * 100)}%` }} />
                </div>
              </div>
              <div className="flex-1 min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis dataKey="name" type="category" hide />
                    <Tooltip
                      cursor={{fill: 'transparent'}}
                      contentStyle={{ borderRadius: '8px', border: 'none', background: 'rgba(15, 23, 42, 0.92)', color: '#fff' }}
                      formatter={(value) => [`${Number(value ?? 0).toFixed(2)}%`, 'Confidence']}
                    />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="url(#colorUv)" />
                      ))}
                    </Bar>
                    <defs>
                      <linearGradient id="colorUv" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#2563EB" />
                        <stop offset="55%" stopColor="#06B6D4" />
                        <stop offset="100%" stopColor="#8B5CF6" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 text-center">
                <span className="text-4xl font-black text-cyan-600 dark:text-cyan-300">
                  {(data.confidence * 100).toFixed(1)}%
                </span>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {isMultimodal ? 'Overall Multi-modal Confidence' : 'Model Confidence'}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {history.length > 0 && (
        <div className="space-y-6 border-t border-slate-300/50 dark:border-white/10 pt-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-400/15 text-violet-600 dark:text-violet-300">
              <SparklesIcon className="w-6 h-6" />
            </span>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-violet-600 dark:text-violet-300">Combined Analytics</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Overall Dashboard</h3>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-4">
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex flex-col items-center justify-center p-6 text-center">
              <p className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-400">Total Analyses</p>
              <p className="text-4xl font-black text-blue-600 dark:text-blue-300">{metrics.totalAnalyses}</p>
            </motion.div>

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex flex-col items-center justify-center p-6 text-center">
              <p className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-400">Avg Confidence</p>
              <p className="text-4xl font-black text-cyan-600 dark:text-cyan-300">{(metrics.averageConfidence * 100).toFixed(1)}%</p>
            </motion.div>

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex flex-col items-center justify-center p-6 text-center">
              <p className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-400">Positive</p>
              <p className="text-4xl font-black text-green-600 dark:text-green-400">{metrics.sentimentDistribution.positive}</p>
            </motion.div>

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 flex flex-col items-center justify-center p-6 text-center">
              <p className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-400">Negative</p>
              <p className="text-4xl font-black text-red-600 dark:text-red-400">{metrics.sentimentDistribution.negative}</p>
            </motion.div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 p-6">
              <h4 className="mb-6 text-lg font-bold text-slate-900 dark:text-white">Sentiment Distribution</h4>
              <div className="flex h-[300px] items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {sentimentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 p-6">
              <h4 className="mb-6 text-lg font-bold text-slate-900 dark:text-white">Analysis Type Distribution</h4>
              <div className="flex h-[300px] items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analysisTypeChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analysisTypeChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
