import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, Film } from 'lucide-react'
import { Header } from '@/components/header'
import { LungStudyResults } from '@/components/lung-study-results'
import { ProjectAnimatedVideo } from '@/components/project-animated-video'
import { ProjectArchitecture } from '@/components/project-architecture'
import { ProjectVideo } from '@/components/project-media'
import { site, type Project } from '@/lib/content'

export function ProjectCaseStudy({ project }: { project: Project }) {
  const metrics = project.metrics ?? [{ label: 'Evaluation', value: `{{TODO: ${project.title} measured outcome and evaluation conditions}}` }]
  const links = [
    { label: 'Live demo', url: project.liveUrl },
    { label: 'GitHub', url: project.github },
    { label: 'Animated video reel', url: `#project-media`, internal: true },
  ]

  return (
    <div className="site-shell">
      <Header />
      <main>
        <section className="case-hero" aria-labelledby="case-title">
          <div className="container">
            <Link className="card-link" href="/#projects"><ArrowLeft size={16} aria-hidden="true" /> All projects</Link>
            <div className="case-hero-grid">
              <div>
                <span className="eyebrow">{project.featured && 'Featured · '}{project.eyebrow}</span>
                <h1 id="case-title" className="display">{project.title}</h1>
                <p>{project.summary}</p>
                {project.liveUrl && <a className="button button-primary mt-5" href={project.liveUrl} target="_blank" rel="noreferrer">Open live demo <ArrowUpRight size={17} aria-hidden="true" /></a>}
              </div>
              <figure>
                <div className="case-cover">
                  <ProjectAnimatedVideo project={project} variant="hero" />
                </div>
                <figcaption className="case-caption">{project.coverLabel} · Interactive live motion reel</figcaption>
              </figure>
            </div>
          </div>
        </section>
        <article className="container case-layout">
          <div className="case-content">
            <h2>Problem</h2><p>{project.problem}</p>
            <h2>My role</h2><p>{project.role}</p>
            <h2>Approach</h2><ol>{project.approach.map((step) => <li key={step}>{step}</li>)}</ol>
            <h2>Architecture</h2><ProjectArchitecture steps={project.flow} />
            <h2 id="outcome" className="scroll-mt-24">Results</h2><p>{project.outcome}</p>
            {project.slug === 'lung-cancer-detection' ? <LungStudyResults /> : (
              <div className="results-table-wrap">
                <table className="results-table">
                  <caption className="sr-only">Evaluation for {project.title}</caption>
                  <thead><tr><th scope="col">Measure</th><th scope="col">Result</th><th scope="col">Context</th></tr></thead>
                  <tbody>{metrics.map(({ label, value, context }) => <tr key={label}><th scope="row">{label}</th><td>{value}</td><td>{context ?? ''}</td></tr>)}</tbody>
                </table>
              </div>
            )}
            <h2 id="project-media" className="scroll-mt-24">Animated workflow video</h2>
            <ProjectAnimatedVideo project={project} variant="player" />
            {project.media && (
              <div className="mt-4">
                {project.media.description && <p>{project.media.description}</p>}
                {project.media.type === 'video' ? (
                  <ProjectVideo src={project.media.src} label={project.media.label} poster={project.cover} />
                ) : (
                  <a className="button mt-3" href={project.media.src} target="_blank" rel="noreferrer">{project.media.label} <ArrowUpRight size={16} aria-hidden="true" /></a>
                )}
              </div>
            )}
            <h2>Challenges and what I learned</h2><p>{project.learned}</p>
            <h2>What I’d do next</h2><p>{project.nextStep ?? `{{TODO: ${project.title} next engineering milestone}}`}</p>
          </div>
          <aside className="case-side">
            <h2>Tech stack</h2>
            <p><b>Focus</b><br />{project.tags.join(' · ')}</p>
            <div className="tags">{project.tech.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
            <h2 className="mt-5">Links</h2>
            <ul className="space-y-2">
              {links.map(({ label, url, internal }) => (
                <li key={label}>
                  {url ? (
                    internal ? (
                      <a className="card-link" href={url}><Film size={14} aria-hidden="true" /> {label}</a>
                    ) : (
                      <a className="card-link" href={url} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={14} aria-hidden="true" /></a>
                    )
                  ) : (
                    <span className="text-sm text-muted">{`{{TODO: ${project.title} ${label.toLowerCase()} link}}`}</span>
                  )}
                </li>
              ))}
            </ul>
          </aside>
        </article>
      </main>
      <footer className="footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} {site.name}</span><Link href="/">Home</Link></div></footer>
    </div>
  )
}
