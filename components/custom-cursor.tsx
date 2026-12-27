'use client'

import { useEffect, useRef } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

const hideForNative = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), iframe, dialog, [role="dialog"]'
const interactive = 'a[href], button, summary, [role="tab"], [role="option"], input[type="range"]'

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const el = cursorRef.current
    if (!el || reduceMotion) return

    const pointer = el
    const root = document.documentElement
    const fineMouse = window.matchMedia('(any-pointer: fine) and (any-hover: hover)')
    const systemMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const forcedColors = window.matchMedia('(forced-colors: active)')
    const queries = [fineMouse, systemMotion, forcedColors]

    let lastX = 0
    let lastY = 0
    let prevX = 0
    let tilt = 0
    let frame = 0

    function hide() {
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
      root.removeAttribute('data-custom-cursor')
      pointer.removeAttribute('data-pressed')
    }

    function applyTransform() {
      frame = 0
      const dx = lastX - prevX
      prevX = lastX
      tilt = Math.max(-14, Math.min(14, tilt * 0.65 + dx * 0.55))
      pointer.style.transform = `translate3d(${lastX}px, ${lastY}px, 0) rotate(${tilt.toFixed(1)}deg)`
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

      lastX = event.clientX
      lastY = event.clientY
      const control = event.target.closest(interactive)
      pointer.dataset.mode = control && !control.matches(':disabled, [aria-disabled="true"]') ? 'action' : 'point'
      root.toggleAttribute('data-custom-cursor', true)

      if (!frame) frame = requestAnimationFrame(applyTransform)
    }

    function press(event: PointerEvent) {
      if (event.pointerType !== 'mouse') {
        hide()
        return
      }
      if (root.hasAttribute('data-custom-cursor')) {
        pointer.setAttribute('data-pressed', '')
      }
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

  return (
    <div className="site-cursor skeleton-cursor" ref={cursorRef} aria-hidden="true">
      <span className="skeleton-pulse-ring" />
      <svg className="skeleton-hand-svg" width="34" height="38" viewBox="0 0 34 38" fill="none">
        {/* Hotspot tip flare at (3, 3) aligned with pointer */}
        <circle className="skel-tip-glow" cx="4" cy="3.5" r="2.2" />

        {/* Extended Index Finger Bones (pointing to top-left hotspot) */}
        <g className="skel-index">
          <path d="M5.2 4.6 L8.6 9.4" className="skel-bone" />
          <path d="M9.3 10.6 L12.3 15.2" className="skel-bone" />
          <path d="M13 16.4 L15.4 20.5" className="skel-bone" />
          <circle cx="8.9" cy="10" r="1.25" className="skel-joint" />
          <circle cx="12.6" cy="15.8" r="1.3" className="skel-joint" />
        </g>

        {/* Curled Middle, Ring & Pinky Phalanges */}
        <g className="skel-fingers">
          <path d="M16.2 13.8 L17.6 19.6 L16.2 22.8" className="skel-bone-muted" />
          <path d="M20.3 15.4 L21.1 20.8 L19.4 23.6" className="skel-bone-muted" />
          <path d="M24 18 L24 22.5 L22 24.8" className="skel-bone-muted" />
          <circle cx="17.6" cy="19.6" r="1.05" className="skel-joint" />
          <circle cx="21" cy="20.8" r="1.05" className="skel-joint" />
          <circle cx="24" cy="22.4" r="1" className="skel-joint" />
        </g>

        {/* Thumb Bone Group */}
        <g className="skel-thumb">
          <path d="M6.8 20.8 L11.4 23.6 L15 26.2" className="skel-bone" />
          <circle cx="11.2" cy="23.5" r="1.25" className="skel-joint" />
        </g>

        {/* Metacarpals + Carpal Wrist */}
        <g className="skel-palm">
          <path d="M15.4 20.8 L17.8 28.4" className="skel-bone" />
          <path d="M17.8 22.6 L19.6 28.8" className="skel-bone" />
          <path d="M20.4 23.4 L21.3 28.8" className="skel-bone" />
          <path d="M22.6 24.6 L22.8 28.6" className="skel-bone" />
          <rect x="16.4" y="29.4" width="7.6" height="4.4" rx="2" className="skel-wrist" />
        </g>
      </svg>
    </div>
  )
}
