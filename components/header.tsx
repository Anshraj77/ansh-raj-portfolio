'use client'

import Link from 'next/link'
import { Menu, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CommandMenu } from './command-menu'
import { InteractionControls } from './interaction-preferences'
import { ChatButton } from './portfolio-chat'
import { ThemeToggle } from './theme-toggle'

const links = [
  ['About', '/#about'], ['Skills', '/#skills'], ['Projects', '/#projects'], ['Experience', '/#experience'], ['Capabilities', '/#capabilities'], ['Notes', '/notes'],
]
const sectionIds = new Set([...links.filter(([, href]) => href.startsWith('/#')).map(([, href]) => href.slice(2)), 'contact'])

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [section, setSection] = useState('')
  const progress = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')].filter(({ id }) => sectionIds.has(id))
    let frame: number | undefined

    function update() {
      frame = undefined
      const y = window.scrollY
      const remaining = document.documentElement.scrollHeight - window.innerHeight
      const fraction = remaining > 0 ? Math.max(0, Math.min(1, y / remaining)) : 0
      progress.current?.style.setProperty('transform', `scaleX(${fraction})`)
      setScrolled(y > 8)
      const current = sections.findLast((item) => item.getBoundingClientRect().top <= 140)
      setSection(current?.id ?? '')
    }

    function schedule() {
      if (frame === undefined) frame = requestAnimationFrame(update)
    }

    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <header className={`nav-wrap ${scrolled || open ? 'scrolled' : ''}`}>
      <div className="scroll-track" aria-hidden="true"><div className="scroll-progress" ref={progress} /></div>
      <nav className="container nav" aria-label="Primary navigation">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          <span className="brand-tiles" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>Ansh Raj</span>
        </Link>
        <div className="desktop-links">{links.map(([label, href]) => <Link key={label} href={href} aria-current={href === `/#${section}` ? 'location' : undefined}>{label}</Link>)}</div>
        <div className="nav-actions">
          <CommandMenu />
          <ThemeToggle />
          <InteractionControls />
          <Link className="button" href="/#contact" aria-current={section === 'contact' ? 'location' : undefined}>Hire Me <span aria-hidden="true">↗</span></Link>
          <button className="icon-button mobile-menu" type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </nav>
      <div id="mobile-navigation" className="mobile-navigation" hidden={!open}>
        {[...links, ['Contact', '/#contact'], ['Résumé', '/resume']].map(([label, href]) => (
          <Link key={label} href={href} aria-current={href === `/#${section}` ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</Link>
        ))}
        <ChatButton className="mobile-chat-toggle"><Sparkles size={16} aria-hidden="true" /> Ask Ansh’s AI</ChatButton>
      </div>
    </header>
  )
}
