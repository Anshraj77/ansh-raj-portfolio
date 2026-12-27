'use client'

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { projects } from '@/lib/content'
import { useInteractionPreferences } from './interaction-preferences'
import { ParallaxProjectCard } from './parallax-project-card'

const filters = ['All', 'AI/LLM', 'Machine Learning', 'Full Stack', 'Process/Documentation']
const galleryProjects = projects.map((project) => ({ ...project, caseUrl: `/projects/${project.slug}` }))

export function ProjectGallery() {
  const [active, setActive] = useState('All')
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = reduceMotion || Boolean(systemReduce)
  const visible = active === 'All' ? galleryProjects : galleryProjects.filter((project) => project.tags.includes(active))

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
          {visible.map((project, index) => (
            <ParallaxProjectCard
              key={project.slug}
              project={project}
              index={index}
              featured={active === 'All' && Boolean(project.featured)}
              noMotion={noMotion}
            />
          ))}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  )
}
