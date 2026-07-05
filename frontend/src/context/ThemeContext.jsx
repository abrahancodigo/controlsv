import { createContext, useContext, useEffect, useState } from 'react'

const ThemeCtx = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('controlsv_theme') || 'light'
    } catch {
      return 'light'
    }
  })

  const isDark = theme === 'dark'

  useEffect(() => {
    const root = window.document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem('controlsv_theme', theme)
    } catch {}
  }, [theme, isDark])

  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  const setLight = () => setTheme('light')
  const setDark = () => setTheme('dark')

  return <ThemeCtx.Provider value={{ theme, isDark, toggle, setLight, setDark }}>{children}</ThemeCtx.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeCtx)
  if (!ctx) throw new Error('useTheme debe usarse dentro de ThemeProvider')
  return ctx
}
