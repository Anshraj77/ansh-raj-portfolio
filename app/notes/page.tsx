import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Header } from '@/components/header'
import { notes } from '@/lib/content'

export const metadata: Metadata = { title: 'Notes', description: 'Short notes from Ansh Raj on AI integration and workflow translation.', alternates: { canonical: '/notes', types: { 'application/rss+xml': '/rss.xml' } } }

export default function NotesPage() { return <><Header /><main className="container pt-36 pb-24"><div className="section-heading"><span className="eyebrow">Notes</span><h1 className="display text-[clamp(3rem,7vw,6rem)] leading-[.9]">Small notes from the work.</h1><p>Practical reflections based on work I have actually done.</p><a className="inline-link" href="/rss.xml">Subscribe via RSS</a></div><div className="notes-grid">{notes.map((note) => <Link className="note-card" key={note.slug} href={`/notes/${note.slug}`}><small>{note.date}</small><h2>{note.title}</h2><p>{note.summary}</p><span className="card-link">Read note <ArrowUpRight size={16} /></span></Link>)}</div></main></> }

