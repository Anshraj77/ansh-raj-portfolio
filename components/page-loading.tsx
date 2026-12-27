'use client'

import Script from 'next/script'
import { createElement, useCallback, useEffect, useRef, useState } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

interface CockpitLoadingElement extends HTMLElement {
  set?: (progress: number) => void
  reset?: () => void
  run?: () => void
  line?: string
  value?: number
}

let hasBootedThisLoad = false

export function PageLoading() {
  const { reduceMotion } = useInteractionPreferences()
  const [phase, setPhase] = useState<'boot' | 'leaving' | 'hidden'>(() => (hasBootedThisLoad ? 'hidden' : 'boot'))
  const [line, setLine] = useState('Initializing portfolio systems...')
  const [scriptReady, setScriptReady] = useState(false)
  const cockpitRef = useRef<CockpitLoadingElement | null>(null)
  const dismissedRef = useRef(false)

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return
    dismissedRef.current = true
    hasBootedThisLoad = true
    setPhase('leaving')
    window.setTimeout(() => setPhase('hidden'), 380)
  }, [])

  useEffect(() => {
    if (phase !== 'boot') return

    const reduced =
      reduceMotion ||
      document.documentElement.hasAttribute('data-reduce-motion') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      hasBootedThisLoad = true
      const hideImmediate = window.setTimeout(() => setPhase('hidden'), 0)
      return () => window.clearTimeout(hideImmediate)
    }

    customElements.whenDefined('cockpit-loading').then(() => setScriptReady(true)).catch(() => {})

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKeyDown)

    const failsafe = window.setTimeout(dismiss, 6800)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(failsafe)
    }
  }, [dismiss, phase, reduceMotion])

  useEffect(() => {
    const el = cockpitRef.current
    if (!el || !scriptReady || phase !== 'boot') return

    let finishTimer: number | undefined
    let pageLoaded = document.readyState === 'complete'
    const onWindowLoad = () => { pageLoaded = true }
    if (!pageLoaded) window.addEventListener('load', onWindowLoad, { once: true })

    const onLine = (event: Event) => {
      const detail = (event as CustomEvent<{ text?: string }>).detail
      if (detail?.text) setLine(detail.text)
    }

    const onDone = () => {
      window.clearTimeout(finishTimer)
      // Hold long enough for the two impact frames + visor cut-in to finish cleanly.
      finishTimer = window.setTimeout(dismiss, 1850)
    }

    el.addEventListener('cockpit:line', onLine)
    el.addEventListener('cockpit:done', onDone)

    const startedAt = performance.now()
    const durationMs = 2400
    let doneSent = false

    const drive = window.setInterval(() => {
      if (doneSent) return
      const elapsed = performance.now() - startedAt
      const raw = Math.min(1, elapsed / durationMs)
      // Slight stall around 94% until window load completes (or max 3.4s elapsed)
      const capped = !pageLoaded && elapsed < 3400 ? Math.min(0.94, raw) : raw
      el.set?.(capped)
      if (capped >= 1) {
        doneSent = true
        window.clearInterval(drive)
      }
    }, 40)

    return () => {
      window.removeEventListener('load', onWindowLoad)
      el.removeEventListener('cockpit:line', onLine)
      el.removeEventListener('cockpit:done', onDone)
      window.clearInterval(drive)
      window.clearTimeout(finishTimer)
    }
  }, [dismiss, phase, scriptReady])

  if (phase === 'hidden') return null

  return (
    <>
      <Script src="/cockpit-ui/loading.js" strategy="afterInteractive" onReady={() => setScriptReady(true)} />
      <noscript>
        <style>{'.cockpit-boot{display:none!important}'}</style>
      </noscript>
      <div
        className="cockpit-boot"
        data-leaving={phase === 'leaving' ? 'true' : 'false'}
        role="dialog"
        aria-modal="true"
        aria-label="Loading portfolio"
      >
        <div className="cockpit-boot-inner">
          <div className="cockpit-boot-head">
            <span className="cockpit-boot-badge">SYS // BOOT</span>
            <button type="button" className="cockpit-boot-skip" onClick={dismiss}>
              Skip [Esc]
            </button>
          </div>
          <div className="cockpit-boot-unit">
            {createElement('cockpit-loading', { ref: cockpitRef, value: '0' })}
          </div>
          <p className="cockpit-boot-line" role="status" aria-live="polite">{line}</p>
        </div>
      </div>
    </>
  )
}
