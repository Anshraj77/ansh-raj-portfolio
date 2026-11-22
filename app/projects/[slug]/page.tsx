import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react'
import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { PortfolioChat } from '@/components/portfolio-chat'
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
  return <div className="site-shell"><Header /><main>
    <section className="case-hero"><div className="container"><Link className="card-link" href="/#projects"><ArrowLeft size={16} /> All projects</Link><span className="eyebrow mt-8">Case study</span><h1 className="display">{project.title}</h1><p>{project.summary}</p><div className="tags mt-6">{project.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div></div></section>
    <article className="container case-layout"><div className="case-content"><h2>Problem</h2><p>{project.problem}</p><h2>My role</h2><p>{project.role}</p><h2>Approach</h2><ol>{project.approach.map((step) => <li key={step}>{step}</li>)}</ol><h2>Process & documentation</h2><p>I use process flows to make inputs, ownership, validation and handoffs easier to review before and during implementation.</p><WorkflowMap steps={project.flow} /><div className="placeholder">[PLACEHOLDER: Add workflow screenshot, diagram or demo link]</div><h2>Tech stack</h2><div className="tags">{project.tech.map((item) => <span className="tag" key={item}>{item}</span>)}</div><h2>Outcome</h2><p>{project.outcome}</p><h2>What I learned</h2><p>{project.learned}</p><div className="placeholder">[PLACEHOLDER: Add product screenshots]</div></div><aside className="case-side"><h2>Project details</h2><p><b>Focus</b><br />{project.tags.join(' · ')}</p><p><b>Stack</b><br />{project.tech.join(' · ')}</p><a className="button w-full" href={project.github} target="_blank" rel="noreferrer"><Github size={15} /> GitHub <ArrowUpRight size={15} /></a><p className="mt-4">[PLACEHOLDER: Replace the profile link with this project’s repository URL.]</p></aside></article>
  </main><footer className="footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} {site.name}</span><Link href="/">Home</Link></div></footer><PortfolioChat /></div>
}
