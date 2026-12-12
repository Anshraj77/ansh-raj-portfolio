'use client'

import { ArrowUpRight, Bot, ClipboardCheck, Cloud, Code2, Layers3, PanelsTopLeft, Workflow } from 'lucide-react'
import Link from 'next/link'
import { useId, useState, type KeyboardEvent } from 'react'
import { skills } from '@/lib/content'

const skillIcons = [Code2, ClipboardCheck, Workflow, PanelsTopLeft, Bot, Layers3, Cloud]

export function SkillKeypad() {
  const id = useId()
  const [active, setActive] = useState(0)

  function chooseWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return

    const shortcuts: Record<string, number> = {
      ArrowLeft: (active + skills.length - 1) % skills.length,
      ArrowRight: (active + 1) % skills.length,
      Home: 0,
      End: skills.length - 1,
    }
    const number = Number(event.key)
    const next = /^[1-9]$/.test(event.key) && number <= skills.length ? number - 1 : shortcuts[event.key]
    if (next === undefined) return

    event.preventDefault()
    const tab = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]
    tab.focus()
    if (next !== active) tab.click()
  }

  return <>
    <p className="skill-keypad-hint" id={`${id}-hint`}>Tap a key to see where I used that skill. With a key focused, use 1–{skills.length} or the left and right arrows.</p>
    <div className="skill-console">
      <div className="skill-keypad" role="tablist" aria-label="Skill areas" aria-describedby={`${id}-hint`} onKeyDown={chooseWithKeyboard}>
        {skills.map(({ name }, index) => {
          const Icon = skillIcons[index] ?? Code2
          return (
            <button key={name} type="button" className="skill-key" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`} aria-selected={index === active} aria-keyshortcuts={String(index + 1)} tabIndex={index === active ? 0 : -1} data-sound="key" onClick={() => setActive(index)}>
              <span className="skill-key-top"><kbd aria-hidden="true">{index + 1}</kbd><Icon size={19} aria-hidden="true" /></span>
              <span>{name}</span>
            </button>
          )
        })}
      </div>
      <div className="skill-screen">
        {skills.map(({ name, items, example, source }, index) => (
          <div key={name} className="skill-panel" role="tabpanel" id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} hidden={index !== active} tabIndex={0}>
            <h3>{name}</h3>
            <p>{example}</p>
            <ul className="skill-list" aria-label={`${name} skills`}>{items.map((item) => <li key={item}>{item}</li>)}</ul>
            <Link className="card-link" href={source.href}>{source.label} <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        ))}
      </div>
    </div>
  </>
}
