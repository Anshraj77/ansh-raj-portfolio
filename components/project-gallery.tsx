'use client'

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Github } from 'lucide-react'
import { useState, type PointerEvent } from 'react'
import { projects } from '@/lib/content'
import { useInteractionPreferences } from './interaction-preferences'

const filters = ['All', 'AI/LLM', 'Machine Learning', 'Full Stack', 'Process/Documentation']
const galleryProjects = projects.map((project) => ({ ...project, caseUrl: `/projects/${project.slug}` }))

export function ProjectGallery() {
  const [active, setActive] = useState('All')
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = reduceMotion || Boolean(systemReduce)
  const visible = active === 'All' ? galleryProjects : galleryProjects.filter((project) => project.tags.includes(active))

  function trackFoil(event: PointerEvent<HTMLElement>) {
    if (noMotion || event.pointerType === 'touch') return
    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    card.style.setProperty('--card-mx', `${x.toFixed(1)}%`)
    card.style.setProperty('--card-my', `${y.toFixed(1)}%`)
    card.dataset.foil = 'on'
  }

  function clearFoil(event: PointerEvent<HTMLElement>) {
    delete event.currentTarget.dataset.foil
  }

  return (
    <LayoutGroup id="project-gallery">
      <div className="project-tools">
        <div className="filters" role="group" aria-label="Filter projects by focus area">
          {filters.map((filter) => {
            const isActive = active === filter
            return (
              <button type="button" key={filter} className="filter" aria-pressed={isActive} onClick={() => setActive(filter)}>
                {isActive && (
                  <motion.span
                    className="filter-pill"
                    layoutId={noMotion ? undefined : 'project-filter-pill'}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                  />
                )}
                <span className="filter-label">{filter}</span>
              </button>
            )
          })}
        </div>
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
      <div className="project-grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project) => {
            const featured = active === 'All' && Boolean(project.featured)
            return (
              <motion.article
                layout={!noMotion}
                initial={noMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={noMotion ? undefined : { opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className={featured ? 'project-card project-featured' : 'project-card'}
                id={project.slug}
                key={project.slug}
                onPointerMove={trackFoil}
                onPointerLeave={clearFoil}
              >
                <figure className="project-cover">
                  <Image
                    src={project.cover}
                    alt={project.coverAlt}
                    fill
                    sizes={featured
                      ? '(max-width: 760px) 94vw, (max-width: 1200px) 56vw, 660px'
                      : '(max-width: 620px) 94vw, (max-width: 1200px) 48vw, 570px'}
                  />
                  <figcaption className="project-cover-label">{project.coverLabel}</figcaption>
                </figure>
                <div className="project-card-content">
                  <span className="project-category">{project.featured && 'Featured · '}{project.eyebrow}</span>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <ul className="tags" aria-label="Technologies">
                    {project.tech.slice(0, 3).map((technology) => <li key={technology} className="tag">{technology}</li>)}
                  </ul>
                  {project.caseUrl && (
                    <div className="project-actions">
                      {project.liveUrl && (
                        <a className="button button-primary project-live" href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open the live ${project.title} demo`}>
                          Live demo <ArrowUpRight size={16} aria-hidden="true" />
                        </a>
                      )}
                      <Link className="card-link" href={project.caseUrl} aria-label={`Read the ${project.title} case study`}>
                        Case study <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                      {project.media && <Link className="card-link" href={`${project.caseUrl}#project-media`}>View media</Link>}
                      {project.github && (
                        <a className="card-link" href={project.github} target="_blank" rel="noreferrer" aria-label={`View ${project.title} on GitHub`}>
                          <Github size={16} aria-hidden="true" /> GitHub
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </motion.article>
            )
          })}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}
