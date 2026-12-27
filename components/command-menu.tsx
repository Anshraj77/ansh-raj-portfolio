'use client'

import { Command } from 'cmdk'
import { FileText, FolderKanban, Home, Keyboard, Layers3, Mail, Search, StickyNote } from 'lucide-react'
import { useEffect, useState } from 'react'

const pages = [
  ['Home', '/', Home], ['Projects', '/#projects', FolderKanban], ['NovaPryx', '/projects/novapryx', FolderKanban], ['WhyKart', '/projects/whykart', FolderKanban], ['Capabilities', '/#capabilities', Layers3], ['Skills', '/#skills', Keyboard], ['Notes', '/notes', StickyNote], ['Resume', '/resume', FileText], ['Contact', '/#contact', Mail],
] as const

export function CommandMenu() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setOpen((value) => !value) }
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  if (!open) return <button className="icon-button" aria-label="Open site search" onClick={() => setOpen(true)}><Search size={16} /></button>
  return (
    <div className="command-backdrop" role="dialog" aria-modal="true" aria-label="Quick navigation" onMouseDown={() => setOpen(false)}>
      <Command className="command" onMouseDown={(e) => e.stopPropagation()}>
        <Command.Input className="command-input" autoFocus placeholder="Go to a page…" />
        <Command.List className="command-list">
          <Command.Empty className="command-empty">No matching page.</Command.Empty>
          {pages.map(([label, href, Icon]) => (
            <Command.Item key={label} className="command-item" value={label} onSelect={() => { window.location.href = href; setOpen(false) }}>
              <Icon size={16} /> {label}
            </Command.Item>
          ))}
        </Command.List>
        <div className="command-hint">Use ↑ ↓ to move · Enter to open · Esc to close</div>
      </Command>
    </div>
  )
}
