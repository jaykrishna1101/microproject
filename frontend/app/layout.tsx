import type { Metadata } from 'next'
import { Suspense } from 'react'
import './globals.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Navbar } from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'Sentiment Analysis Using Text and Visual',
  description: 'AI analytics dashboard for text, visual, and combined sentiment analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="ai-grid min-h-screen bg-gradient-to-b from-slate-50 to-blue-50 dark:from-[#020617] dark:to-slate-950 text-slate-900 dark:text-slate-100 antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
        <div className="relative z-10 min-h-screen px-4 pb-6 pt-28 sm:px-6 sm:pt-32 lg:pl-[20rem] lg:pr-8 lg:pt-6">
          <main className="mx-auto min-w-0 max-w-6xl">
            {children}
          </main>
        </div>
        <footer className="relative z-10 border-t border-slate-300/50 dark:border-cyan-400/10 px-4 py-6 text-center text-sm text-slate-600 dark:text-slate-400 lg:ml-[20rem]">
          Neural-powered Multimodal Sentiment Fusion &copy; {new Date().getFullYear()}
        </footer>
        </ThemeProvider>
      </body>
    </html>
  )
}
