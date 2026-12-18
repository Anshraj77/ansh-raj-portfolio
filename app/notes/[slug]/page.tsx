import type { Metadata } from 'next'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import GithubSlugger from 'github-slugger'
import rehypeHighlight from 'rehype-highlight'
import rehypeSlug from 'rehype-slug'
import 'highlight.js/styles/github-dark.css'
import { compileMDX } from 'next-mdx-remote/rsc'
import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { notes } from '@/lib/content'

type Props = { params: Promise<{ slug: string }> }
type Frontmatter = { title: string; description: string }

async function getNote(slug: string) {
  const entry = notes.find((note) => note.slug === slug)
  if (!entry) return null
  const source = await readFile(path.join(process.cwd(), 'content', 'notes', `${slug}.mdx`), 'utf8')
  const prose = source.replace(/^---[\s\S]*?\r?\n---\r?\n/, '').replace(/^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)\s*$/gm, '')
  const slugger = new GithubSlugger()
  const headings = [...prose.matchAll(/^(#{1,3})\s+(.+)$/gm)].flatMap(([, level, text]) => {
    const id = slugger.slug(text)
    return level === '##' ? [{ text, id }] : []
  })
  const body = await compileMDX<Frontmatter>({ source, options: { parseFrontmatter: true, mdxOptions: { rehypePlugins: [rehypeSlug, rehypeHighlight] } } })
  return { ...body, entry, headings, minutes: Math.max(1, Math.ceil(prose.trim().split(/\s+/).length / 220)) }
}

export function generateStaticParams() { return notes.map(({ slug }) => ({ slug })) }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const note = await getNote(slug)
  return note ? { title: note.frontmatter.title, description: note.frontmatter.description, alternates: { canonical: `/notes/${slug}` } } : {}
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params
  const note = await getNote(slug)
  if (!note) notFound()
  return (
    <>
      <Header />
      <main className="container prose">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
          {note.entry.date === 'Draft' && <span>Draft · </span>}
          <span>{note.minutes} min read</span>
          {note.entry.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
        </div>
        {note.headings.length > 0 && (
          <nav className="mb-6 rounded-lg border border-line p-4" aria-label="Table of contents">
            <b>On this page</b>
            <ul className="mt-2 grid gap-1">{note.headings.map(({ id, text }) => <li key={id}><a className="inline-link" href={`#${id}`}>{text}</a></li>)}</ul>
          </nav>
        )}
        {note.content}
      </main>
    </>
  )
}
