"use client"

import * as React from "react"
import { useTheme } from "@/components/ThemeProvider"
import { SunIcon, MoonIcon } from "@heroicons/react/24/outline"
import { motion } from "framer-motion"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="w-8 h-8" />
  }

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="h-10 w-10 rounded-xl border border-slate-200 bg-white/70 p-2 transition-colors hover:bg-cyan-50 focus-ring dark:border-cyan-400/10 dark:bg-white/5 dark:hover:bg-cyan-400/10"
      aria-label="Toggle Theme"
    >
      {resolvedTheme === "dark" ? (
        <SunIcon className="w-5 h-5 text-yellow-300" />
      ) : (
        <MoonIcon className="w-5 h-5 text-[#0F172A]" />
      )}
    </motion.button>
  )
}
