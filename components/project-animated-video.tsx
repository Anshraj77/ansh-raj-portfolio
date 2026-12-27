'use client'

import { useReducedMotion } from 'framer-motion'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Project } from '@/lib/content'
import { getReelPalette, renderProjectReelFrame } from '@/lib/project-reel-scenes'
import { useInteractionPreferences } from './interaction-preferences'

export type ReelVariant = 'thumb' | 'card' | 'hero' | 'player'

interface ProjectAnimatedVideoProps {
  project: Project
  variant: ReelVariant
  noMotion?: boolean
  className?: string
}

const LOOP_SECONDS = 10

function formatTimecode(progress: number) {
  const sec = Math.min(LOOP_SECONDS, Math.floor(progress * LOOP_SECONDS))
  return `00:${String(sec).padStart(2, '0')} / 00:${LOOP_SECONDS}`
}

export function ProjectAnimatedVideo({ project, variant, noMotion: propNoMotion, className }: ProjectAnimatedVideoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0.18)
  const lastUiSyncRef = useRef(0)

  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = Boolean(propNoMotion || reduceMotion || systemReduce)

  const [playing, setPlaying] = useState(!noMotion)
  const [speed, setSpeed] = useState<1 | 1.5 | 0.75>(1)
  const [uiProgress, setUiProgress] = useState(0.18)
  const [isVisible, setIsVisible] = useState(true)

  const isThumb = variant === 'thumb'
  const palette = getReelPalette(project.slug)
  const flowSteps = project.flow.length > 0 ? project.flow : ['Intake', 'Process', 'Validate', 'Deliver']
  const activeStage = Math.min(flowSteps.length - 1, Math.floor(uiProgress * flowSteps.length))

  useEffect(() => {
    setPlaying(!noMotion)
  }, [noMotion])

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 320
    let height = 200
    let rafId = 0
    let lastTs = 0

    function syncSize() {
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    syncSize()
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null
    resizeObserver?.observe(canvas)

    const showOverlayPill = variant === 'hero' || variant === 'player'

    function drawCurrent(p: number) {
      if (!ctx) return
      renderProjectReelFrame(ctx, width, height, project.slug, p, {
        isThumb,
        showOverlayPill,
      })
    }

    if (noMotion || !playing || !isVisible) {
      drawCurrent(progressRef.current)
      return () => resizeObserver?.disconnect()
    }

    function tick(ts: number) {
      if (!lastTs) lastTs = ts
      const dt = Math.min(0.1, (ts - lastTs) / 1000)
      lastTs = ts

      const next = (progressRef.current + (dt * speed) / LOOP_SECONDS) % 1
      progressRef.current = next
      drawCurrent(next)

      if (variant !== 'thumb' && ts - lastUiSyncRef.current > 80) {
        lastUiSyncRef.current = ts
        setUiProgress(next)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
    }
  }, [project.slug, variant, isThumb, noMotion, playing, speed, isVisible])

  function seekTo(nextProgress: number) {
    const clamped = Math.max(0, Math.min(0.999, nextProgress))
    progressRef.current = clamped
    setUiProgress(clamped)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      const rect = canvas.getBoundingClientRect()
      if (rect.width && rect.height) {
        renderProjectReelFrame(ctx, rect.width, rect.height, project.slug, clamped, {
          isThumb,
          showOverlayPill: variant === 'hero' || variant === 'player',
        })
      }
    }
  }

  function cycleSpeed() {
    setSpeed((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 0.75 : 1))
  }

  if (variant === 'thumb') {
    return (
      <div
        ref={containerRef}
        className={className ? `reel-thumb-wrap ${className}` : 'reel-thumb-wrap'}
        aria-hidden="true"
        style={{ borderColor: `${palette.accent}66` }}
      >
        <canvas ref={canvasRef} className="reel-canvas" />
      </div>
    )
  }

  if (variant === 'card' || variant === 'hero') {
    return (
      <div
        ref={containerRef}
        className={className ? `reel-stage reel-stage-${variant} ${className}` : `reel-stage reel-stage-${variant}`}
      >
        <canvas
          ref={canvasRef}
          className="reel-canvas"
          role="img"
          aria-label={`${project.title} animated workflow video preview`}
        />
        {variant === 'hero' && (
          <div className="reel-hero-controls">
            <button
              type="button"
              className="reel-mini-btn"
              aria-label={playing ? `Pause ${project.title} preview video` : `Play ${project.title} preview video`}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{playing ? 'LIVE REEL' : 'PAUSED'}</span>
            </button>
          </div>
        )}
        <div className="reel-progress-hairline" aria-hidden="true">
          <span style={{ transform: `scaleX(${uiProgress})`, background: palette.accent }} />
        </div>
      </div>
    )
  }

  // variant === 'player' (full interactive Studio Motion Player on /projects/[slug]#project-media)
  return (
    <div ref={containerRef} className={className ? `reel-player ${className}` : 'reel-player'}>
      <div className="reel-player-viewport" onClick={() => setPlaying((p) => !p)}>
        <canvas
          ref={canvasRef}
          className="reel-canvas"
          role="img"
          aria-label={`${project.title} interactive animated video reel`}
        />
        {!playing && (
          <div className="reel-paused-overlay" aria-hidden="true">
            <span className="reel-paused-badge"><Play size={20} /> Paused — click to play</span>
          </div>
        )}
      </div>

      <div className="reel-player-bar">
        <div className="reel-player-actions">
          <button
            type="button"
            className="reel-ctrl-btn"
            aria-label={playing ? 'Pause video reel' : 'Play video reel'}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="reel-ctrl-btn"
            aria-label="Restart video reel"
            onClick={() => {
              seekTo(0)
              setPlaying(true)
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            className="reel-ctrl-btn"
            aria-label={`Change playback speed (currently ${speed}x)`}
            onClick={cycleSpeed}
          >
            <span>{speed}x</span>
          </button>

          <span className="reel-timecode" aria-live="off">{formatTimecode(uiProgress)}</span>
        </div>

        <input
          type="range"
          min={0}
          max={999}
          value={Math.round(uiProgress * 999)}
          aria-label={`Scrub ${project.title} video timeline`}
          className="reel-scrubber"
          onChange={(e) => seekTo(Number(e.target.value) / 999)}
        />

        <div className="reel-chapters" role="group" aria-label="Video chapters matching architecture stages">
          {flowSteps.map((step, idx) => (
            <button
              key={step}
              type="button"
              className="reel-chapter-pill"
              aria-pressed={idx === activeStage}
              onClick={() => {
                seekTo(idx / flowSteps.length + 0.02)
                setPlaying(true)
              }}
            >
              <span>0{idx + 1}</span>
              <b>{step}</b>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
