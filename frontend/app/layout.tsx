import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Link from 'next/link'
import { SparklesIcon, CloudArrowUpIcon, ChartBarIcon, ClockIcon } from '@heroicons/react/24/outline'
import { ThemeProvider } from '@/components/ThemeProvider'
import { ThemeToggle } from '@/components/ThemeToggle'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Multimodal Sentiment AI',
  description: 'AI-powered multimodal sentiment analysis',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-900 min-h-screen flex flex-col`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <nav className="sticky top-0 z-50 glass dark:glass-dark border-b border-gray-200 dark:border-gray-800 backdrop-blur-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <Link href="/" className="flex items-center gap-2">
                <SparklesIcon className="h-8 w-8 text-blue-500" />
                <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
                  SentimentAI
                </span>
              </Link>
              <div className="flex space-x-6">
                <Link href="/upload" className="flex items-center gap-1 hover:text-blue-500 transition">
                  <CloudArrowUpIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">Upload</span>
                </Link>
                <Link href="/results" className="flex items-center gap-1 hover:text-blue-500 transition">
                  <ChartBarIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">Results</span>
                </Link>
                <Link href="/history" className="flex items-center gap-1 hover:text-blue-500 transition">
                  <ClockIcon className="h-5 w-5" />
                  <span className="hidden sm:inline">History</span>
                </Link>
                <div className="border-l border-gray-300 dark:border-gray-700 pl-6 flex items-center">
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </div>
        </nav>
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
        <footer className="text-center p-6 text-sm text-gray-500">
          Neural-powered Multimodal Sentiment Fusion &copy; {new Date().getFullYear()}
        </footer>
        </ThemeProvider>
      </body>
    </html>
  )
}
