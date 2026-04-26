"use client"

import { useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowPathIcon,
  DocumentTextIcon,
  PhotoIcon,
  Squares2X2Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import axios from 'axios'

type AnalysisMode = 'text' | 'image' | 'multimodal'

const analysisModes = [
  {
    id: 'text' as AnalysisMode,
    title: 'Text Analysis',
    description: 'Analyze written content with the selected sentiment model.',
    icon: DocumentTextIcon,
    activeClass: 'border-amber-300/60 bg-amber-400/10 shadow-amber-500/20',
    activeIconClass: 'bg-amber-400 text-[#0F172A]',
    inactiveIconClass: 'bg-amber-400/10 text-amber-300',
    hoverClass: 'hover:border-amber-300/50',
  },
  {
    id: 'image' as AnalysisMode,
    title: 'Image Analysis',
    description: 'Analyze visual sentiment from an uploaded image.',
    icon: PhotoIcon,
    activeClass: 'border-cyan-300/60 bg-cyan-400/10 shadow-cyan-500/20',
    activeIconClass: 'bg-cyan-400 text-[#0F172A]',
    inactiveIconClass: 'bg-cyan-400/10 text-cyan-300',
    hoverClass: 'hover:border-cyan-300/50',
  },
  {
    id: 'multimodal' as AnalysisMode,
    title: 'Multimodal(Text + Visual)',
    description: 'Combine text and image signals into one fused result.',
    icon: Squares2X2Icon,
    activeClass: 'border-violet-300/60 bg-violet-400/10 shadow-violet-500/20',
    activeIconClass: 'bg-violet-400 text-white',
    inactiveIconClass: 'bg-violet-400/10 text-violet-300',
    hoverClass: 'hover:border-violet-300/50',
  },
]

export default function UploadPage() {
  const searchParams = useSearchParams()
  const initialMode = searchParams.get('mode')
  const [mode, setMode] = useState<AnalysisMode>(
    initialMode === 'text' || initialMode === 'image' || initialMode === 'multimodal'
      ? initialMode
      : 'multimodal'
  )
  const [text, setText] = useState('')
  const [model, setModel] = useState('hf')
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isHovering, setIsHovering] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const needsText = mode === 'text' || mode === 'multimodal'
  const needsImage = mode === 'image' || mode === 'multimodal'
  const modeAccent = getModeAccent(mode)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImage(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsHovering(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      setImage(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const saveResult = (result: Record<string, unknown>) => {
    localStorage.setItem('currentResult', JSON.stringify(result))

    const history = JSON.parse(localStorage.getItem('history') || '[]')
    const newHistory = [result, ...history].slice(0, 10)
    localStorage.setItem('history', JSON.stringify(newHistory))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (needsText && !text.trim()) {
      setError('Please provide text for this analysis.')
      return
    }

    if (needsImage && !image) {
      setError('Please provide an image for this analysis.')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      let finalData: Record<string, unknown>

      if (mode === 'text') {
        const response = await axios.post('http://localhost:5000/api/predict-text', {
          text,
          model,
        })

        finalData = {
          analysis_type: mode,
          final_sentiment: response.data.text_sentiment?.toLowerCase(),
          text_sentiment: response.data.text_sentiment?.toLowerCase(),
          confidence: response.data.confidence,
          original_text: text,
          timestamp: new Date().toISOString(),
        }
      } else if (mode === 'image' && image) {
        const formData = new FormData()
        formData.append('image', image)

        const response = await axios.post('http://localhost:5000/api/predict-image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        const gradcamResponse = await axios.post('http://localhost:5000/api/gradcam', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        finalData = {
          analysis_type: mode,
          final_sentiment: response.data.image_sentiment?.toLowerCase(),
          image_sentiment: response.data.image_sentiment?.toLowerCase(),
          confidence: response.data.confidence,
          heatmap_url: gradcamResponse.data.heatmap_image_url,
          original_image: preview,
          original_label: response.data.original_label,
          timestamp: new Date().toISOString(),
        }
      } else {
        const formData = new FormData()
        formData.append('text', text)
        formData.append('model', model)
        formData.append('image', image as File)

        const response = await axios.post('http://localhost:5000/api/predict-multimodal', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        const gradcamResponse = await axios.post('http://localhost:5000/api/gradcam', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        finalData = {
          ...response.data,
          analysis_type: mode,
          heatmap_url: gradcamResponse.data.heatmap_image_url,
          original_text: text,
          original_image: preview,
          timestamp: new Date().toISOString(),
        }
      }

      saveResult(finalData)
      router.push('/results')
    } catch (err: unknown) {
      console.error(err)
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error
        : null
      setError(message || 'Error connecting to the analytical engine.')
      setIsLoading(false)
    }
  }

  return (
    <div className="animation-fade-in space-y-6">
      <div className="glass dark:glass-dark overflow-hidden rounded-2xl p-6">
        <div className="relative">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
          <p className={`text-sm font-bold uppercase tracking-[0.22em] ${modeAccent.eyebrow}`}>Neural Input Studio</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950 dark:text-white">New Analysis</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            Select a channel, provide the input, and run the AI sentiment engine with confidence tracking.
          </p>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-3" aria-label="Analysis sections">
        {analysisModes.map((item) => {
          const Icon = item.icon
          const isActive = mode === item.id

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode(item.id)
                setError(null)
              }}
              className={`min-h-40 rounded-lg border p-5 text-left transition focus-ring ${
                isActive
                  ? `${item.activeClass} shadow-lg`
                  : `border-white/10 bg-[#0F172A]/70 hover:bg-[#111C33] ${item.hoverClass}`
              }`}
            >
              <span className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${
                isActive
                  ? item.activeIconClass
                  : item.inactiveIconClass
              }`}>
                <Icon className="w-5 h-5" />
              </span>
              <h3 className="text-lg font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {item.description}
              </p>
            </button>
          )
        })}
      </section>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-4 text-sm font-bold text-[#EF4444]"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="glass dark:glass-dark glow-card space-y-6 rounded-2xl p-5 sm:p-6 lg:p-8">
        {needsText && (
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-200">Text Component</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste text here..."
              className="focus-ring min-h-36 w-full resize-y rounded-xl border border-cyan-400/15 bg-[#020617]/80 p-4 text-sm leading-6 text-slate-100 transition placeholder:text-slate-500"
              rows={4}
            />
          </div>
        )}

        <div className={`grid gap-6 ${needsText && needsImage ? 'lg:grid-cols-2' : 'lg:grid-cols-[minmax(0,1fr)_360px]'}`}>
          {needsImage && (
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-200">Visual Component</label>
              <div
                className={`group relative flex h-72 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-4 transition ${
                  isHovering
                    ? modeAccent.dropActive
                    : `border-cyan-400/15 bg-[#020617]/45 hover:bg-white/[0.04] ${modeAccent.dropHover}`
                }`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsHovering(true)
                }}
                onDragLeave={() => setIsHovering(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                {preview ? (
                  <>
                    <img src={preview} alt="Preview" className="h-full w-full rounded-xl object-cover" />
                    <button
                      type="button"
                      className="absolute right-3 top-3 rounded-xl bg-black/60 p-2 text-white opacity-0 transition hover:bg-[#EF4444] group-hover:opacity-100 focus-ring"
                      onClick={(e) => {
                        e.stopPropagation()
                        setImage(null)
                        setPreview(null)
                      }}
                    >
                      <XMarkIcon className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <div className="text-center cursor-pointer">
                    <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                      <PhotoIcon className="w-7 h-7" />
                    </span>
                    <p className="text-sm font-bold text-slate-200">Click or drag image here</p>
                    <p className="mt-1 text-xs text-slate-500">PNG, JPG up to 10MB</p>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col justify-between gap-8">
            {needsText && (
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-200">Text Model Selection</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="focus-ring w-full appearance-none rounded-xl border border-cyan-400/15 bg-[#020617]/80 p-4 text-sm text-slate-100 transition"
                >
                  <option value="hf">HuggingFace (DistilBERT SST-2)</option>
                  <option value="sklearn">Self-trained Scikit-Learn (IMDb)</option>
                  <option value="vader">VADER Lexical Analyzer</option>
                </select>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading}
              type="submit"
              className={`focus-ring relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl font-bold text-white shadow-lg transition-all ${
                isLoading ? 'cursor-not-allowed bg-gray-500' : modeAccent.button
              }`}
            >
              {isLoading ? (
                <>
                  <ArrowPathIcon className="w-5 h-5 animate-spin" />
                  Running Analysis...
                  <div className="absolute bottom-0 left-0 h-1 bg-white/30 rounded-full w-full overflow-hidden">
                    <motion.div
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                      className="h-full bg-white"
                    />
                  </div>
                </>
              ) : (
                `Run ${analysisModes.find((item) => item.id === mode)?.title}`
              )}
            </motion.button>
          </div>
        </div>
      </form>
    </div>
  )
}

const getModeAccent = (mode: AnalysisMode) => {
  switch (mode) {
    case 'text':
      return {
        eyebrow: 'text-amber-300',
        button: 'glow-button bg-amber-500 text-[#0F172A] shadow-amber-500/20 hover:bg-amber-400',
        dropActive: 'border-amber-300 bg-amber-400/10',
        dropHover: 'hover:border-amber-300',
      }
    case 'image':
      return {
        eyebrow: 'text-cyan-300',
        button: 'glow-button bg-cyan-500 text-[#0F172A] shadow-cyan-500/20 hover:bg-cyan-400',
        dropActive: 'border-cyan-300 bg-cyan-400/10',
        dropHover: 'hover:border-cyan-300',
      }
    default:
      return {
        eyebrow: 'text-violet-300',
        button: 'glow-button bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#8B5CF6] shadow-violet-500/20 hover:brightness-110',
        dropActive: 'border-violet-300 bg-violet-400/10',
        dropHover: 'hover:border-violet-300',
      }
  }
}
