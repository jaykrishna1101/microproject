"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  Bars3Icon,
  BellIcon,
  ChartBarIcon,
  ChevronDownIcon,
  ClockIcon,
  DocumentTextIcon,
  HomeIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  PhotoIcon,
  SparklesIcon,
  Squares2X2Icon,
  XMarkIcon,
} from "@heroicons/react/24/outline"
import { ThemeToggle } from "@/components/ThemeToggle"

const analysisLinks = [
  {
    label: "Text Analysis",
    href: "/upload?mode=text",
    mode: "text",
    icon: DocumentTextIcon,
    color: "text-amber-300",
  },
  {
    label: "Image Analysis",
    href: "/upload?mode=image",
    mode: "image",
    icon: PhotoIcon,
    color: "text-cyan-300",
  },
  {
    label: "Combined Analysis",
    href: "/upload?mode=multimodal",
    mode: "multimodal",
    icon: Squares2X2Icon,
    color: "text-violet-300",
  },
]

const menuLinks = [
  { label: "Home", href: "/", icon: HomeIcon },
  { label: "History", href: "/history", icon: ClockIcon },
  { label: "Dashboard", href: "/results", icon: ChartBarIcon },
  { label: "About Project", href: "/about", icon: InformationCircleIcon },
]

export function Navbar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isScrolled, setIsScrolled] = React.useState(false)
  const [isAnalysisOpen, setIsAnalysisOpen] = React.useState(true)
  const [isMobileOpen, setIsMobileOpen] = React.useState(false)
  const [activeHash, setActiveHash] = React.useState("")
  const [hasMounted, setHasMounted] = React.useState(false)

  React.useEffect(() => {
    setHasMounted(true)
    setActiveHash(window.location.hash.replace("#", ""))
  }, [])

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24)

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  React.useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash.replace("#", ""))

    window.addEventListener("hashchange", syncHash)
    return () => window.removeEventListener("hashchange", syncHash)
  }, [])

  const activeMode = searchParams.get("mode")
  const isAnalysisActive = pathname === "/upload"

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && !activeHash
    if (href.startsWith("/#")) return pathname === "/" && activeHash === href.split("#")[1]
    return pathname === href
  }

  const closeMobile = () => setIsMobileOpen(false)

  return (
    <>
      <aside className="fixed bottom-4 left-4 top-4 z-50 hidden w-72 lg:block">
        <div
          className={`flex h-full flex-col rounded-3xl border border-cyan-300/15 bg-[#020617]/82 shadow-2xl shadow-cyan-950/30 backdrop-blur-2xl transition-all duration-300 ${
            isScrolled ? "p-3" : "p-4"
          }`}
        >
          <Link href="/" className="group flex items-center gap-3 rounded-2xl p-2 focus-ring">
            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] via-[#06B6D4] to-[#8B5CF6] text-white shadow-lg shadow-cyan-500/25">
              <SparklesIcon className="h-6 w-6" />
              <span className="pulse-dot absolute -right-1 -top-1 h-3 w-3 rounded-full bg-[#22C55E]" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-black leading-5 text-white">
                Multimodal Sentiment Analyzer
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">
                AI Sentiment Intelligence
              </p>
            </div>
          </Link>

          <div className="mt-5 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-slate-400">
            <MagnifyingGlassIcon className="h-4 w-4 text-cyan-300" />
            <span className="text-xs font-medium">Search insights...</span>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl border border-[#22C55E]/20 bg-[#22C55E]/10 px-3 py-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#22C55E]">
              <span className="pulse-dot h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
              Live Sentiment
            </div>
            <button
              type="button"
              className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:text-cyan-200 focus-ring"
              aria-label="Notifications"
            >
              <BellIcon className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EF4444]" />
            </button>
          </div>

          <nav className="mt-6 min-h-0 flex-1 overflow-y-auto pr-1">
            <p className="mb-2 px-2 text-[11px] font-black uppercase tracking-[0.22em] text-slate-500">
              Navigation
            </p>
            <div className="space-y-1">
              {menuLinks.slice(0, 1).map((item) => (
                <SidebarLink
                  key={item.href}
                  href={item.href}
                  active={isActive(item.href)}
                  icon={item.icon}
                >
                  {item.label}
                </SidebarLink>
              ))}

              <div className="rounded-2xl border border-white/5 bg-white/[0.025] p-1">
                <button
                  type="button"
                  onClick={() => setIsAnalysisOpen((value) => !value)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-black transition focus-ring ${
                    isAnalysisActive ? "text-cyan-200" : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                      <Squares2X2Icon className="h-5 w-5" />
                    </span>
                    Analysis
                  </span>
                  <ChevronDownIcon className={`h-4 w-4 transition ${isAnalysisOpen ? "rotate-180" : ""}`} />
                </button>

                {isAnalysisOpen && (
                  <div className="mt-1 space-y-1 pl-2">
                    {analysisLinks.map((item) => {
                      const Icon = item.icon
                      const active = isAnalysisActive && activeMode === item.mode

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition focus-ring ${
                            active ? "bg-cyan-400/10 text-white shadow-[inset_3px_0_0_#06B6D4]" : "text-slate-400 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 ${item.color}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          {item.label}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>

              {menuLinks.slice(1).map((item) => (
                <SidebarLink
                  key={item.href}
                  href={item.href}
                  active={isActive(item.href)}
                  icon={item.icon}
                >
                  {item.label}
                </SidebarLink>
              ))}
            </div>
          </nav>

          <div className="mt-4">
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <nav className="fixed inset-x-0 top-3 z-50 px-3 lg:hidden">
        <div className="rounded-2xl border border-cyan-300/15 bg-[#020617]/86 p-3 shadow-2xl shadow-cyan-950/25 backdrop-blur-2xl">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" onClick={closeMobile} className="flex min-w-0 items-center gap-3 rounded-xl focus-ring">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] via-[#06B6D4] to-[#8B5CF6] text-white">
                <SparklesIcon className="h-5 w-5" />
                <span className="pulse-dot absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-black text-white">Multimodal Sentiment Analyzer</p>
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-300">
                  AI Sentiment Intelligence
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setIsMobileOpen((value) => !value)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white focus-ring"
              aria-label="Toggle menu"
            >
              {isMobileOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
            </button>
          </div>

          {isMobileOpen && (
            <div className="mt-3 space-y-3 rounded-2xl border border-cyan-300/10 bg-[#020617]/92 p-3">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-slate-400">
                <MagnifyingGlassIcon className="h-4 w-4 text-cyan-300" />
                <span className="text-xs font-medium">Search insights...</span>
              </div>

              <div className="grid gap-1">
                {menuLinks.map((item) => (
                  <MobileLink
                    key={item.href}
                    href={item.href}
                    active={isActive(item.href)}
                    onClick={closeMobile}
                    icon={item.icon}
                  >
                    {item.label}
                  </MobileLink>
                ))}
              </div>

              <div className="rounded-xl border border-white/10 p-2">
                <p className="mb-2 px-2 text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Analysis</p>
                {analysisLinks.map((item) => {
                  const Icon = item.icon
                  const active = isAnalysisActive && activeMode === item.mode

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobile}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition focus-ring ${
                        active ? "bg-cyan-400/10 text-white" : "text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 ${item.color}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      {item.label}
                    </Link>
                  )
                })}
              </div>

              <div className="flex h-11 items-center justify-center">
                <ThemeToggle />
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  )
}

function SidebarLink({
  href,
  active,
  icon: Icon,
  children,
}: {
  href: string
  active: boolean
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-black transition focus-ring ${
        active ? "bg-cyan-400/10 text-white shadow-[inset_3px_0_0_#06B6D4]" : "text-slate-300 hover:bg-white/5 hover:text-white"
      }`}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${active ? "bg-cyan-300/15 text-cyan-200" : "bg-white/5 text-slate-400 group-hover:text-cyan-200"}`}>
        <Icon className="h-5 w-5" />
      </span>
      {children}
    </Link>
  )
}

function MobileLink({
  href,
  active,
  onClick,
  icon: Icon,
  children,
}: {
  href: string
  active: boolean
  onClick: () => void
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition focus-ring ${
        active ? "bg-cyan-400/10 text-white" : "text-slate-300 hover:bg-white/5"
      }`}
    >
      <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 ${active ? "text-cyan-200" : "text-slate-400"}`}>
        <Icon className="h-5 w-5" />
      </span>
      {children}
    </Link>
  )
}
