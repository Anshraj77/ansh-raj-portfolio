'use client'

import { FileText } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

export function ResumeLoading() {
  return (
    <div className="cv-prelude no-print" role="status">
      <div className="cv-prelude-scene" aria-hidden="true">
        <span className="cv-orbit" />
        <span className="cv-document"><FileText size={37} strokeWidth={1.4} /></span>
      </div>
      <p>Opening CV</p>
      <div className="cv-load-track" aria-hidden="true"><span /></div>
    </div>
  )
}

export function ResumePrelude({ children, pdf }: { children: ReactNode; pdf: string }) {
  const { reduceMotion } = useInteractionPreferences()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const staticView = reduceMotion || document.documentElement.hasAttribute('data-reduce-motion') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // A short entrance keeps the opening scene visible when the résumé is cached.
    const timer = window.setTimeout(() => setReady(true), staticView ? 0 : 740)
    return () => window.clearTimeout(timer)
  }, [reduceMotion])

  return (
    <>
      <noscript>
        <style>{'.cv-prelude,.resume-open-content{display:none!important}'}</style>
        <p className="container py-12"><a className="button button-primary" href={pdf}>Open CV PDF</a></p>
      </noscript>
      {!ready && <ResumeLoading />}
      <div className="resume-open-content" aria-busy={!ready} inert={!ready}>
        {children}
      </div>
    </>
  )
}
