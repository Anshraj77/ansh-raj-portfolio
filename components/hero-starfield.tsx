'use client'

import { useEffect, useRef } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

export function HeroStarfield() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const surface = canvas.current
    const hero = surface?.parentElement
    const ctx = surface?.getContext('2d')
    if (!surface || !hero || !ctx) return

    const stars = Array.from({ length: 178 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: .45 + Math.random() * 1.35,
      depth: .25 + Math.random() * .75,
      phase: Math.random() * Math.PI * 2,
    }))
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let frame: number | undefined
    let inView = true
    let color = ''
    let x = 0
    let y = 0
    let targetX = 0
    let targetY = 0

    function paint(time = 0) {
      if (!width || !height) return
      const context = ctx!
      context.clearRect(0, 0, width, height)
      context.fillStyle = color
      for (const star of stars) {
        const left = ((star.x * width + (time * .012 + x) * star.depth) % width + width) % width
        const top = ((star.y * height + (time * -.004 + y) * star.depth) % height + height) % height
        context.globalAlpha = .22 + star.depth * .48 + Math.sin(time * .0015 + star.phase) * .18
        context.beginPath()
        context.arc(left, top, star.size, 0, 2 * Math.PI)
        context.fill()
      }
      context.globalAlpha = 1
    }

    function tick(time: number) {
      x += (targetX - x) * .065
      y += (targetY - y) * .065
      paint(time)
      frame = requestAnimationFrame(tick)
    }

    function syncMotion() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      const paused = reduceMotion || media.matches
      if (paused) x = y = targetX = targetY = 0
      if (paused || !inView || document.hidden) {
        paint()
        return
      }
      frame = requestAnimationFrame(tick)
    }

    function measure() {
      const bounds = surface!.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
      surface!.width = Math.round(width * ratio)
      surface!.height = Math.round(height * ratio)
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
      paint()
    }

    function updateColor() {
      color = getComputedStyle(surface!).color
      paint()
    }

    function move(event: PointerEvent) {
      if (reduceMotion || media.matches) return
      const bounds = hero!.getBoundingClientRect()
      targetX = ((event.clientX - bounds.left) / bounds.width - .5) * 142
      targetY = ((event.clientY - bounds.top) / bounds.height - .5) * 92
    }

    function reset() {
      targetX = targetY = 0
    }

    const resize = new ResizeObserver(measure)
    const theme = new MutationObserver(updateColor)
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      syncMotion()
    })

    updateColor()
    measure()
    syncMotion()
    resize.observe(surface)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    visibility.observe(hero)
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerleave', reset)
    media.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncMotion)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      resize.disconnect()
      theme.disconnect()
      visibility.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
      media.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncMotion)
    }
  }, [reduceMotion])

  return <canvas ref={canvas} className="hero-stars" aria-hidden="true" />
}
