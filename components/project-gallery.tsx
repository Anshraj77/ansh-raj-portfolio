'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { projects } from '@/lib/content'
import { Reveal } from './reveal'

const filters = ['All', 'AI/LLM', 'Machine Learning', 'Full Stack', 'Process/Documentation']

export function ProjectGallery() {
  const [active, setActive] = useState('All')
  const visible = useMemo(() => active === 'All' ? projects : projects.filter((project) => project.tags.includes(active)), [active])
  return (
    <>
      <div className="project-tools">
        <p className="m-0 text-sm text-muted">Filter by focus area</p>
        <div className="filters" aria-label="Project filters">{filters.map((filter) => <button key={filter} className={`filter ${active === filter ? 'active' : ''}`} aria-pressed={active === filter} onClick={() => setActive(filter)}>{filter}</button>)}</div>
      </div>
      <div className="project-grid">
        {visible.map((project, index) => (
          <Reveal key={project.slug} delay={index * .08}>
            <article className="project-card">
              <div className="eyebrow">{project.eyebrow}</div>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <div className="tags">{project.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
              <Link className="card-link" href={`/projects/${project.slug}`}>Read case study <ArrowUpRight size={16} /></Link>
            </article>
          </Reveal>
        ))}
      </div>
    </>
  )
}
