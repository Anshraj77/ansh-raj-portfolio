import type { Metadata } from 'next'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { compileMDX } from 'next-mdx-remote/rsc'
import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { notes } from '@/lib/content'

type Props = { params: Promise<{ slug: string }> }
type Frontmatter = { title: string; description: string }

function validSlug(slug: string) { return notes.some((note) => note.slug === slug) }
async function getNote(slug: string) {
  if (!validSlug(slug)) return null
  const source = await readFile(path.join(process.cwd(), 'content', 'notes', `${slug}.mdx`), 'utf8')
  return compileMDX<Frontmatter>({ source, options: { parseFrontmatter: true } })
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
  return <><Header /><main className="container prose">{note.content}</main></>
}
