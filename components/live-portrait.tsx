'use client'

import Image from 'next/image'
import { useRef, type PointerEvent } from 'react'

export function LivePortrait() {
  const portrait = useRef<HTMLElement>(null)

  function lean(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    const element = portrait.current
    if (!element) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    element.style.setProperty('--portrait-x', `${x * 19}deg`)
    element.style.setProperty('--portrait-y', `${y * -16}deg`)
    element.style.setProperty('--portrait-light', `${50 + x * 70}%`)
  }

  function reset() {
    portrait.current?.removeAttribute('style')
  }

  return (
    <div className="portrait-hover" onPointerMove={lean} onPointerLeave={reset}>
      <div className="portrait-drift">
        <figure className="portrait-frame" ref={portrait}>
          <div className="portrait-image">
            <Image src="/ansh-raj-portrait.jpg" alt="Portrait of Ansh Raj" fill priority sizes="(max-width: 620px) 190px, 265px" className="portrait-photo" />
          </div>
        </figure>
      </div>
    </div>
  )
}
