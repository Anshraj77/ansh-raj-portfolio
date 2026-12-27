'use client'

import { useEffect, useRef } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

interface DotNode {
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  phase: number
  baseRadius: number
}

interface PulseWave {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  color: string
}

export function DotBloom() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let nodes: DotNode[] = []
    const waves: PulseWave[] = []
    let width = 0
    let height = 0
    let pointerX = -9999
    let pointerY = -9999
    let pointerActive = false
    let inView = false
    let frame: number | undefined
    let dotColor = '#a3bdfa'

    function buildGrid() {
      nodes = []
      if (!width || !height) return
      const spacing = width < 640 ? 38 : 44
      const cols = Math.ceil(width / spacing) + 1
      const rows = Math.ceil(height / spacing) + 1
      const offsetX = (width - (cols - 1) * spacing) / 2
      const offsetY = (height - (rows - 1) * spacing) / 2

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const hx = offsetX + col * spacing
          const hy = offsetY + row * spacing
          nodes.push({
            homeX: hx,
            homeY: hy,
            x: hx,
            y: hy,
            vx: 0,
            vy: 0,
            phase: (row * 0.45 + col * 0.35) % (Math.PI * 2),
            baseRadius: (row + col) % 3 === 0 ? 1.75 : 1.15,
          })
        }
      }
    }

    function updateColors() {
      dotColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#a3bdfa'
      if (reduceMotion || media.matches) paintStatic()
    }

    function measure() {
      const rect = host!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
      buildGrid()
      paintStatic()
    }

    function paintStatic() {
      if (!width || !height) return
      ctx!.clearRect(0, 0, width, height)
      ctx!.fillStyle = dotColor
      for (const node of nodes) {
        ctx!.globalAlpha = 0.14
        ctx!.beginPath()
        ctx!.arc(node.homeX, node.homeY, node.baseRadius, 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.globalAlpha = 1
    }

    function tick(time: number) {
      ctx!.clearRect(0, 0, width, height)
      const influenceRadius = 155

      for (const node of nodes) {
        const dx = node.x - pointerX
        const dy = node.y - pointerY
        const distSq = dx * dx + dy * dy
        let bloom = 0

        if (pointerActive && distSq < influenceRadius * influenceRadius && distSq > 0.01) {
          const dist = Math.sqrt(distSq)
          const force = (1 - dist / influenceRadius) * 2.15
          node.vx += (dx / dist) * force
          node.vy += (dy / dist) * force
          bloom = 1 - dist / influenceRadius
        }

        for (const wave of waves) {
          const wdx = node.x - wave.x
          const wdy = node.y - wave.y
          const wdist = Math.sqrt(wdx * wdx + wdy * wdy)
          const band = Math.abs(wdist - wave.radius)
          if (band < 46 && wdist > 0.01) {
            const waveForce = (1 - band / 46) * wave.alpha * 1.4
            node.vx += (wdx / wdist) * waveForce
            node.vy += (wdy / wdist) * waveForce
            bloom = Math.max(bloom, (1 - band / 46) * wave.alpha)
          }
        }

        // Spring back to anchor
        node.vx += (node.homeX - node.x) * 0.085
        node.vy += (node.homeY - node.y) * 0.085
        node.vx *= 0.82
        node.vy *= 0.82
        node.x += node.vx
        node.y += node.vy

        const breathe = Math.sin(time * 0.0018 + node.phase) * 0.25
        const radius = Math.max(0.7, node.baseRadius + breathe + bloom * 2.2)
        ctx!.fillStyle = dotColor
        ctx!.globalAlpha = 0.14 + bloom * 0.56
        ctx!.beginPath()
        ctx!.arc(node.x, node.y, radius, 0, Math.PI * 2)
        ctx!.fill()
      }

      for (let i = waves.length - 1; i >= 0; i--) {
        const wave = waves[i]
        wave.radius += 9.5
        wave.alpha *= 0.94
        if (wave.radius > wave.maxRadius || wave.alpha < 0.03) {
          waves.splice(i, 1)
          continue
        }
        ctx!.save()
        ctx!.strokeStyle = wave.color
        ctx!.globalAlpha = wave.alpha * 0.38
        ctx!.lineWidth = 1.5
        ctx!.beginPath()
        ctx!.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2)
        ctx!.stroke()
        ctx!.restore()
      }

      ctx!.globalAlpha = 1
      if (!reduceMotion && !media.matches && inView && !document.hidden) {
        frame = requestAnimationFrame(tick)
      } else {
        frame = undefined
      }
    }

    function syncMotion() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      if (reduceMotion || media.matches || !inView || document.hidden) {
        paintStatic()
        return
      }
      frame = requestAnimationFrame(tick)
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType === 'touch' || reduceMotion || media.matches) return
      const rect = host!.getBoundingClientRect()
      pointerX = event.clientX - rect.left
      pointerY = event.clientY - rect.top
      pointerActive = true
    }

    function onLeave() {
      pointerActive = false
    }

    function onSkillPulse(event: Event) {
      if (reduceMotion || media.matches) return
      const custom = event as CustomEvent<{ clientX: number; clientY: number; color?: string }>
      const rect = host!.getBoundingClientRect()
      waves.push({
        x: custom.detail.clientX - rect.left,
        y: custom.detail.clientY - rect.top,
        radius: 12,
        maxRadius: Math.max(width, height) * 0.72,
        alpha: 0.9,
        color: custom.detail.color || dotColor,
      })
    }

    const resizeObserver = new ResizeObserver(measure)
    const themeObserver = new MutationObserver(updateColors)
    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      syncMotion()
    })

    updateColors()
    measure()
    resizeObserver.observe(host)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    viewObserver.observe(host)
    host.addEventListener('pointermove', onMove, { passive: true })
    host.addEventListener('pointerleave', onLeave)
    window.addEventListener('portfolio:skill-pulse', onSkillPulse)
    media.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncMotion)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      themeObserver.disconnect()
      viewObserver.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('portfolio:skill-pulse', onSkillPulse)
      media.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncMotion)
    }
  }, [reduceMotion])

  return <canvas ref={canvasRef} className="dot-bloom-canvas" aria-hidden="true" />
}
