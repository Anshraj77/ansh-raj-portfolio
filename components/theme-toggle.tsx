'use client'

import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const [dark, setDark] = useState(false)
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), [])
  function toggle() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }
  return <button className="icon-button" aria-label={dark ? 'Use light mode' : 'Use dark mode'} onClick={toggle}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
}
