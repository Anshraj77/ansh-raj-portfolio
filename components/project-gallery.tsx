'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Github } from 'lucide-react'
import { useState } from 'react'
import { projects } from '@/lib/content'

const filters = ['All', 'AI/LLM', 'Machine Learning', 'Full Stack', 'Process/Documentation']
const galleryProjects = projects.map((project) => ({ ...project, caseUrl: `/projects/${project.slug}` }))

export function ProjectGallery() {
  const [active, setActive] = useState('All')
  const visible = active === 'All' ? galleryProjects : galleryProjects.filter((project) => project.tags.includes(active))
  return (
    <>
      <div className="project-tools">
        <div className="filters" role="group" aria-label="Filter projects by focus area">
          {filters.map((filter) => (
            <button type="button" key={filter} className="filter" aria-pressed={active === filter} onClick={() => setActive(filter)}>
              {filter}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
      <div className="project-grid">
        {visible.map((project) => {
          const featured = active === 'All' && Boolean(project.featured)
          return (
            <article className={featured ? 'project-card project-featured' : 'project-card'} id={project.slug} key={project.slug}>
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
            </article>
          )
        })}
      </div>
    </>
  )
}
