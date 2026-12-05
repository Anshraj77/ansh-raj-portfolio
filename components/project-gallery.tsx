'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { projects } from '@/lib/content'
import { Reveal } from './reveal'

const filters = ['All', 'AI/LLM', 'Machine Learning', 'Full Stack', 'Process/Documentation']

export function ProjectGallery() {
  const [active, setActive] = useState('All')
  const visible = active === 'All' ? projects : projects.filter((project) => project.tags.includes(active))
  return (
    <>
      <div className="project-tools">
        <p className="m-0 text-sm text-muted">Filter by focus area</p>
        <div className="filters" role="group" aria-label="Project filters">{filters.map((filter) => <button type="button" key={filter} className={`filter ${active === filter ? 'active' : ''}`} aria-pressed={active === filter} onClick={() => setActive(filter)}>{filter}</button>)}</div>
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
      <div className="project-grid">
        {visible.map((project, index) => {
          const featured = project.slug === 'whykart' && active === 'All'
          return <Reveal key={project.slug} delay={index * .08} className={featured ? 'project-feature' : undefined}>
            <article className={`project-card${featured ? ' project-card-featured' : ''}`}>
              <div className="project-card-content">
                <div className="project-card-meta"><span className="eyebrow">{project.eyebrow}</span>{project.status && <span className="project-status">{project.status}</span>}</div>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <div className="tags">{project.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
                <Link className="card-link" href={`/projects/${project.slug}`} aria-label={`Read the ${project.title} case study`}>Read case study <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
              {featured && <div className="project-flow"><h4>How the feed works</h4><ol>{project.flow.map((step) => <li key={step}>{step}</li>)}</ol></div>}
            </article>
          </Reveal>
        })}
      </div>
    </>
  )
}
