'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

const ROLES = [
  'AI / ML ENGINEER',
  'LANGGRAPH & FASTAPI ARCHITECT',
  'FULL-STACK PRODUCT BUILDER',
  'LOCAL LLM & VISION ENGINEER',
]

export function RoleTicker() {
  const [idx, setIdx] = useState(0)
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = reduceMotion || Boolean(systemReduce)

  useEffect(() => {
    if (noMotion) return
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % ROLES.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [noMotion])

  return (
    <div className="hero-role-ticker" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={ROLES[idx]}
          initial={noMotion ? false : { opacity: 0, y: 10, skewX: -8 }}
          animate={{ opacity: 1, y: 0, skewX: 0 }}
          exit={noMotion ? undefined : { opacity: 0, y: -10, skewX: 8 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {ROLES[idx]}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

// Manga radial concentration lines behind the hero centerpiece (from sakuga-vfx focusLines)
export function HeroFocusLines() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx || reduceMotion) return

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return

    let width = 0
    let height = 0
    let frame: number | undefined
    let inView = true
    let lastStep = -1

    const spokes = Array.from({ length: 42 }, (_, i) => ({
      a: (i / 42) * Math.PI * 2,
      jitter: Math.random(),
      w: 0.008 + Math.random() * 0.015,
    }))

    function measure() {
      const rect = host!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function loop(now: number) {
      if (!width || !height || !inView || document.hidden || reduceMotion || media.matches) {
        frame = undefined
        return
      }
      const step = Math.floor(now / 110) // stepped ~9fps sakuga cadence
      if (step !== lastStep) {
        lastStep = step
        ctx!.clearRect(0, 0, width, height)
        const cx = width * 0.5
        const cy = height * 0.5
        const innerR = Math.min(width, height) * 0.34
        const outerR = Math.max(width, height) * 0.72
        const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#a3bdfa'

        ctx!.fillStyle = accent
        for (let i = 0; i < spokes.length; i++) {
          const s = spokes[i]
          const r0 = innerR * (0.9 + ((Math.sin(step * 1.7 + i) + 1) * 0.14))
          const a = s.a + Math.sin(step * 0.9 + i * 2) * 0.018
          ctx!.globalAlpha = i % 4 === 0 ? 0.22 : 0.09
          ctx!.beginPath()
          ctx!.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0)
          ctx!.lineTo(cx + Math.cos(a - s.w) * outerR, cy + Math.sin(a - s.w) * outerR)
          ctx!.lineTo(cx + Math.cos(a + s.w) * outerR, cy + Math.sin(a + s.w) * outerR)
          ctx!.closePath()
          ctx!.fill()
        }
        ctx!.globalAlpha = 1
      }
      frame = requestAnimationFrame(loop)
    }

    function sync() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      if (inView && !document.hidden && !reduceMotion && !media.matches) {
        frame = requestAnimationFrame(loop)
      }
    }

    const resizeObserver = new ResizeObserver(measure)
    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    measure()
    resizeObserver.observe(host)
    viewObserver.observe(host)
    document.addEventListener('visibilitychange', sync)
    media.addEventListener('change', sync)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      viewObserver.disconnect()
      document.removeEventListener('visibilitychange', sync)
      media.removeEventListener('change', sync)
    }
  }, [reduceMotion])

  return <canvas ref={canvasRef} className="hero-focus-canvas" aria-hidden="true" />
}
