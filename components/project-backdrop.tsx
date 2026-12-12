'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

export function ProjectBackdrop() {
  const backdrop = useRef<HTMLDivElement>(null)
  const { reduceMotion } = useInteractionPreferences()

  useEffect(() => {
    const element = backdrop.current
    const parent = element?.parentElement
    if (!element || !parent || reduceMotion) return
    const layer = element
    const stage = parent
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame: number | undefined

    function reset() {
      layer.style.removeProperty('--planet-x')
      layer.style.removeProperty('--planet-y')
    }

    function move(event: PointerEvent) {
      if (motionPreference.matches || event.pointerType === 'touch') return
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        frame = undefined
        const bounds = stage.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width - .5
        const y = (event.clientY - bounds.top) / bounds.height - .5
        layer.style.setProperty('--planet-x', `${x * 85}px`)
        layer.style.setProperty('--planet-y', `${y * 43}px`)
      })
    }

    function leave() {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      reset()
    }

    stage.addEventListener('pointermove', move, { passive: true })
    stage.addEventListener('pointerleave', leave)
    motionPreference.addEventListener('change', leave)

    return () => {
      leave()
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerleave', leave)
      motionPreference.removeEventListener('change', leave)
    }
  }, [reduceMotion])

  return (
    <div className="project-backdrop" ref={backdrop} aria-hidden="true">
      <div className="project-planet">
        <Image src="/projects-planet.webp" alt="" fill draggable={false} sizes="(max-width: 620px) 290px, 510px" />
      </div>
    </div>
  )
}
