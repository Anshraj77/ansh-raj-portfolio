'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Atom, Bot, CheckCircle2, Container, Database, FlaskConical, ListChecks, PanelsTopLeft, Plug, Radio, ScanLine, Server, Workflow } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { skills } from '@/lib/content'
import { useInteractionPreferences } from './interaction-preferences'

const sources = {
  whykart: { label: 'See WhyKart', href: '/projects/whykart' },
  care: { label: 'See CareConnect AI', href: '/projects/careconnect-ai' },
  imaging: { label: 'See the CT scan study', href: '/projects/lung-cancer-detection' },
  fixify: { label: 'See my Fixify experience', href: '/#experience' },
  feedback: { label: 'Read my workflow notes', href: '/notes/vendor-feedback-to-dev-tasks' },
  ollama: { label: 'Read my Ollama notes', href: '/notes/ollama-local-llms' },
  testing: { label: 'See WhyKart’s test results', href: '/projects/whykart#outcome' },
} as const

const keys = [
  { name: 'Python', mark: 'Py', tone: 'blue', area: 0, source: 'whykart', detail: 'I used Python to build the WhyKart API and process storefront events.' },
  { name: 'Java', mark: 'J', tone: 'cream', area: 0, source: 'care', detail: 'Java was part of the Android stack I worked with on CareConnect AI.' },
  { name: 'JavaScript', mark: 'JS', tone: 'gold', area: 0, source: 'fixify', detail: 'I used the JavaScript stack to build CRM and vendor-management features at Fixify.' },
  { name: 'TypeScript', mark: 'TS', tone: 'blue', area: 0, source: 'whykart', detail: 'I used TypeScript in WhyKart’s React storefront.' },
  { name: 'React', mark: Atom, tone: 'cyan', area: 3, source: 'whykart', detail: 'I built WhyKart’s adaptive product feed, preference controls, and checkout UI with React.' },
  { name: 'Node.js', mark: Server, tone: 'mint', area: 3, source: 'fixify', detail: 'Node.js was part of the CRM and vendor-management stack I worked with at Fixify.' },
  { name: 'Flask', mark: FlaskConical, tone: 'mist', area: 3, source: 'whykart', detail: 'I built WhyKart’s storefront APIs in Flask.' },
  { name: 'HTML', mark: '5', tone: 'peach', area: 3, source: 'whykart', detail: 'HTML is part of my web development toolkit, including the storefront work in WhyKart.' },
  { name: 'CSS', mark: 'CSS', tone: 'violet', area: 3, source: 'whykart', detail: 'CSS is part of my frontend toolkit for styling and laying out web applications.' },
  { name: 'SQL', mark: Database, tone: 'mist', area: 0, source: 'whykart', detail: 'I worked with SQL and PostgreSQL while building WhyKart’s catalog and durable data layer.' },
  { name: 'PostgreSQL', mark: 'Pg', tone: 'lilac', area: 0, source: 'whykart', detail: 'WhyKart uses PostgreSQL for its product catalog and durable shopping data.' },
  { name: 'Redis Streams', mark: Radio, tone: 'peach', area: 3, source: 'whykart', detail: 'I used Redis Streams to process browsing activity that drives WhyKart’s adaptive feed.' },
  { name: 'Ollama', mark: Bot, tone: 'cream', area: 4, source: 'ollama', detail: 'I used Ollama to integrate and evaluate locally hosted language models for CareConnect AI.' },
  { name: 'OpenCV', mark: ScanLine, tone: 'mint', area: 4, source: 'imaging', detail: 'OpenCV was part of the image-processing toolkit for my CT scan classification study.' },
  { name: 'REST APIs', mark: Plug, tone: 'cyan', area: 3, source: 'fixify', detail: 'I designed and tested REST APIs for CRM and vendor features at Fixify.' },
  { name: 'Jira', mark: ListChecks, tone: 'blue', area: 1, source: 'fixify', detail: 'I used Jira at Fixify to prioritize work, track issues, and keep development tasks visible.' },
  { name: 'n8n', mark: Workflow, tone: 'peach', area: 4, source: 'fixify', detail: 'I contributed to an n8n and Python workflow that moved app data into Excel and Google Sheets.' },
  { name: 'Docker', mark: Container, tone: 'cyan', area: 6, source: 'whykart', detail: 'I prepared the Docker Compose hosting configuration for WhyKart’s public demo.' },
  { name: 'CRM workflows', mark: PanelsTopLeft, tone: 'gold', area: 2, source: 'feedback', detail: 'I turned customer and vendor feedback into requirements and development tasks.' },
  { name: 'API testing', mark: CheckCircle2, tone: 'mint', area: 5, source: 'testing', detail: 'I tested REST APIs at Fixify and added automated checks for WhyKart’s ranking and preference controls.' },
] as const

export function SkillKeypad() {
  const id = useId()
  const [active, setActive] = useState(0)
  const [pressed, setPressed] = useState(-1)
  const timer = useRef<number | undefined>(undefined)
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = reduceMotion || Boolean(systemReduce)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function select(next: number, event?: MouseEvent<HTMLButtonElement>) {
    setActive(next)
    setPressed(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setPressed(-1), 180)
    if (event) {
      const rect = event.currentTarget.getBoundingClientRect()
      const color = getComputedStyle(event.currentTarget).getPropertyValue('--key-cap').trim()
      window.dispatchEvent(new CustomEvent('portfolio:skill-pulse', {
        detail: {
          clientX: rect.left + rect.width / 2,
          clientY: rect.top + rect.height / 2,
          color,
        },
      }))
    }
  }

  function chooseWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return

    const columns = getComputedStyle(event.currentTarget).gridTemplateColumns.split(' ').length
    const previousRow = active - columns
    const nextRow = active + columns
    const shortcuts: Record<string, number> = {
      ArrowLeft: (active + keys.length - 1) % keys.length,
      ArrowRight: (active + 1) % keys.length,
      ArrowUp: previousRow >= 0 ? previousRow : active,
      ArrowDown: nextRow < keys.length ? nextRow : active,
      Home: 0,
      End: keys.length - 1,
    }
    const next = shortcuts[event.key]
    if (next === undefined) return

    event.preventDefault()
    if (next === active) return
    const tab = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]
    tab.focus()
    tab.click()
  }

  return (
    <div className="skill-console">
      <p className="skill-keypad-hint" id={`${id}-hint`}>Tap a key to see where I used it. You can also move between keys with the arrow keys.</p>
      <div className="skill-board">
        <div className="skill-keypad" role="tablist" aria-label="Skills and tools" aria-describedby={`${id}-hint`} onKeyDown={chooseWithKeyboard}>
          {keys.map(({ name, mark: Mark, tone }, index) => (
            <button key={name} type="button" className="skill-key" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel-${index}`} aria-selected={index === active} data-pressed={index === pressed} data-tone={tone} tabIndex={index === active ? 0 : -1} data-sound="key" onClick={(event) => select(index, event)}>
              <span className="skill-key-face">
                <span className="skill-key-mark" aria-hidden="true">{typeof Mark === 'string' ? Mark : <Mark size={29} />}</span>
                <span className="skill-key-label">{name}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="skill-screen">
        <AnimatePresence mode="wait" initial={false}>
          {keys.map(({ name, area, source, detail }, index) => (
            index === active ? (
              <motion.div
                key={name}
                className="skill-panel"
                role="tabpanel"
                id={`${id}-panel-${index}`}
                aria-labelledby={`${id}-tab-${index}`}
                tabIndex={0}
                initial={noMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={noMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="skill-area">{skills[area].name}</span>
                <h3>{name}</h3>
                <p>{detail}</p>
                <Link className="card-link" href={sources[source].href}>{sources[source].label} <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </motion.div>
            ) : null
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
