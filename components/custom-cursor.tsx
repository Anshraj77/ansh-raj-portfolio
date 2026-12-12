'use client'

import { useEffect, useRef } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

const nativeCursor = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), iframe, dialog, [role="dialog"]'
const interactive = 'a[href], button, summary, [role="tab"], [role="option"]'

export function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const element = cursor.current
    if (!element || reduceMotion) return

    const pointer = element
    const root = document.documentElement
    const mouse = window.matchMedia('(any-pointer: fine) and (any-hover: hover)')
    const systemMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const forcedColors = window.matchMedia('(forced-colors: active)')
    const queries = [mouse, systemMotion, forcedColors]
    let frame: number | undefined

    function hide() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      root.removeAttribute('data-custom-cursor')
      pointer.removeAttribute('data-pressed')
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !mouse.matches || systemMotion.matches ||
          forcedColors.matches || root.hasAttribute('data-reduce-motion') ||
          !(event.target instanceof Element) || event.target.closest(nativeCursor)) {
        hide()
        return
      }

      const control = event.target.closest(interactive)
      const x = event.clientX
      const y = event.clientY
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        frame = undefined
        pointer.style.transform = `translate3d(${x}px, ${y}px, 0)`
        pointer.dataset.mode = control && !control.matches(':disabled, [aria-disabled="true"]') ? 'action' : 'point'
        root.toggleAttribute('data-custom-cursor', true)
      })
    }

    function press(event: PointerEvent) {
      if (event.pointerType !== 'mouse') {
        hide()
        return
      }
      if (root.hasAttribute('data-custom-cursor')) pointer.setAttribute('data-pressed', '')
    }

    function release() {
      pointer.removeAttribute('data-pressed')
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

  return <div className="site-cursor" ref={cursor} aria-hidden="true"><span /><i /></div>
}
