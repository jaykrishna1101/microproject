"use client"

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { PhotoIcon, XMarkIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import axios from 'axios'

export default function UploadPage() {
  const [text, setText] = useState('')
  const [model, setModel] = useState('hf')
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isHovering, setIsHovering] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text || !image) {
      setError("Please provide both text and an image.")
      return
    }
    
    setIsLoading(true)
    setError(null)
    
    try {
      const formData = new FormData()
      formData.append('text', text)
      formData.append('model', model)
      formData.append('image', image)

      const response = await axios.post('http://localhost:5000/api/predict-multimodal', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      const gradcamResponse = await axios.post('http://localhost:5000/api/gradcam', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      const finalData = {
        ...response.data,
        heatmap_url: gradcamResponse.data.heatmap_image_url,
        original_text: text,
        original_image: preview,
        timestamp: new Date().toISOString()
      }

      // Save to localStorage
      // Current result
      localStorage.setItem('currentResult', JSON.stringify(finalData))
      
      // History
      const history = JSON.parse(localStorage.getItem('history') || '[]')
      const newHistory = [finalData, ...history].slice(0, 10)
      localStorage.setItem('history', JSON.stringify(newHistory))

      router.push('/results')
      
    } catch (err: any) {
      console.error(err)
      setError(err.response?.data?.error || "Error connecting to the analytical engine.")
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto animation-fade-in relative">
      <h2 className="text-3xl font-bold mb-8">New Analysis</h2>
      
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-red-500/10 border border-red-500 text-red-500 p-4 rounded-xl mb-6"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-8 glass dark:glass-dark p-8 rounded-3xl">
        
        {/* Text Input */}
        <div>
          <label className="block text-sm font-medium mb-2 opacity-80">Text Component</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste text here..."
            className="w-full bg-white/50 dark:bg-black/20 border border-gray-300 dark:border-gray-700 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition"
            rows={4}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium mb-2 opacity-80">Visual Component</label>
            <div 
              className={`border-2 border-dashed rounded-2xl h-64 flex flex-col items-center justify-center transition p-4 relative overflow-hidden group
                ${isHovering ? 'border-blue-500 bg-blue-500/5' : 'border-gray-300 dark:border-gray-700 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              onDragOver={(e) => { e.preventDefault(); setIsHovering(true) }}
              onDragLeave={() => setIsHovering(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                <>
                  <img src={preview} alt="Preview" className="h-full w-full object-cover rounded-xl" />
                  <button 
                    type="button"
                    className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-full hover:bg-red-500 transition opacity-0 group-hover:opacity-100"
                    onClick={(e) => { e.stopPropagation(); setImage(null); setPreview(null) }}
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <div className="text-center cursor-pointer">
                  <PhotoIcon className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                  <p className="text-sm font-medium">Click or drag image here</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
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

          {/* Model Selection & Submit */}
          <div className="flex flex-col justify-between">
            <div>
              <label className="block text-sm font-medium mb-2 opacity-80">Text Model Selection</label>
              <select 
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full bg-white/50 dark:bg-black/20 border border-gray-300 dark:border-gray-700 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none transition appearance-none"
              >
                <option value="hf">HuggingFace (DistilBERT SST-2)</option>
                <option value="sklearn">Self-trained Scikit-Learn (IMDb)</option>
                <option value="vader">VADER Lexical Analyzer</option>
              </select>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isLoading}
              type="submit"
              className={`w-full py-4 rounded-xl font-bold text-white shadow-xl transition-all flex justify-center items-center gap-2
                ${isLoading ? 'bg-gray-500 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-blue-500/25'}`}
            >
              {isLoading ? (
                <>
                  <ArrowPathIcon className="w-5 h-5 animate-spin" />
                  Analyzing Fusion...
                  <div className="absolute bottom-0 left-0 h-1 bg-white/30 rounded-full w-full overflow-hidden">
                     <motion.div 
                        initial={{ x: '-100%' }} animate={{ x: '100%' }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                        className="h-full bg-white" />
                  </div>
                </>
              ) : (
                "Run Multimodal Analysis"
              )}
            </motion.button>
          </div>
        </div>
      </form>
    </div>
  )
}
