import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, Github, Play } from 'lucide-react'
import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { LungStudyResults } from '@/components/lung-study-results'
import { WorkflowMap } from '@/components/workflow-map'
import { projects, site } from '@/lib/content'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() { return projects.map(({ slug }) => ({ slug })) }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug)
  return project ? { title: project.title, description: project.summary, alternates: { canonical: `/projects/${project.slug}` } } : {}
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug)
  if (!project) notFound()
  return <div className="site-shell">
    <Header />
    <main>
      <section className="case-hero" aria-labelledby="case-title">
        <div className="container">
          <Link className="card-link" href="/#projects"><ArrowLeft size={16} aria-hidden="true" /> All projects</Link>
          <div className="case-hero-grid">
            <div>
              <span className="eyebrow">{project.eyebrow}</span>
              <h1 id="case-title" className="display">{project.title}</h1>
              <p>{project.summary}</p>
              {project.liveUrl && (
                <a className="button button-primary mt-5" href={project.liveUrl} target="_blank" rel="noreferrer">
                  Open live demo <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              )}
            </div>
            {project.cover && (
              <figure>
                <div className="case-cover">
                  <Image src={project.cover} alt={project.coverAlt ?? ''} fill priority sizes="(max-width: 760px) 94vw, (max-width: 1240px) 47vw, 550px" />
                </div>
                {project.coverLabel && <figcaption className="case-caption">{project.coverLabel}</figcaption>}
              </figure>
            )}
          </div>
        </div>
      </section>
      <article className="container case-layout">
        <div className="case-content">
          <h2>Problem</h2><p>{project.problem}</p>
          <h2>My role</h2><p>{project.role}</p>
          <h2>Approach</h2><ol>{project.approach.map((step) => <li key={step}>{step}</li>)}</ol>
          <h2>Workflow</h2><WorkflowMap steps={project.flow} />
          <h2 id="outcome" className="scroll-mt-24">Outcome</h2><p>{project.outcome}</p>
          {slug === 'lung-cancer-detection' && <LungStudyResults />}
          {slug === 'whykart' && (
            <section className="case-results" aria-labelledby="feed-demo-title">
              <h2 id="feed-demo-title">Watch the feed update</h2>
              <p>In a fresh demo session, the first recommendation was Studio Headphones Mini. After browsing four electronics products, the iPhone 17 moved to the first spot.</p>
              <a className="button mt-4" href="/whykart-feed-demo.gif" target="_blank" rel="noreferrer">
                <Play size={16} aria-hidden="true" /> View the live-session capture (GIF) <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </section>
          )}
          <h2>What I learned</h2><p>{project.learned}</p>
        </div>
        <aside className="case-side">
          <h2>Project details</h2>
          <p><b>Focus</b><br />{project.tags.join(' · ')}</p>
          <p><b>Stack</b></p>
          <div className="tags">{project.tech.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
          {project.github && <a className="button mt-5 w-full" href={project.github} target="_blank" rel="noreferrer"><Github size={15} /> View source <ArrowUpRight size={15} /></a>}
        </aside>
      </article>
    </main>
    <footer className="footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} {site.name}</span><Link href="/">Home</Link></div></footer>
  </div>
}
