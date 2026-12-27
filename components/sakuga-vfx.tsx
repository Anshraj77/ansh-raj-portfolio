'use client'

import { useEffect, useRef } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

// Adapted from finktheartist/sakuga-vfx & aura-clash-ui:
// Combines Yutapon 3D perspective debris cubes, crescent slashes, Kutsuna fractal lightning,
// two-tone anime smoke clouds, and radial impact shockwaves on a single idle-zero Canvas2D layer.

interface Palette {
  ink: string
  fill: string
  shade: string
  accent: string
  boltMid: string
}

interface FxItem {
  t0: number
  dur: number
  draw: (ctx: CanvasRenderingContext2D, k: number, t: number, p: Palette) => void
}

const TAU = Math.PI * 2
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const out = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3)
const inn = (k: number) => Math.pow(clamp(k, 0, 1), 2)
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

const CUBE_VERTS: Array<[number, number, number]> = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
]
const CUBE_FACES = [
  [0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4],
  [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7],
]

function projectCube(
  cx: number,
  cy: number,
  s: number,
  rx: number,
  ry: number,
  rz: number,
  ctx: CanvasRenderingContext2D,
  p: Palette,
  accent: boolean,
) {
  const cxR = Math.cos(rx), sxR = Math.sin(rx)
  const cyR = Math.cos(ry), syR = Math.sin(ry)
  const czR = Math.cos(rz), szR = Math.sin(rz)

  const pts = CUBE_VERTS.map(([vx, vy, vz]) => {
    const x1 = vx * s, y1 = vy * s, z1 = vz * s
    const y2 = y1 * cxR - z1 * sxR
    const z2 = y1 * sxR + z1 * cxR
    const x3 = x1 * cyR + z2 * syR
    const z3 = -x1 * syR + z2 * cyR
    const x4 = x3 * czR - y2 * szR
    const y4 = x3 * szR + y2 * czR
    const persp = 220 / Math.max(90, 220 - z3)
    return [cx + x4 * persp, cy + y4 * persp, z3] as [number, number, number]
  })

  for (const f of CUBE_FACES) {
    const a = pts[f[0]], b = pts[f[1]], c = pts[f[2]]
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (cross <= 0) continue
    ctx.beginPath()
    ctx.moveTo(a[0], a[1])
    for (let i = 1; i < f.length; i++) ctx.lineTo(pts[f[i]][0], pts[f[i]][1])
    ctx.closePath()
    const light = (a[1] + b[1] + c[1]) / 3 < cy ? 0 : 1
    ctx.fillStyle = accent ? p.accent : light === 0 ? p.fill : p.shade
    ctx.fill()
    ctx.strokeStyle = p.ink
    ctx.lineWidth = 1.4
    ctx.lineJoin = 'round'
    ctx.stroke()
  }
}

function buildBolt(x1: number, y1: number, x2: number, y2: number, jag: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [[x1, y1]]
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len
  const segs = 6
  for (let i = 1; i < segs; i++) {
    const u = i / segs
    const off = (i % 2 ? 1 : -1) * rnd(0.35, 1) * jag * Math.sin(u * Math.PI)
    pts.push([x1 + dx * u + nx * off, y1 + dy * u + ny * off])
  }
  pts.push([x2, y2])
  return pts
}

const TARGET_SELECTOR = '.button, .filter, .skill-key, .dial-key, .icon-button, .card-link, .track-tabs button, .parallax-flip-btn, .thunder-copy-btn'

export function SakugaVfx() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || reduceMotion) return

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const items: FxItem[] = []
    let width = 0
    let height = 0
    let frame: number | undefined

    function readPalette(accentOverride?: string): Palette {
      const styles = getComputedStyle(document.documentElement)
      const isDark = document.documentElement.classList.contains('dark')
      const accent = accentOverride || styles.getPropertyValue('--accent').trim() || '#a3bdfa'
      const strong = styles.getPropertyValue('--accent-strong').trim() || '#d5e2ff'
      return {
        ink: isDark ? '#090d1a' : '#171629',
        fill: isDark ? '#eef4ff' : '#ffffff',
        shade: isDark ? '#7084bd' : '#c6cae8',
        accent,
        boltMid: strong,
      }
    }

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    function ensureRunning() {
      if (frame === undefined) frame = requestAnimationFrame(tick)
    }

    function spawnRing(x: number, y: number, maxR: number, p: Palette) {
      const t0 = performance.now()
      items.push({
        t0,
        dur: 380,
        draw(c, k) {
          const r = 6 + (maxR - 6) * out(k)
          const lw = 3.2 * (1 - inn(k))
          if (lw < 0.25) return
          c.beginPath()
          c.arc(x, y, r, 0, TAU)
          c.strokeStyle = p.ink
          c.lineWidth = lw + 2
          c.stroke()
          c.strokeStyle = p.accent
          c.lineWidth = lw
          c.stroke()
        },
      })
    }

    function spawnYutaponCubes(x: number, y: number, count: number, p: Palette) {
      const now = performance.now()
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * TAU + rnd(-0.35, 0.35)
        const speed = rnd(140, 270)
        const size = rnd(4.5, 8.5)
        const rx0 = rnd(0, TAU), ry0 = rnd(0, TAU), rz0 = rnd(0, TAU)
        const wrx = rnd(-6, 6), wry = rnd(-6, 6), wrz = rnd(-5, 5)
        const isAccent = i % 3 === 0
        items.push({
          t0: now,
          dur: rnd(480, 680),
          draw(c, k, t) {
            const sc = size * (1 - inn(clamp((k - 0.55) / 0.45, 0, 1)))
            if (sc < 1) return
            const px = x + Math.cos(ang) * speed * out(k) * 0.42
            const py = y + Math.sin(ang) * speed * out(k) * 0.42 + 240 * t * t
            projectCube(px, py, sc, rx0 + wrx * t, ry0 + wry * t, rz0 + wrz * t, c, p, isAccent)
          },
        })
      }
    }

    function spawnSlash(x: number, y: number, len: number, p: Palette) {
      const ang = rnd(-0.9, 0.9) - 0.35
      const flip = Math.random() > 0.5 ? 1 : -1
      const R = len * 0.85
      const cx = x - Math.cos(ang - (Math.PI / 2) * flip) * R * 0.84
      const cy = y - Math.sin(ang - (Math.PI / 2) * flip) * R * 0.84
      const a0 = ang - (Math.PI / 2) * flip - 0.65 * flip
      const sweep = 1.3 * flip

      items.push({
        t0: performance.now(),
        dur: 340,
        draw(c, k) {
          const head = out(clamp(k / 0.42, 0, 1))
          const tail = inn(clamp((k - 0.22) / 0.78, 0, 1))
          if (head - tail < 0.02) return
          const N = 22
          const makeCrescent = (thick: number) => {
            const path = new Path2D()
            for (let i = 0; i <= N; i++) {
              const u = tail + (head - tail) * (i / N)
              const a = a0 + sweep * u
              const px = cx + Math.cos(a) * R
              const py = cy + Math.sin(a) * R
              if (i === 0) path.moveTo(px, py)
              else path.lineTo(px, py)
            }
            for (let i = N; i >= 0; i--) {
              const q = i / N
              const u = tail + (head - tail) * q
              const a = a0 + sweep * u
              const rr = R - thick * Math.pow(Math.sin(q * Math.PI), 0.7)
              path.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
            }
            path.closePath()
            return path
          }
          const outer = makeCrescent(12)
          const inner = makeCrescent(5.5)
          c.fillStyle = p.accent
          c.fill(outer)
          c.fillStyle = p.fill
          c.fill(inner)
          c.strokeStyle = p.ink
          c.lineWidth = 1.5
          c.stroke(outer)
        },
      })
    }

    function spawnKutsunaBolts(x: number, y: number, count: number, p: Palette) {
      const now = performance.now()
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * TAU + rnd(-0.4, 0.4)
        const dist = rnd(44, 92)
        const tx = x + Math.cos(ang) * dist
        const ty = y + Math.sin(ang) * dist
        let pts = buildBolt(x, y, tx, ty, 14)
        let lastStep = -1
        items.push({
          t0: now,
          dur: 290,
          draw(c, k, t) {
            const step = Math.floor(t * 14)
            if (step !== lastStep) {
              lastStep = step
              pts = buildBolt(x, y, tx, ty, 14)
            }
            const alpha = 1 - inn(k)
            if (alpha <= 0.02) return
            c.globalAlpha = alpha
            c.lineCap = 'round'
            c.lineJoin = 'round'
            c.strokeStyle = p.accent
            c.lineWidth = 4.6 * alpha
            c.beginPath()
            c.moveTo(pts[0][0], pts[0][1])
            for (let j = 1; j < pts.length; j++) c.lineTo(pts[j][0], pts[j][1])
            c.stroke()
            c.strokeStyle = p.fill
            c.lineWidth = 2.0 * alpha
            c.stroke()
          },
        })
      }
    }

    function spawnSmokePuffs(x: number, y: number, count: number, p: Palette) {
      const now = performance.now()
      for (let i = 0; i < count; i++) {
        const a = (i / count) * TAU + rnd(-0.3, 0.3)
        const d = rnd(18, 42)
        const maxR = rnd(8, 15)
        items.push({
          t0: now,
          dur: 440,
          draw(c, k) {
            const px = x + Math.cos(a) * d * out(k)
            const py = y + Math.sin(a) * d * out(k) - 10 * k
            const r = maxR * Math.sin(Math.min(1, k * 1.1) * Math.PI)
            if (r < 1.2) return
            c.beginPath()
            c.arc(px, py, r, 0, TAU)
            c.fillStyle = p.shade
            c.fill()
            c.strokeStyle = p.ink
            c.lineWidth = 1.6
            c.stroke()
            c.beginPath()
            c.arc(px - r * 0.2, py - r * 0.22, r * 0.65, 0, TAU)
            c.fillStyle = p.fill
            c.fill()
          },
        })
      }
    }

    function trigger(kind: 'impact' | 'slash' | 'bolt' | 'burst' | 'cubes', x: number, y: number, color?: string) {
      if (media.matches || document.documentElement.hasAttribute('data-reduce-motion')) return
      const p = readPalette(color)
      if (kind === 'impact') {
        spawnRing(x, y, 56, p)
        spawnSlash(x, y, 108, p)
        spawnYutaponCubes(x, y, 9, p)
        spawnKutsunaBolts(x, y, 4, p)
      } else if (kind === 'slash') {
        spawnRing(x, y, 42, p)
        spawnSlash(x, y, 92, p)
      } else if (kind === 'bolt') {
        spawnRing(x, y, 38, p)
        spawnKutsunaBolts(x, y, 5, p)
      } else if (kind === 'cubes') {
        spawnRing(x, y, 38, p)
        spawnYutaponCubes(x, y, 6, p)
        spawnSmokePuffs(x, y, 4, p)
      } else {
        spawnRing(x, y, 34, p)
        spawnSmokePuffs(x, y, 3, p)
        spawnYutaponCubes(x, y, 4, p)
      }
      ensureRunning()
    }

    function tick(now: number) {
      ctx!.clearRect(0, 0, width, height)
      const p = readPalette()
      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i]
        const elapsed = (now - item.t0) / 1000
        const k = (now - item.t0) / item.dur
        if (k >= 1) {
          items.splice(i, 1)
          continue
        }
        ctx!.save()
        item.draw(ctx!, clamp(k, 0, 1), elapsed, p)
        ctx!.restore()
      }
      if (items.length > 0) {
        frame = requestAnimationFrame(tick)
      } else {
        frame = undefined
      }
    }

    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return
      const control = event.target.closest(TARGET_SELECTOR)
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return

      const keyCap = getComputedStyle(control).getPropertyValue('--key-cap').trim()
      const rect = control.getBoundingClientRect()
      const isKeyboard = event.clientX === 0 && event.clientY === 0
      const x = isKeyboard ? rect.left + rect.width / 2 : event.clientX
      const y = isKeyboard ? rect.top + rect.height / 2 : event.clientY

      if (control.classList.contains('button-primary')) {
        trigger('impact', x, y)
      } else if (control.classList.contains('thunder-copy-btn') || control.classList.contains('dial-key')) {
        trigger('bolt', x, y)
      } else if (control.classList.contains('parallax-flip-btn') || control.classList.contains('filter')) {
        trigger('slash', x, y)
      } else if (control.classList.contains('skill-key')) {
        trigger('cubes', x, y, keyCap || undefined)
      } else {
        trigger('burst', x, y)
      }
    }

    function onCustomSakuga(event: Event) {
      const detail = (event as CustomEvent<{ kind?: 'impact' | 'slash' | 'bolt' | 'burst' | 'cubes'; x?: number; y?: number; color?: string }>).detail
      trigger(detail.kind ?? 'impact', detail.x ?? width * 0.5, detail.y ?? height * 0.5, detail.color)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('click', onClick, true)
    window.addEventListener('portfolio:sakuga', onCustomSakuga)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('portfolio:sakuga', onCustomSakuga)
    }
  }, [reduceMotion])

  return <canvas ref={canvasRef} className="sakuga-vfx-canvas" aria-hidden="true" />
}
