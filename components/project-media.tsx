'use client'

import { useState } from 'react'

export function ProjectVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const [loaded, setLoaded] = useState(false)
  if (!loaded) return <button type="button" className="button" onClick={() => setLoaded(true)}>Load video</button>
  return <video className="w-full rounded-xl" controls playsInline preload="none" poster={poster} src={src} aria-label={label} />
}
