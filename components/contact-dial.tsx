'use client'

import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowUpRight, Github, Linkedin, Mail, Phone } from 'lucide-react'
import { site } from '@/lib/content'
import { CopyEmailButton } from './contact-form'
import { ThunderCopy } from './thunder-copy'

const methods = [
  { label: 'Phone', detail: site.phone, action: 'Call Ansh', href: `tel:${site.phone.replace(/[^+\d]/g, '')}`, icon: Phone },
  { label: 'Email', detail: site.email, action: 'Open email app', href: `mailto:${site.email}`, icon: Mail },
  { label: 'LinkedIn', detail: 'Ansh Raj', action: 'Open LinkedIn', href: site.linkedin, icon: Linkedin, external: true },
  { label: 'GitHub', detail: '@Anshraj77', action: 'Open GitHub', href: site.github, icon: Github, external: true },
]

export function ContactDial() {
  const [active, setActive] = useState(0)
  const method = methods[active]
  const Icon = method.icon

  function chooseWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return

    const shortcuts: Record<string, number> = {
      ArrowLeft: (active + methods.length - 1) % methods.length,
      ArrowUp: (active + methods.length - 1) % methods.length,
      ArrowRight: (active + 1) % methods.length,
      ArrowDown: (active + 1) % methods.length,
      Home: 0,
      End: methods.length - 1,
    }
    const next = shortcuts[event.key]
    if (next === undefined) return

    event.preventDefault()
    const button = event.currentTarget.querySelectorAll('button')[next]
    button.focus()
    button.click()
  }

  return (
    <div className="contact-dial">
      <div className="dial-housing">
        <div className="dial-handset" aria-hidden="true" />
        <div className="dial-wheel" role="group" aria-label="Choose a contact method" onKeyDown={chooseWithKeyboard}>
          <div className="dial-marker" style={{ '--dial-angle': `${active * 90}deg` } as CSSProperties} aria-hidden="true" />
          <div className="dial-center" aria-hidden="true"><Icon size={27} /></div>
          {methods.map(({ label, icon: MethodIcon }, index) => (
            <button key={label} className="dial-key" type="button" aria-pressed={active === index} data-sound="dial" onClick={() => setActive(index)}>
              <MethodIcon size={18} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
      </div>
      <div className="dial-detail">
        <p role="status">{method.detail}</p>
        <div className="dial-actions">
          <a className="button button-primary" href={method.href} target={method.external ? '_blank' : undefined} rel={method.external ? 'noreferrer' : undefined}>
            {method.action} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          {method.label === 'Email' && <CopyEmailButton />}
        </div>
      </div>
      <div className="thunder-copy-stack">
        <ThunderCopy label="Direct Email" value={site.email} />
        <ThunderCopy label="Phone / WhatsApp" value={site.phone} />
      </div>
    </div>
  )
}
