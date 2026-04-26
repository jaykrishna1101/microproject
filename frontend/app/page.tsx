"use client"

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  ArrowRightIcon,
  DocumentTextIcon,
  PhotoIcon,
  Squares2X2Icon,
} from '@heroicons/react/24/outline'

const sections = [
  {
    title: 'Text Analysis',
    description: 'Classify sentiment from typed or pasted text using the selected NLP model.',
    icon: DocumentTextIcon,
    href: '/upload?mode=text',
    iconColor: 'bg-amber-100 dark:bg-amber-400/15 text-amber-600 dark:text-amber-300',
    linkColor: 'text-amber-600 dark:text-amber-300 hover:text-amber-700 dark:hover:text-amber-200',
    borderColor: 'hover:border-amber-400/50 dark:hover:border-amber-300/50',
  },
  {
    title: 'Image Analysis',
    description: 'Upload a visual and inspect the predicted image sentiment with Grad-CAM support.',
    icon: PhotoIcon,
    href: '/upload?mode=image',
    iconColor: 'bg-cyan-100 dark:bg-cyan-400/15 text-cyan-600 dark:text-cyan-300',
    linkColor: 'text-cyan-600 dark:text-cyan-300 hover:text-cyan-700 dark:hover:text-cyan-200',
    borderColor: 'hover:border-cyan-400/50 dark:hover:border-cyan-300/50',
  },
  {
    title: 'Multimodal(Text + Visual)',
    description: 'Fuse language and image signals into one combined sentiment result.',
    icon: Squares2X2Icon,
    href: '/upload?mode=multimodal',
    iconColor: 'bg-violet-100 dark:bg-violet-400/15 text-violet-600 dark:text-violet-300',
    linkColor: 'text-violet-600 dark:text-violet-300 hover:text-violet-700 dark:hover:text-violet-200',
    borderColor: 'hover:border-violet-400/50 dark:hover:border-violet-300/50',
  },
]

export default function Home() {
  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden rounded-3xl border border-blue-500/20 dark:border-cyan-400/20 bg-blue-50/50 dark:bg-[#0F172A] px-6 py-10 text-slate-900 dark:text-white shadow-md dark:shadow-2xl dark:shadow-cyan-950/30 sm:px-8 lg:px-10"
      >
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(37,99,235,0.12),transparent_38%,rgba(6,182,212,0.08)_58%,rgba(139,92,246,0.14))] dark:bg-[linear-gradient(120deg,rgba(37,99,235,0.22),transparent_38%,rgba(6,182,212,0.18)_58%,rgba(139,92,246,0.24))]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(37,99,235,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(37,99,235,0.04)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:36px_36px] opacity-35" />

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_420px] lg:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-blue-400/40 dark:border-cyan-300/30 bg-blue-100/60 dark:bg-cyan-300/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.24em] text-blue-700 dark:text-cyan-200">
              AI-Powered Multimodal Sentiment Intelligence
            </p>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Sentiment Analysis Using Text and Visual
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-700 dark:text-slate-300 sm:text-lg">
              A futuristic research-grade interface for analyzing language, visual signals, and combined multimodal sentiment with confidence visualization.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/upload?mode=multimodal"
                  className="glow-button inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#8B5CF6] px-6 text-base font-bold text-white transition hover:brightness-110 focus-ring"
                >
                  Start Analysis
                  <ArrowRightIcon className="w-5 h-5" />
                </Link>
              </motion.div>
              <Link
                href="#demo"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-blue-500/40 dark:border-white/15 bg-blue-100/40 dark:bg-white/10 px-6 text-base font-bold text-blue-700 dark:text-white transition hover:bg-blue-200/50 dark:hover:bg-white/15 focus-ring"
              >
                View Demo
              </Link>
            </div>
          </div>

          <div id="demo" className="rounded-2xl p-5 border border-blue-400/30 dark:border-white/10 bg-white/80 dark:bg-slate-900/50 shadow-lg dark:shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-600 dark:text-cyan-300">Live Results</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">AI Confidence Matrix</h2>
              </div>
              <span className="pulse-dot h-3 w-3 rounded-full bg-[#22C55E]" />
            </div>
            <div className="space-y-4">
              {[
                ['Text sentiment', 'Positive', '82%', '#22C55E'],
                ['Visual emotion', 'Calm', '74%', '#06B6D4'],
                ['Fusion score', 'Aligned', '91%', '#8B5CF6'],
              ].map(([label, value, score, color]) => (
                <div key={label} className="rounded-xl border border-blue-300/30 dark:border-white/10 bg-blue-100/30 dark:bg-white/5 p-4">
                  <div className="mb-3 flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">{label}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{value}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-300/40 dark:bg-white/10">
                    <div className="h-full rounded-full" style={{ width: score, backgroundColor: color }} />
                  </div>
                  <p className="mt-2 text-right text-xs font-bold text-slate-600 dark:text-slate-400">{score}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      <section className="grid gap-5 md:grid-cols-3" aria-label="Analysis sections">
        {sections.map((section, index) => {
          const Icon = section.icon

          return (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 + index * 0.08 }}
              className={`rounded-2xl p-6 text-left transition-all hover:-translate-y-1 border bg-white/50 dark:bg-slate-900/30 dark:border-white/10 border-slate-300/30 ${section.borderColor}`}
            >
              <span className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${section.iconColor}`}>
                <Icon className="w-6 h-6" />
              </span>
              <h2 className="mb-3 text-xl font-bold text-slate-900 dark:text-white">{section.title}</h2>
              <p className="mb-6 flex-1 text-sm leading-6 text-slate-700 dark:text-slate-300">
                {section.description}
              </p>
              <Link href={section.href} className={`inline-flex items-center gap-2 text-sm font-bold focus-ring ${section.linkColor}`}>
                Open section
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </motion.div>
          )
        })}
      </section>
    </div>
  )
}
