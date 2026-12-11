'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Github } from 'lucide-react'
import { useState } from 'react'
import { projects, site } from '@/lib/content'
import { Reveal } from './reveal'

const filters = ['All', 'AI/LLM', 'Machine Learning', 'Full Stack', 'Process/Documentation']

export function ProjectGallery() {
  const [active, setActive] = useState('All')
  const visible = active === 'All' ? projects : projects.filter((project) => project.tags.includes(active))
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
        {visible.map((project, index) => (
          <Reveal key={project.slug} delay={index * .07}>
            <article className="project-card">
              <div className="project-cover">
                <Image src={project.cover} alt={project.coverAlt} fill sizes="(max-width: 620px) 92vw, (max-width: 900px) 46vw, (max-width: 1240px) 31vw, 375px" />
                <h3>{project.title}</h3>
              </div>
              <div className="project-card-content">
                <span className="project-category">{project.eyebrow}</span>
                <p>{project.summary}</p>
                <ul className="tags" aria-label="Technologies">
                  {project.tech.slice(0, 3).map((technology) => <li key={technology} className="tag">{technology}</li>)}
                </ul>
                <div className="project-actions">
                  {project.liveUrl && (
                    <a className="button button-primary project-live" href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open the live ${project.title} demo`}>
                      Live demo <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                  <Link className="card-link" href={`/projects/${project.slug}`} aria-label={`Read the ${project.title} case study`}>
                    Case study
                  </Link>
                  {project.github && project.github !== site.github && (
                    <a className="card-link" href={project.github} target="_blank" rel="noreferrer" aria-label={`View ${project.title} on GitHub`}>
                      <Github size={16} aria-hidden="true" /> GitHub
                    </a>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </>
  )
}
