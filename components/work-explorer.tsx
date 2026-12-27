'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Bot, Braces, CheckCircle2, ChevronRight, Database, GitBranch, ListChecks, MessageSquare, Monitor, Network, Workflow } from 'lucide-react'
import Link from 'next/link'
import { useId, useState, type KeyboardEvent } from 'react'
import { useInteractionPreferences } from './interaction-preferences'

const tracks = [
  {
    label: 'Full-stack development',
    icon: Braces,
    title: 'Build a web app',
    detail: 'I can take a product idea from an interactive frontend to its API and data layer. WhyKart is my example of building that flow end to end.',
    steps: [
      { label: 'Interface', icon: Monitor },
      { label: 'API', icon: Braces },
      { label: 'Data', icon: Database },
    ],
    proof: { label: 'See the WhyKart case study', href: '/projects/whykart' },
  },
  {
    label: 'Local AI integrations',
    icon: Bot,
    title: 'Put a local model to work',
    detail: 'I work on the pieces around the model call, including input checks, integration, and how users get a meaningful response.',
    steps: [
      { label: 'Validate input', icon: CheckCircle2 },
      { label: 'Run model', icon: Bot },
      { label: 'Return result', icon: Network },
    ],
    proof: { label: 'See the CareConnect AI case study', href: '/projects/careconnect-ai' },
  },
  {
    label: 'Workflow automation',
    icon: Workflow,
    title: 'Turn feedback into a workflow',
    detail: 'I map where a process gets stuck, translate stakeholder feedback into work a team can track, and look for handoffs that can be automated.',
    steps: [
      { label: 'Gather feedback', icon: MessageSquare },
      { label: 'Map the flow', icon: GitBranch },
      { label: 'Define tasks', icon: ListChecks },
    ],
    proof: { label: 'Read my workflow notes', href: '/notes/vendor-feedback-to-dev-tasks' },
  },
]

export function WorkExplorer() {
  const id = useId()
  const [active, setActive] = useState(0)
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = reduceMotion || Boolean(systemReduce)

  function chooseWithKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    const shortcuts: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, Home: -active, End: tracks.length - 1 - active }
    const step = shortcuts[event.key]
    if (step === undefined) return
    event.preventDefault()
    const next = (active + step + tracks.length) % tracks.length
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
    setActive(next)
  }

  return (
    <div className="work-explorer">
      <div className="track-tabs" role="tablist" aria-label="Ways to work together" aria-orientation="vertical" onKeyDown={chooseWithKeyboard}>
        {tracks.map(({ label, icon: Icon }, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
          >
            <span className="track-tab-icon"><Icon size={20} aria-hidden="true" /></span>
            <span>{label}</span>
            <ChevronRight className="track-chevron" size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {tracks.map(({ title, detail, proof, steps }, index) => (
          index === active ? (
            <motion.div
              className="track-panel"
              key={title}
              role="tabpanel"
              id={`${id}-panel-${index}`}
              aria-labelledby={`${id}-tab-${index}`}
              initial={noMotion ? false : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={noMotion ? undefined : { opacity: 0, x: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <ol className="track-flow" aria-label="Typical workflow">
                {steps.map(({ label, icon: Icon }) => (
                  <li key={label}>
                    <span className="track-node"><Icon size={22} aria-hidden="true" /></span>
                    <span>{label}</span>
                  </li>
                ))}
              </ol>
              <h3>{title}</h3>
              <p>{detail}</p>
              <Link className="card-link" href={proof.href}>{proof.label} <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </motion.div>
          ) : null
        ))}
      </AnimatePresence>
    </div>
  )
}
