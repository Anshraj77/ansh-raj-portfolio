'use client'

import { Flame, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

export type ElementMode = 'arcane' | 'thunder' | 'solar'

const soundKey = 'portfolio-sound'
const motionKey = 'portfolio-reduce-motion'
const elementKey = 'portfolio-element'
const ELEMENT_ORDER: ElementMode[] = ['arcane', 'thunder', 'solar']

const InteractionContext = createContext({
  sound: false,
  reduceMotion: false,
  element: 'arcane' as ElementMode,
  toggleSound: () => {},
  toggleMotion: () => {},
  setElement: (() => {}) as (next: ElementMode) => void,
  cycleElement: () => {},
})

export function useInteractionPreferences() {
  return useContext(InteractionContext)
}

function savePreference(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch {}
}

export function InteractionPreferences({ children }: { children: ReactNode }) {
  const [sound, setSound] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [element, setElementState] = useState<ElementMode>('arcane')
  const audio = useRef<AudioContext | null>(null)

  useEffect(() => {
    try {
      setSound(localStorage.getItem(soundKey) === 'true')
      const reduced = localStorage.getItem(motionKey) === 'true'
      setReduceMotion(reduced)
      document.documentElement.toggleAttribute('data-reduce-motion', reduced)
      const savedEl = localStorage.getItem(elementKey) as ElementMode | null
      if (savedEl && ELEMENT_ORDER.includes(savedEl)) {
        setElementState(savedEl)
        document.documentElement.dataset.element = savedEl
      } else {
        document.documentElement.dataset.element = 'arcane'
      }
    } catch {}
  }, [])

  const playClick = useCallback(async (effect?: string) => {
    try {
      const context = audio.current ??= new AudioContext()
      if (context.state !== 'running') await context.resume()
      const time = context.currentTime
      const tone = context.createOscillator()
      const volume = context.createGain()

      if (effect === 'zap') {
        tone.type = 'sawtooth'
        tone.frequency.setValueAtTime(1180, time)
        tone.frequency.exponentialRampToValueAtTime(240, time + 0.11)
        volume.gain.setValueAtTime(0.055, time)
        volume.gain.exponentialRampToValueAtTime(0.001, time + 0.11)
        tone.connect(volume).connect(context.destination)
        tone.start(time)
        tone.stop(time + 0.12)
        return
      }

      if (effect === 'slash' || effect === 'power') {
        tone.type = 'triangle'
        tone.frequency.setValueAtTime(effect === 'power' ? 280 : 420, time)
        tone.frequency.exponentialRampToValueAtTime(effect === 'power' ? 880 : 1240, time + 0.14)
        volume.gain.setValueAtTime(0.06, time)
        volume.gain.exponentialRampToValueAtTime(0.001, time + 0.15)
        tone.connect(volume).connect(context.destination)
        tone.start(time)
        tone.stop(time + 0.16)
        return
      }

      const start = effect === 'key' ? 460 : effect === 'dial' ? 760 : effect === 'flip' ? 520 : 640
      const duration = effect === 'dial' ? .095 : effect === 'flip' ? .11 : .065
      tone.type = effect ? 'triangle' : 'sine'
      tone.frequency.setValueAtTime(start, time)
      tone.frequency.exponentialRampToValueAtTime(effect === 'flip' ? start * 1.45 : start * .55, time + duration)
      volume.gain.setValueAtTime(0.065, time)
      volume.gain.exponentialRampToValueAtTime(0.001, time + duration)
      tone.connect(volume).connect(context.destination)
      tone.start(time)
      tone.stop(time + duration + .005)
    } catch {}
  }, [])

  useEffect(() => {
    if (!sound) return
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return
      const control = event.target.closest('a[href], button, summary, [role="option"]')
      if (control && !control.closest(':disabled, [aria-disabled="true"], [data-silent]')) {
        void playClick(control.getAttribute('data-sound') || undefined)
      }
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [playClick, sound])

  function toggleSound() {
    if (!sound) void playClick()
    setSound(!sound)
    savePreference(soundKey, String(!sound))
  }

  function toggleMotion() {
    setReduceMotion(!reduceMotion)
    document.documentElement.toggleAttribute('data-reduce-motion', !reduceMotion)
    savePreference(motionKey, String(!reduceMotion))
  }

  function setElement(next: ElementMode) {
    if (next === element) return
    const prev = element
    setElementState(next)
    document.documentElement.dataset.element = next
    savePreference(elementKey, next)
    window.dispatchEvent(new CustomEvent('portfolio:element-wave', { detail: { prev, next } }))
    if (sound) void playClick('slash')
  }

  function cycleElement() {
    const next = ELEMENT_ORDER[(ELEMENT_ORDER.indexOf(element) + 1) % ELEMENT_ORDER.length]
    setElement(next)
  }

  return (
    <InteractionContext.Provider value={{ sound, reduceMotion, element, toggleSound, toggleMotion, setElement, cycleElement }}>
      {children}
    </InteractionContext.Provider>
  )
}

export function InteractionControls() {
  const { sound, reduceMotion, element, toggleSound, toggleMotion, cycleElement } = useInteractionPreferences()
  const Speaker = sound ? Volume2 : VolumeX
  const ElementIcon = element === 'thunder' ? Zap : element === 'solar' ? Flame : Sparkles
  const nextLabel = element === 'arcane' ? 'Thunder' : element === 'thunder' ? 'Solar' : 'Arcane'

  return <>
    <button
      className="icon-button element-toggle"
      type="button"
      data-element={element}
      data-sound="slash"
      aria-label={`Switch energy theme (current: ${element}, next: ${nextLabel})`}
      title={`Energy mode: ${element.toUpperCase()} — click for ${nextLabel}`}
      onClick={cycleElement}
    >
      <ElementIcon size={16} aria-hidden="true" />
    </button>
    <button className="icon-button" type="button" aria-label="Sound effects" title={`Sound effects ${sound ? 'on' : 'off'}`} aria-pressed={sound} onClick={toggleSound} data-silent>
      <Speaker size={16} aria-hidden="true" />
    </button>
    <button className="icon-button" type="button" aria-label="Reduce motion" title="Reduce motion" aria-pressed={reduceMotion} onClick={toggleMotion}>
      <Sparkles size={16} aria-hidden="true" />
    </button>
  </>
}
