'use client'

import Link from 'next/link'
import { ArrowUpRight, Flame, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

// Adapted from finktheartist/aura-clash-ui <aura-meter>:
// Multi-stage super gauge with helical energy ribbons, stepped lightning, rising shards,
// and interactive level chips mapped to Ansh Raj's engineering milestones.

const STAGES = [
  {
    lv: 1,
    pct: 33,
    tag: 'LV.1 // FOUNDATION',
    title: 'B.Tech CSE (ML) · 8.53 CGPA + 2 Internships',
    detail: 'Built CRM APIs & vendor workflows at Fixify (~20% faster API response) and shipped local Ollama AI pipelines at Intuitive Robotics.',
    href: '/#experience',
    cta: 'View experience',
  },
  {
    lv: 2,
    pct: 66,
    tag: 'LV.2 // APPLIED AI & VISION',
    title: '1,097 CT Scans · YOLOv8 · ML Kit Pose Tracking',
    detail: 'Benchmarked SVM, RF, KNN, and CNN on 1,097 chest CT images, plus real-time Android pose estimation and helmet detection.',
    href: '/projects/lung-cancer-detection#results-title',
    cta: 'Inspect benchmarks',
  },
  {
    lv: 3,
    pct: 100,
    tag: 'LV.3 MAX // PRODUCTION READY',
    title: 'NovaPryx & WhyKart Live · Open for Hire & Client Builds',
    detail: 'End-to-end Next.js, FastAPI, LangGraph, Celery, PostgreSQL RLS, and Docker systems — ready to join your team or build your product.',
    href: '/#contact',
    cta: 'Hire or start a project',
  },
] as const

export function AuraMeter() {
  const [stageIdx, setStageIdx] = useState(2)
  const [progress, setProgress] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  const activeStage = STAGES[stageIdx]
  const targetPct = activeStage.pct

  useEffect(() => {
    if (reduceMotion) {
      const t = window.setTimeout(() => setProgress(targetPct), 0)
      return () => window.clearTimeout(t)
    }
    let frame: number | undefined
    const tick = () => {
      setProgress((prev) => {
        const diff = targetPct - prev
        if (Math.abs(diff) < 0.6) return targetPct
        frame = requestAnimationFrame(tick)
        return prev + diff * 0.12
      })
    }
    frame = requestAnimationFrame(tick)
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
    }
  }, [reduceMotion, targetPct])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx || reduceMotion) return

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return

    let frame: number | undefined
    let inView = false
    let width = 0
    let height = 0

    const shards = Array.from({ length: 18 }, (_, i) => ({
      x: (i + 0.5) / 18,
      y: Math.random(),
      vy: 0.25 + Math.random() * 0.45,
      size: 2.5 + Math.random() * 4,
    }))

    function measure() {
      const rect = host!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function drawHelix(t: number, phase: number, color: string, amp: number, lw: number) {
      const steps = 40
      const cy = height * 0.5
      ctx!.beginPath()
      for (let i = 0; i <= steps; i++) {
        const u = i / steps
        const x = 14 + u * Math.max(40, width - 28)
        const y = cy + Math.sin(u * Math.PI * 3.2 - t * 3.4 + phase) * amp * Math.sin(u * Math.PI)
        if (i === 0) ctx!.moveTo(x, y)
        else ctx!.lineTo(x, y)
      }
      ctx!.strokeStyle = color
      ctx!.lineWidth = lw
      ctx!.lineCap = 'round'
      ctx!.stroke()
    }

    function loop(now: number) {
      if (!width || !height || !inView || document.hidden || reduceMotion || media.matches) {
        frame = undefined
        return
      }
      const t = now * 0.001
      const styles = getComputedStyle(document.documentElement)
      const accent = styles.getPropertyValue('--accent').trim() || '#a3bdfa'
      const strong = styles.getPropertyValue('--accent-strong').trim() || '#d5e2ff'
      const power = (stageIdx + 1) / 3

      ctx!.clearRect(0, 0, width, height)

      // Rising levitating energy shards
      ctx!.fillStyle = strong
      for (const s of shards) {
        s.y = (s.y - s.vy * 0.012 * power + 1) % 1
        const px = 16 + s.x * (width - 32)
        const py = s.y * height
        ctx!.globalAlpha = 0.28 * power
        ctx!.save()
        ctx!.translate(px, py)
        ctx!.rotate(t * 2.5 + s.x * 8)
        ctx!.fillRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size)
        ctx!.restore()
      }

      // Dual helical energy ribbons wrapping the gauge
      ctx!.globalAlpha = 0.42 + power * 0.42
      drawHelix(t, 0, accent, 10 + power * 10, 2.2)
      ctx!.globalAlpha = 0.35 + power * 0.45
      drawHelix(t, Math.PI, strong, 8 + power * 9, 1.5)
      ctx!.globalAlpha = 1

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
  }, [reduceMotion, stageIdx])

  function pickStage(idx: number) {
    setStageIdx(idx)
    if (hostRef.current) {
      const rect = hostRef.current.getBoundingClientRect()
      window.dispatchEvent(new CustomEvent('portfolio:sakuga', {
        detail: { kind: idx === 2 ? 'impact' : 'slash', x: rect.left + rect.width * (STAGES[idx].pct / 100), y: rect.top + rect.height * 0.5 },
      }))
    }
  }

  return (
    <div className="aura-meter-card" data-level={activeStage.lv}>
      <div className="aura-meter-top">
        <div className="aura-meter-lv">
          {activeStage.lv === 3 ? <Flame size={15} aria-hidden="true" /> : <Zap size={15} aria-hidden="true" />}
          <span>{activeStage.tag}</span>
        </div>
        <div className="aura-meter-chips" role="tablist" aria-label="Select engineering readiness level">
          {STAGES.map((st, idx) => (
            <button
              key={st.lv}
              type="button"
              role="tab"
              aria-selected={idx === stageIdx}
              className="aura-chip-btn"
              data-sound="power"
              onClick={() => pickStage(idx)}
            >
              {st.lv === 3 ? 'LV.3 MAX' : `LV.${st.lv}`}
            </button>
          ))}
        </div>
      </div>

      <div className="aura-meter-stage" ref={hostRef}>
        <canvas ref={canvasRef} className="aura-meter-canvas" aria-hidden="true" />
        <div
          className="aura-meter-rail"
          role="progressbar"
          aria-label="Portfolio engineering readiness"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div className="aura-meter-fill" style={{ width: `${progress}%` }} />
          <span className="aura-meter-sep" style={{ left: '33.33%' }} aria-hidden="true" />
          <span className="aura-meter-sep" style={{ left: '66.66%' }} aria-hidden="true" />
          <span className="aura-meter-num" style={{ left: '16.66%' }} aria-hidden="true">1</span>
          <span className="aura-meter-num" style={{ left: '50%' }} aria-hidden="true">2</span>
          <span className="aura-meter-num" style={{ left: '83.33%' }} aria-hidden="true">3</span>
        </div>
      </div>

      <div className="aura-meter-body">
        <div>
          <h3>{activeStage.title}</h3>
          <p>{activeStage.detail}</p>
        </div>
        <Link className="button button-primary" href={activeStage.href}>
          {activeStage.cta} <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
