"use client"

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeftIcon, UserGroupIcon, EnvelopeIcon } from '@heroicons/react/24/outline'

export default function About() {
  const teamMembers = [
    {
      name: "Soham Prasad Narvelkar",
      role: "Team Member",
      email: "sohamnarvelkar.24@stvincentngp.edu.in",
      color: "bg-blue-400/15 text-blue-300",
    },
    {
      name: "Devashish Rupesh Duhijod",
      role: "Team Member",
      email: "devashishduhijod.24@stvincentngp.edu.in",
      color: "bg-cyan-400/15 text-cyan-300",
    },
    {
      name: "Jaykrishna Gajanan Khond",
      role: "Team Member",
      email: "jaykrishnakhond.24@stvincentngp.edu.in",
      color: "bg-violet-400/15 text-violet-300",
    },
    {
      name: "Harshad Chimnaji Wadaskar",
      role: "Team Member",
      email: "harshadwadaskar.24@stvincentngp.edu.in",
      color: "bg-amber-400/15 text-amber-300",
    },
  ]

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex items-center gap-4"
      >
        <Link
          href="/"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/40 dark:border-white/10 bg-blue-100/40 dark:bg-white/5 text-blue-600 dark:text-slate-300 transition hover:text-blue-700 dark:hover:text-white focus-ring"
          aria-label="Back to home"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white md:text-4xl">About Project</h1>
          <p className="mt-2 text-slate-700 dark:text-slate-400">Meet the team behind Sentiment Analysis</p>
        </div>
      </motion.div>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="rounded-2xl p-6 text-left border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 md:p-8"
      >
        <div className="grid gap-6 md:grid-cols-[auto_1fr]">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400/30 dark:from-blue-400/30 to-cyan-400/30 dark:to-cyan-400/30 text-blue-600 dark:text-cyan-300">
            <UserGroupIcon className="h-6 w-6" />
          </span>
          <div>
            <h2 className="mb-4 text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">Project Overview</h2>
            <p className="mb-4 text-slate-700 dark:text-slate-300">
              SentimentAI is a premium multimodal analytics product for sentiment analysis using text and visual inputs.
              It supports text analysis, image analysis, and combined analysis with confidence scoring, visual explanation,
              and dashboard-style result interpretation.
            </p>
            <div className="space-y-3 text-slate-700 dark:text-slate-400">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Key Features:</p>
                <ul className="mt-2 space-y-2 pl-4 text-sm">
                  <li>• <span className="text-slate-800 dark:text-slate-300">Text Analysis</span> - Classify sentiment from typed or pasted text using advanced NLP models</li>
                  <li>• <span className="text-slate-800 dark:text-slate-300">Image Analysis</span> - Upload visuals and inspect predicted image sentiment with Grad-CAM visualization support</li>
                  <li>• <span className="text-slate-800 dark:text-slate-300">Multimodal Fusion</span> - Combine language and visual signals for comprehensive sentiment analysis</li>
                  <li>• <span className="text-slate-800 dark:text-slate-300">Confidence Scoring</span> - Get detailed confidence metrics and AI interpretation of results</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="rounded-2xl p-6 text-left border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 md:p-8"
      >
        <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">Team Members</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {teamMembers.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 + index * 0.1 }}
              className="flex flex-col gap-3 rounded-xl border border-blue-300/30 dark:border-white/10 bg-blue-100/30 dark:bg-white/5 p-4 transition hover:-translate-y-1"
            >
              <div className="flex items-center gap-3">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${member.color}`}>
                  <span className="text-sm font-bold text-white">{member.name.charAt(0)}</span>
                </span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{member.name}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{member.role}</p>
                </div>
              </div>
              <a
                href={`mailto:${member.email}`}
                className="flex items-center gap-2 text-sm text-blue-600 dark:text-cyan-300 hover:text-blue-700 dark:hover:text-cyan-200 transition"
              >
                <EnvelopeIcon className="h-4 w-4" />
                {member.email}
              </a>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="rounded-2xl p-6 text-left border border-blue-300/30 dark:border-white/10 bg-white/60 dark:bg-slate-900/30 md:p-8"
      >
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.22em] text-blue-600 dark:text-violet-300">Guidance</p>
            <h2 className="mb-4 text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">Project Guide</h2>
            <div className="space-y-3">
              <div>
                <p className="text-lg font-semibold text-blue-600 dark:text-cyan-300">Prof. Rihal Kalbende</p>
              </div>
              <a
                href="mailto:rihalkalbende@stvincentngp.edu.in"
                className="flex items-center gap-2 text-sm text-blue-600 dark:text-cyan-300 hover:text-blue-700 dark:hover:text-cyan-200 transition"
              >
                <EnvelopeIcon className="h-4 w-4" />
                rihalkalbende@stvincentngp.edu.in
              </a>
            </div>
          </div>
          <Link
            href="/"
            className="glow-button inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#8B5CF6] px-6 text-sm font-black text-white transition hover:brightness-110 focus-ring"
          >
            Back to Home
          </Link>
        </div>
      </motion.section>
    </div>
  )
}
