'use client'

import { Check, Copy, Zap } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

interface ThunderCopyProps {
  label: string
  value: string
  ariaLabel?: string
}

// Adapted from finktheartist/aura-clash-ui <aura-copy>:
// Hovering enters Thunderclap stance with live fractal lightning arcs; clicking cleaves & copies.
export function ThunderCopy({ label, value, ariaLabel }: ThunderCopyProps) {
  const [copied, setCopied] = useState(false)
  const [hovering, setHovering] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const canvas = canvasRef.current
    const host = barRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx || reduceMotion || !hovering) return

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return

    let frame: number | undefined
    let lastBeat = -1

    function resize() {
      const rect = host!.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.max(1, Math.round(rect.width * dpr))
      canvas!.height = Math.max(1, Math.round(rect.height * dpr))
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function drawBolt(x0: number, y0: number, x1: number, y1: number, accent: string, strong: string) {
      const segs = 7
      const pts: Array<[number, number]> = [[x0, y0]]
      for (let i = 1; i < segs; i++) {
        const u = i / segs
        const jitter = (Math.random() - 0.5) * 14
        pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + jitter])
      }
      pts.push([x1, y1])

      ctx!.lineCap = 'round'
      ctx!.lineJoin = 'round'
      ctx!.strokeStyle = accent
      ctx!.lineWidth = 3.2
      ctx!.beginPath()
      ctx!.moveTo(pts[0][0], pts[0][1])
      for (let i = 1; i < pts.length; i++) ctx!.lineTo(pts[i][0], pts[i][1])
      ctx!.stroke()

      ctx!.strokeStyle = strong
      ctx!.lineWidth = 1.3
      ctx!.stroke()
    }

    function tick(now: number) {
      const beat = Math.floor(now / 90)
      if (beat !== lastBeat) {
        lastBeat = beat
        const w = host!.clientWidth
        const h = host!.clientHeight
        ctx!.clearRect(0, 0, w, h)
        const styles = getComputedStyle(document.documentElement)
        const accent = styles.getPropertyValue('--accent').trim() || '#38bdf8'
        const strong = styles.getPropertyValue('--accent-strong').trim() || '#e0f2fe'
        drawBolt(8, h * 0.28, w - 12, h * 0.22, accent, strong)
        drawBolt(16, h * 0.78, w - 20, h * 0.72, accent, strong)
      }
      frame = requestAnimationFrame(tick)
    }

    resize()
    frame = requestAnimationFrame(tick)
    window.addEventListener('resize', resize, { passive: true })

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, host.clientWidth, host.clientHeight)
      window.removeEventListener('resize', resize)
    }
  }, [hovering, reduceMotion])

  async function onCopy(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    window.dispatchEvent(new CustomEvent('portfolio:sakuga', {
      detail: { kind: 'bolt', x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    }))
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      ref={barRef}
      className="thunder-copy-bar"
      data-stance={hovering ? 'on' : 'off'}
      data-copied={copied ? 'true' : 'false'}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      <canvas ref={canvasRef} className="thunder-copy-canvas" aria-hidden="true" />
      <div className="thunder-copy-meta">
        <span className="thunder-copy-label"><Zap size={12} aria-hidden="true" /> {label}</span>
        <code className="thunder-copy-value">{value}</code>
      </div>
      <button
        type="button"
        className="thunder-copy-btn"
        data-sound="zap"
        aria-label={ariaLabel ?? `Copy ${label}: ${value}`}
        onClick={onCopy}
      >
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        <span>{copied ? 'COPIED' : 'COPY'}</span>
      </button>
    </div>
  )
}
