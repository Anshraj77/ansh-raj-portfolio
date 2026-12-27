'use client'

import Link from 'next/link'
import { ArrowUpRight, Cpu, Layers } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'

// Adapted from finktheartist/aura-clash-ui Dual Energy Beam Clash slider:
// Opposing AI Engineering vs Full-Stack Architecture beams collide at the slider handle.
export function ClashSlider() {
  const [balance, setBalance] = useState(50)

  const focus =
    balance <= 35
      ? {
          mode: 'AI / LLM SYSTEMS DOMINANT',
          summary: 'Local Ollama orchestration, deterministic 0–100 scoring, QLoRA tuning, YOLOv8 & ML Kit vision pipelines.',
          link: '/projects/novapryx',
          linkLabel: 'See NovaPryx AI engine',
        }
      : balance >= 65
        ? {
            mode: 'FULL-STACK EXECUTION DOMINANT',
            summary: 'Next.js App Router, FastAPI + PostgreSQL Row-Level Security, Redis Streams, Celery workers, and Docker Compose.',
            link: '/projects/whykart',
            linkLabel: 'See WhyKart architecture',
          }
        : {
            mode: 'BALANCED HYBRID CLASH',
            summary: 'End-to-end systems where applied AI models connect cleanly to validated APIs, human-in-the-loop approvals, and production UIs.',
            link: '/hire',
            linkLabel: 'See target roles',
          }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    setBalance(Number(event.target.value))
  }

  return (
    <div className="clash-panel">
      <div className="clash-labels">
        <span className="clash-side clash-side-left"><Cpu size={14} aria-hidden="true" /> Applied AI &amp; ML ({100 - balance}%)</span>
        <span className="clash-mode-tag">{focus.mode}</span>
        <span className="clash-side clash-side-right">Full-Stack Product ({balance}%) <Layers size={14} aria-hidden="true" /></span>
      </div>

      <div className="clash-arena">
        <div className="clash-beam clash-beam-left" style={{ width: `${balance}%` }} aria-hidden="true" />
        <div className="clash-beam clash-beam-right" style={{ width: `${100 - balance}%` }} aria-hidden="true" />
        <div className="clash-core" style={{ left: `${balance}%` }} aria-hidden="true" />
        <input
          type="range"
          min={10}
          max={90}
          value={balance}
          onChange={onChange}
          className="clash-range"
          aria-label="Compare Applied AI versus Full-Stack Engineering focus"
        />
      </div>

      <div className="clash-foot">
        <p>{focus.summary}</p>
        <Link className="card-link" href={focus.link}>{focus.linkLabel} <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
    </div>
  )
}
