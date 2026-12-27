'use client'

import { useEffect, useRef } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

const hideForNative = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), iframe, dialog, [role="dialog"]'
const interactive = 'a[href], button, summary, [role="tab"], [role="option"], input[type="range"]'

export function CustomCursor() {
  const haloRef = useRef<HTMLDivElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const halo = haloRef.current
    if (!halo || reduceMotion) return

    const el = halo
    const root = document.documentElement
    const fineMouse = window.matchMedia('(any-pointer: fine) and (any-hover: hover)')
    const systemMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const forcedColors = window.matchMedia('(forced-colors: active)')
    const queries = [fineMouse, systemMotion, forcedColors]

    let targetX = -100
    let targetY = -100
    let currentX = -100
    let currentY = -100
    let visible = false
    let rafId = 0

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    function hide() {
      visible = false
      stopLoop()
      root.removeAttribute('data-custom-cursor')
      el.removeAttribute('data-pressed')
    }

    function tick() {
      if (!visible) {
        rafId = 0
        return
      }
      currentX += (targetX - currentX) * 0.24
      currentY += (targetY - currentY) * 0.24
      el.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`

      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        rafId = requestAnimationFrame(tick)
      } else {
        rafId = 0
      }
    }

    function move(event: PointerEvent) {
      if (
        event.pointerType !== 'mouse' ||
        !fineMouse.matches ||
        systemMotion.matches ||
        forcedColors.matches ||
        root.hasAttribute('data-reduce-motion') ||
        !(event.target instanceof Element) ||
        event.target.closest(hideForNative)
      ) {
        hide()
        return
      }

      targetX = event.clientX
      targetY = event.clientY
      if (!visible) {
        currentX = targetX
        currentY = targetY
        el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`
        visible = true
      }

      const control = event.target.closest(interactive)
      el.dataset.mode = control && !control.matches(':disabled, [aria-disabled="true"]') ? 'action' : 'point'
      root.toggleAttribute('data-custom-cursor', true)

      if (!rafId) rafId = requestAnimationFrame(tick)
    }

    function press(event: PointerEvent) {
      if (event.pointerType !== 'mouse') {
        hide()
        return
      }
      if (visible) el.setAttribute('data-pressed', '')
    }

    function release() {
      el.removeAttribute('data-pressed')
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) hide()
    }

    function key(event: KeyboardEvent) {
      if (event.key === 'Tab' || event.key === 'Escape') hide()
    }

    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerout', leave)
    document.addEventListener('pointerdown', press, { passive: true })
    document.addEventListener('pointerup', release, { passive: true })
    document.addEventListener('pointercancel', hide)
    document.addEventListener('keydown', key)
    window.addEventListener('blur', hide)
    for (const query of queries) query.addEventListener('change', hide)

    return () => {
      hide()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('pointerdown', press)
      document.removeEventListener('pointerup', release)
      document.removeEventListener('pointercancel', hide)
      document.removeEventListener('keydown', key)
      window.removeEventListener('blur', hide)
      for (const query of queries) query.removeEventListener('change', hide)
    }
  }, [reduceMotion])

  return <div className="site-cursor" ref={haloRef} aria-hidden="true"><span /></div>
}
