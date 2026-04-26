"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { ArrowUturnLeftIcon, PhotoIcon, CheckCircleIcon, XCircleIcon, MinusCircleIcon } from '@heroicons/react/24/outline'

export default function ResultsPage() {
  const [data, setData] = useState<any>(null)
  const [showHeatmap, setShowHeatmap] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const stored = localStorage.getItem('currentResult')
    if (stored) {
      setData(JSON.parse(stored))
    } else {
      router.push('/upload')
    }
  }, [router])

  if (!data) return <div className="p-10 text-center animate-pulse">Loading Results...</div>

  // Create chart data
  const chartData = [
    { name: 'Fusion Confidence', value: data.confidence * 100 }
  ]

  const getSentimentColor = (sentiment: string) => {
    switch(sentiment?.toLowerCase()) {
      case 'positive': return 'text-green-500'
      case 'negative': return 'text-red-500'
      case 'neutral': return 'text-gray-500'
      default: return 'text-gray-500'
    }
  }
  
  const getSentimentIcon = (sentiment: string) => {
    switch(sentiment?.toLowerCase()) {
      case 'positive': return <CheckCircleIcon className="w-8 h-8 text-green-500" />
      case 'negative': return <XCircleIcon className="w-8 h-8 text-red-500" />
      case 'neutral': return <MinusCircleIcon className="w-8 h-8 text-gray-500" />
      default: return null
    }
  }

  return (
    <div className="max-w-5xl mx-auto animation-fade-in space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Analysis Results</h2>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push('/upload')}
          className="flex items-center gap-2 text-sm font-medium opacity-70 hover:opacity-100"
        >
          <ArrowUturnLeftIcon className="w-4 h-4" /> New Analysis
        </motion.button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Results Cards */}
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="glass dark:glass-dark p-6 rounded-3xl flex flex-col items-center justify-center text-center">
          <p className="text-sm font-medium opacity-60 mb-2">Text Sentiment</p>
          {getSentimentIcon(data.text_sentiment)}
          <p className={`text-2xl font-bold uppercase mt-2 ${getSentimentColor(data.text_sentiment)}`}>
            {data.text_sentiment}
          </p>
        </motion.div>

        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="glass dark:glass-dark p-6 rounded-3xl flex flex-col items-center justify-center text-center">
          <p className="text-sm font-medium opacity-60 mb-2">Image Sentiment</p>
          {getSentimentIcon(data.image_sentiment)}
          <p className={`text-2xl font-bold uppercase mt-2 ${getSentimentColor(data.image_sentiment)}`}>
            {data.image_sentiment}
          </p>
        </motion.div>

        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }} className="glass dark:glass-dark p-6 rounded-3xl flex flex-col items-center justify-center text-center border-blue-500/30 border-2 relative overflow-hidden">
          <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500" />
          <p className="text-sm font-bold opacity-80 mb-2 text-blue-500">FINAL FUSION RESULT</p>
          {getSentimentIcon(data.final_sentiment)}
          <p className={`text-3xl font-black uppercase mt-2 ${getSentimentColor(data.final_sentiment)}`}>
            {data.final_sentiment}
          </p>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Previews */}
        <div className="space-y-6">
          <div className="glass dark:glass-dark p-6 rounded-3xl">
             <h3 className="text-lg font-bold mb-4 opacity-80">Text Input</h3>
             <p className="bg-gray-100 dark:bg-black/30 p-4 rounded-xl italic">"{data.original_text}"</p>
          </div>
          
          <div className="glass dark:glass-dark p-6 rounded-3xl">
             <div className="flex justify-between items-center mb-4">
               <h3 className="text-lg font-bold opacity-80">Visual Input & Grad-CAM</h3>
               {data.heatmap_url && (
                 <button 
                  onClick={() => setShowHeatmap(!showHeatmap)}
                  className="text-xs bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 px-3 py-1 rounded-full transition font-bold"
                 >
                   Toggle Heatmap
                 </button>
               )}
             </div>
             <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 dark:bg-black/30 flex items-center justify-center">
                {data.original_image ? (
                  <img 
                    src={showHeatmap && data.heatmap_url ? data.heatmap_url : data.original_image} 
                    alt="Analyzed visual" 
                    className="object-contain w-full h-full transition-all"
                  />
                ) : (
                  <PhotoIcon className="w-12 h-12 text-gray-300" />
                )}
             </div>
          </div>
        </div>

        {/* Confidence Chart */}
        <div className="glass dark:glass-dark p-6 rounded-3xl flex flex-col">
          <h3 className="text-lg font-bold mb-6 opacity-80">Fusion Confidence Score</h3>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="name" type="category" hide />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', background: 'rgba(0,0,0,0.8)', color: '#fff' }}
                  formatter={(value: number) => [`${value.toFixed(2)}%`, 'Confidence']}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="url(#colorUv)" />
                  ))}
                </Bar>
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-center">
            <span className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
              {(data.confidence * 100).toFixed(1)}%
            </span>
            <p className="text-sm opacity-60 mt-1">Overall Multi-modal Confidence</p>
          </div>
        </div>
      </div>
    </div>
  )
}
