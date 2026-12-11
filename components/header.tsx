'use client'

import Link from 'next/link'
import { Menu, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CommandMenu } from './command-menu'
import { InteractionControls } from './interaction-preferences'
import { ChatButton } from './portfolio-chat'
import { ThemeToggle } from './theme-toggle'

const links = [
  ['About', '/#about'], ['Skills', '/#skills'], ['Projects', '/#projects'], ['Experience', '/#experience'], ['Lab', '/#lab'], ['Notes', '/notes'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`nav-wrap ${scrolled || open ? 'scrolled' : ''}`}>
      <nav className="container nav" aria-label="Primary navigation">
        <Link className="brand" href="/" onClick={() => setOpen(false)}><span className="brand-mark" aria-hidden="true">AR</span><span>Ansh Raj</span></Link>
        <div className="desktop-links">{links.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</div>
        <div className="nav-actions">
          <CommandMenu />
          <ThemeToggle />
          <InteractionControls />
          <Link className="button" href="/#contact">Contact <span aria-hidden="true">↗</span></Link>
          <button className="icon-button mobile-menu" type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </nav>
      <div id="mobile-navigation" className="mobile-navigation" hidden={!open}>
        {[...links, ['Contact', '/#contact'], ['Résumé', '/resume']].map(([label, href]) => (
          <Link key={label} href={href} onClick={() => setOpen(false)}>{label}</Link>
        ))}
        <ChatButton className="mobile-chat-toggle"><Sparkles size={16} aria-hidden="true" /> Ask Ansh’s AI</ChatButton>
      </div>
    </header>
  )
}
