'use client'

import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CommandMenu } from './command-menu'
import { InteractionControls } from './interaction-preferences'
import { ThemeToggle } from './theme-toggle'

const links = [
  ['About', '/#about'], ['Experience', '/#experience'], ['Projects', '/#projects'], ['Lab', '/#lab'], ['Notes', '/notes'], ['Contact', '/#contact'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 8); onScroll(); window.addEventListener('scroll', onScroll); return () => window.removeEventListener('scroll', onScroll) }, [])
  return (
    <header className={`nav-wrap ${scrolled || open ? 'scrolled' : ''}`}>
      <nav className="container nav" aria-label="Primary navigation">
        <Link className="brand" href="/" onClick={() => setOpen(false)}><span className="brand-mark">A</span><span>Ansh Raj</span></Link>
        <div className="desktop-links">{links.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</div>
        <div className="nav-actions">
          <CommandMenu />
          <ThemeToggle />
          <InteractionControls />
          <Link className="button button-primary" href="/resume">Resume</Link>
          <button className="icon-button mobile-menu" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </nav>
      {open && <div className="container" style={{ paddingBottom: '1rem' }}><div className="grid gap-1 border-t border-line pt-3">{[...links, ['Resume', '/resume']].map(([label, href]) => <Link key={label} className="py-2 text-sm text-muted" href={href} onClick={() => setOpen(false)}>{label}</Link>)}</div></div>}
    </header>
  )
}
