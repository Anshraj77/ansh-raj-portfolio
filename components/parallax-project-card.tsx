'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Github, Layers, RotateCw } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import type { Project } from '@/lib/content'

type GalleryProject = Project & { caseUrl: string }

interface ParallaxProjectCardProps {
  project: GalleryProject
  index: number
  featured: boolean
  noMotion: boolean
}

export function ParallaxProjectCard({ project, index, featured, noMotion }: ParallaxProjectCardProps) {
  const [flipped, setFlipped] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<number | undefined>(undefined)

  const serial = String(index + 1).padStart(2, '0')
  const metrics = project.metrics ?? []

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (noMotion || event.pointerType === 'touch') return
    const slot = cardRef.current
    if (!slot) return

    const clientX = event.clientX
    const clientY = event.clientY
    if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = undefined
      const rect = slot.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const px = Math.max(-0.5, Math.min(0.5, (clientX - rect.left) / rect.width - 0.5))
      const py = Math.max(-0.5, Math.min(0.5, (clientY - rect.top) / rect.height - 0.5))
      const maxTilt = featured ? 7.5 : 10.5
      slot.style.setProperty('--px', px.toFixed(4))
      slot.style.setProperty('--py', py.toFixed(4))
      slot.style.setProperty('--rx', `${(-py * maxTilt * 2).toFixed(2)}deg`)
      slot.style.setProperty('--ry', `${(px * maxTilt * 2).toFixed(2)}deg`)
      slot.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`)
      slot.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`)
      slot.dataset.tilting = 'on'
    })
  }

  function onPointerLeave() {
    if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current)
    frameRef.current = undefined
    const slot = cardRef.current
    if (!slot) return
    delete slot.dataset.tilting
    slot.style.removeProperty('--px')
    slot.style.removeProperty('--py')
    slot.style.removeProperty('--rx')
    slot.style.removeProperty('--ry')
    slot.style.removeProperty('--mx')
    slot.style.removeProperty('--my')
  }

  return (
    <motion.div
      ref={cardRef}
      layout={!noMotion}
      initial={noMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={noMotion ? undefined : { opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className={featured ? 'parallax-card-slot parallax-card-featured' : 'parallax-card-slot'}
      id={project.slug}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div className="parallax-card-tilt" data-flipped={flipped ? 'true' : 'false'}>
        <div className="parallax-card-flipper">
          {/* FRONT FACE */}
          <article className={featured ? 'project-card project-featured parallax-card-face parallax-card-front' : 'project-card parallax-card-face parallax-card-front'} aria-hidden={flipped}>
            <div className="parallax-foil" aria-hidden="true" />
            <div className="parallax-glare" aria-hidden="true" />
            <figure className="project-cover parallax-cover-stage">
              <div className="parallax-cover-bg">
                <Image
                  src={project.cover}
                  alt={project.coverAlt}
                  fill
                  sizes={featured
                    ? '(max-width: 760px) 94vw, (max-width: 1200px) 56vw, 660px'
                    : '(max-width: 620px) 94vw, (max-width: 1200px) 48vw, 570px'}
                />
              </div>
              <div className="parallax-cover-hud">
                <span className="parallax-serial">#{serial} {featured ? '· FEATURED' : ''}</span>
                <button
                  type="button"
                  className="parallax-flip-btn"
                  data-sound="flip"
                  tabIndex={flipped ? -1 : 0}
                  aria-label={`Flip ${project.title} card to view architecture and metrics`}
                  onClick={() => setFlipped(true)}
                >
                  <RotateCw size={13} aria-hidden="true" />
                  <span>Flip</span>
                </button>
              </div>
              <figcaption className="project-cover-label parallax-depth-badge">{project.coverLabel}</figcaption>
            </figure>

            <div className="project-card-content parallax-content-layer">
              <span className="project-category">{project.featured && 'Featured · '}{project.eyebrow}</span>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <ul className="tags" aria-label="Technologies">
                {project.tech.slice(0, 4).map((technology) => <li key={technology} className="tag">{technology}</li>)}
              </ul>
              <div className="project-actions">
                {project.liveUrl && (
                  <a className="button button-primary project-live" href={project.liveUrl} target="_blank" rel="noreferrer" tabIndex={flipped ? -1 : 0} aria-label={`Open the live ${project.title} demo`}>
                    Live demo <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
                <Link className="card-link" href={project.caseUrl} tabIndex={flipped ? -1 : 0} aria-label={`Read the ${project.title} case study`}>
                  Case study <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
                {project.media && <Link className="card-link" href={`${project.caseUrl}#project-media`} tabIndex={flipped ? -1 : 0}>View media</Link>}
                {project.github && (
                  <a className="card-link" href={project.github} target="_blank" rel="noreferrer" tabIndex={flipped ? -1 : 0} aria-label={`View ${project.title} on GitHub`}>
                    <Github size={16} aria-hidden="true" /> GitHub
                  </a>
                )}
              </div>
            </div>
          </article>

          {/* BACK FACE */}
          <div className="project-card parallax-card-face parallax-card-back" aria-hidden={!flipped}>
            <div className="parallax-foil" aria-hidden="true" />
            <div className="parallax-back-inner">
              <div className="parallax-back-head">
                <div>
                  <span className="parallax-serial">#{serial} · ARCHITECTURE &amp; SPECS</span>
                  <h3>{project.title}</h3>
                </div>
                <button
                  type="button"
                  className="parallax-flip-btn"
                  data-sound="flip"
                  tabIndex={flipped ? 0 : -1}
                  aria-label={`Flip ${project.title} card back to overview`}
                  onClick={() => setFlipped(false)}
                >
                  <RotateCw size={13} aria-hidden="true" />
                  <span>Front</span>
                </button>
              </div>

              <div className="parallax-back-section">
                <span className="parallax-back-label"><Layers size={13} aria-hidden="true" /> Pipeline Flow</span>
                <ol className="parallax-flow-chips">
                  {project.flow.map((step, stepIndex) => (
                    <li key={step}>
                      <span className="parallax-flow-step">{stepIndex + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {metrics.length > 0 && (
                <div className="parallax-back-section">
                  <span className="parallax-back-label">Verified Highlights</span>
                  <dl className="parallax-metrics">
                    {metrics.slice(0, 3).map(({ label, value }) => (
                      <div key={label} className="parallax-metric-item">
                        <dt>{label}</dt>
                        <dd>{value.startsWith('{{TODO') ? 'Pending evaluation' : value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="parallax-back-section">
                <span className="parallax-back-label">Key Takeaway</span>
                <p className="parallax-back-copy">{project.learned.startsWith('{{TODO') ? project.problem : project.learned}</p>
              </div>

              <div className="project-actions mt-auto">
                <Link className="button button-primary project-live" href={project.caseUrl} tabIndex={flipped ? 0 : -1}>
                  Full case study <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                {project.github && (
                  <a className="card-link" href={project.github} target="_blank" rel="noreferrer" tabIndex={flipped ? 0 : -1}>
                    <Github size={16} aria-hidden="true" /> Source
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
