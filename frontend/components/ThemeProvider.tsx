"use client"

import * as React from "react"

type Theme = "light" | "dark" | "system"
type ResolvedTheme = "light" | "dark"

type ThemeProviderProps = {
  children: React.ReactNode
  attribute?: "class" | `data-${string}`
  defaultTheme?: Theme
  enableSystem?: boolean
}

type ThemeContextValue = {
  theme: Theme
  resolvedTheme: ResolvedTheme
  setTheme: (theme: Theme) => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)
const storageKey = "theme"

const getSystemTheme = (): ResolvedTheme =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"

const getStoredTheme = (defaultTheme: Theme): Theme => {
  if (typeof window === "undefined") return defaultTheme

  const storedTheme = localStorage.getItem(storageKey)
  return storedTheme === "light" || storedTheme === "dark" || storedTheme === "system"
    ? storedTheme
    : defaultTheme
}

const resolveTheme = (theme: Theme, enableSystem: boolean): ResolvedTheme => {
  if (theme === "system" && enableSystem) {
    return getSystemTheme()
  }

  return theme === "dark" ? "dark" : "light"
}

const applyTheme = (resolvedTheme: ResolvedTheme, attribute: NonNullable<ThemeProviderProps["attribute"]>) => {
  const root = document.documentElement

  if (attribute === "class") {
    root.classList.remove("light", "dark")
    root.classList.add(resolvedTheme)
    return
  }

  root.setAttribute(attribute, resolvedTheme)
}

export function ThemeProvider({
  children,
  attribute = "class",
  defaultTheme = "system",
  enableSystem = true,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(() => getStoredTheme(defaultTheme))
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>(() => {
    if (typeof window === "undefined") return "light"

    return resolveTheme(getStoredTheme(defaultTheme), enableSystem)
  })

  React.useEffect(() => {
    applyTheme(resolvedTheme, attribute)
  }, [attribute, resolvedTheme])

  React.useEffect(() => {
    if (!enableSystem || theme !== "system") return

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")

    const handleChange = () => {
      const nextResolvedTheme = getSystemTheme()
      setResolvedTheme(nextResolvedTheme)
      applyTheme(nextResolvedTheme, attribute)
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [attribute, enableSystem, theme])

  const setTheme = React.useCallback((nextTheme: Theme) => {
    const nextResolvedTheme = resolveTheme(nextTheme, enableSystem)

    localStorage.setItem(storageKey, nextTheme)
    setThemeState(nextTheme)
    setResolvedTheme(nextResolvedTheme)
    applyTheme(nextResolvedTheme, attribute)
  }, [attribute, enableSystem])

  const value = React.useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = React.useContext(ThemeContext)

  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider")
  }

  return context
}
