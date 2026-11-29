'use client'

import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { CommandMenu } from './command-menu'
import { ThemeToggle } from './theme-toggle'

const links = [
  ['Work', '/#projects'], ['Experience', '/#experience'], ['About', '/#about'], ['Notes', '/notes'], ['Contact', '/#contact'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="nav-wrap">
      <nav className="container nav" aria-label="Primary navigation">
        <Link className="brand" href="/" onClick={() => setOpen(false)}><span className="brand-mark" aria-hidden="true">A</span><span>Ansh Raj</span></Link>
        <div className="desktop-links">{links.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</div>
        <div className="nav-actions">
          <CommandMenu />
          <ThemeToggle />
          <Link className="button nav-resume" href="/resume">Résumé</Link>
          <button className="icon-button mobile-menu" aria-controls="mobile-navigation" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </nav>
      <div id="mobile-navigation" className="container mobile-links" hidden={!open}>
        {[...links, ['Résumé', '/resume']].map(([label, href]) => <Link key={label} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
      </div>
    </header>
  )
}
