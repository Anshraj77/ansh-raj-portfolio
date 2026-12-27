'use client'

import { useEffect, useRef } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  length: number
  width: number
  life: number
  maxLife: number
  color: string
}

interface Ring {
  x: number
  y: number
  radius: number
  maxRadius: number
  life: number
  maxLife: number
  color: string
}

const TARGET_SELECTOR = '.button, .filter, .skill-key, .dial-key, .icon-button, .card-link, .track-tabs button'

export function SakugaVfx() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || reduceMotion) return

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sparks: Spark[] = []
    const rings: Ring[] = []
    let width = 0
    let height = 0
    let frame: number | undefined

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    function spawnBurst(x: number, y: number, primary: string, secondary: string, count: number) {
      if (media.matches || document.documentElement.hasAttribute('data-reduce-motion')) return

      rings.push({
        x,
        y,
        radius: 4,
        maxRadius: count > 10 ? 44 : 34,
        life: 0,
        maxLife: 22,
        color: primary,
      })

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.38
        const speed = 2.6 + Math.random() * 4.4
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          length: 7 + Math.random() * 11,
          width: 1.4 + Math.random() * 1.4,
          life: 0,
          maxLife: 16 + Math.random() * 12,
          color: i % 3 === 0 ? secondary : primary,
        })
      }

      if (frame === undefined) {
        frame = requestAnimationFrame(tick)
      }
    }

    function tick() {
      ctx!.clearRect(0, 0, width, height)

      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i]
        ring.life += 1
        const progress = ring.life / ring.maxLife
        if (progress >= 1) {
          rings.splice(i, 1)
          continue
        }
        const eased = 1 - Math.pow(1 - progress, 3)
        const currentRadius = ring.radius + (ring.maxRadius - ring.radius) * eased
        ctx!.save()
        ctx!.globalAlpha = (1 - progress) * 0.72
        ctx!.strokeStyle = ring.color
        ctx!.lineWidth = 2.1 * (1 - progress * 0.6)
        ctx!.beginPath()
        ctx!.arc(ring.x, ring.y, currentRadius, 0, Math.PI * 2)
        ctx!.stroke()
        ctx!.restore()
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i]
        spark.life += 1
        const progress = spark.life / spark.maxLife
        if (progress >= 1) {
          sparks.splice(i, 1)
          continue
        }

        spark.x += spark.vx
        spark.y += spark.vy
        spark.vx *= 0.91
        spark.vy *= 0.91

        const angle = Math.atan2(spark.vy, spark.vx)
        const tail = spark.length * (1 - progress * 0.72)
        ctx!.save()
        ctx!.globalAlpha = 1 - progress
        ctx!.strokeStyle = spark.color
        ctx!.lineWidth = spark.width * (1 - progress * 0.5)
        ctx!.lineCap = 'round'
        ctx!.beginPath()
        ctx!.moveTo(spark.x, spark.y)
        ctx!.lineTo(spark.x - Math.cos(angle) * tail, spark.y - Math.sin(angle) * tail)
        ctx!.stroke()
        ctx!.restore()
      }

      if (rings.length > 0 || sparks.length > 0) {
        frame = requestAnimationFrame(tick)
      } else {
        frame = undefined
      }
    }

    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return
      const control = event.target.closest(TARGET_SELECTOR)
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return

      const styles = getComputedStyle(document.documentElement)
      const accent = styles.getPropertyValue('--accent').trim() || '#a3bdfa'
      const accentStrong = styles.getPropertyValue('--accent-strong').trim() || '#d5e2ff'
      const keyCap = getComputedStyle(control).getPropertyValue('--key-cap').trim()

      const rect = control.getBoundingClientRect()
      const isKeyboardClick = event.clientX === 0 && event.clientY === 0
      const x = isKeyboardClick ? rect.left + rect.width / 2 : event.clientX
      const y = isKeyboardClick ? rect.top + rect.height / 2 : event.clientY
      const isPrimary = control.classList.contains('button-primary') || control.classList.contains('skill-key')

      spawnBurst(x, y, keyCap || accent, accentStrong, isPrimary ? 13 : 9)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('click', onClick, true)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('click', onClick, true)
    }
  }, [reduceMotion])

  return <canvas ref={canvasRef} className="sakuga-vfx-canvas" aria-hidden="true" />
}
