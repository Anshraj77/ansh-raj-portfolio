'use client'

import { useEffect, useState } from 'react'
import { Check, LoaderCircle } from 'lucide-react'

export function PageLoading() {
  const [loading, setLoading] = useState<{ elapsed: number; done: boolean } | null>(null)

  useEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (navigation && new URL(navigation.name).pathname !== window.location.pathname) return

    let hide: number | undefined
    let timer: number | undefined

    function finish() {
      window.clearInterval(timer)
      const duration = navigation?.loadEventStart || performance.now()
      setLoading({ elapsed: duration / 1000, done: true })
      hide = window.setTimeout(() => setLoading(null), 1600)
    }

    if (document.readyState === 'complete') {
      if (navigation?.loadEventEnd && performance.now() - navigation.loadEventEnd < 1200) finish()
    } else {
      const update = () => setLoading({ elapsed: performance.now() / 1000, done: false })
      update()
      timer = window.setInterval(update, 100)
      window.addEventListener('load', finish, { once: true })
    }

    return () => {
      window.removeEventListener('load', finish)
      window.clearInterval(timer)
      window.clearTimeout(hide)
    }
  }, [])

  if (!loading) return null

  return (
    <div className="page-load-indicator" role="status">
      {loading.done ? <Check size={14} aria-hidden="true" /> : <LoaderCircle className="page-load-spinner" size={14} aria-hidden="true" />}
      <span>{loading.done ? 'Loaded in' : 'Loading portfolio'}</span>
      <span aria-hidden={!loading.done}>{loading.elapsed.toFixed(1)} s</span>
    </div>
  )
}
