'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { projects } from '@/lib/content'
import { Reveal } from './reveal'

const filters = [
  ['All work', ''],
  ['AI & LLMs', 'AI/LLM'],
  ['Machine learning', 'Machine Learning'],
  ['Full stack', 'Full Stack'],
] as const

export function ProjectGallery() {
  const [active, setActive] = useState<string>('')
  const visible = active ? projects.filter((project) => project.tags.includes(active)) : projects

  return (
    <>
      <div className="project-tools">
        <div className="section-heading">
          <span className="eyebrow">Portfolio</span>
          <h2 id="projects-title" className="display">Selected work<span className="accent">.</span></h2>
        </div>
        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map(([label, tag]) => (
            <button key={label} type="button" className="filter" aria-pressed={active === tag} onClick={() => setActive(tag)}>{label}</button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</p>
      <div className="project-grid">
        {visible.map((project, index) => (
          <Reveal key={project.slug} delay={index * .07}>
            <article className="project-card">
              <Link className="project-link" href={`/projects/${project.slug}`}>
                <div className={`project-cover cover-${project.slug}`}>
                  <Image src={project.cover} alt={project.artworkDescription} fill sizes="(max-width: 620px) 92vw, (max-width: 1320px) 46vw, 620px" />
                  <span>{project.eyebrow}</span>
                </div>
                <div className="project-info">
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="project-meta">
                    <div className="tags">{project.tech.slice(0, 3).map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
                    <span className="card-link">Read case study</span>
                  </div>
                </div>
              </Link>
            </article>
          </Reveal>
        ))}
      </div>
    </>
  )
}
