'use client'

import { Sparkles, Volume2, VolumeX } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

const soundKey = 'portfolio-sound'
const motionKey = 'portfolio-reduce-motion'

const InteractionContext = createContext({
  sound: false,
  reduceMotion: false,
  toggleSound: () => {},
  toggleMotion: () => {},
})

export function useInteractionPreferences() {
  return useContext(InteractionContext)
}

function savePreference(key: string, value: boolean) {
  try { localStorage.setItem(key, String(value)) } catch {}
}

export function InteractionPreferences({ children }: { children: ReactNode }) {
  const [sound, setSound] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const audio = useRef<AudioContext | null>(null)

  useEffect(() => {
    try {
      setSound(localStorage.getItem(soundKey) === 'true')
      const reduced = localStorage.getItem(motionKey) === 'true'
      setReduceMotion(reduced)
      document.documentElement.toggleAttribute('data-reduce-motion', reduced)
    } catch {}
  }, [])

  const playClick = useCallback(async (effect?: string) => {
    try {
      const context = audio.current ??= new AudioContext()
      if (context.state !== 'running') await context.resume()
      const time = context.currentTime
      const tone = context.createOscillator()
      const volume = context.createGain()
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
    savePreference(soundKey, !sound)
  }

  function toggleMotion() {
    setReduceMotion(!reduceMotion)
    document.documentElement.toggleAttribute('data-reduce-motion', !reduceMotion)
    savePreference(motionKey, !reduceMotion)
  }

  return <InteractionContext.Provider value={{ sound, reduceMotion, toggleSound, toggleMotion }}>{children}</InteractionContext.Provider>
}

export function InteractionControls() {
  const { sound, reduceMotion, toggleSound, toggleMotion } = useInteractionPreferences()
  const Speaker = sound ? Volume2 : VolumeX

  return <>
    <button className="icon-button" type="button" aria-label="Sound effects" title={`Sound effects ${sound ? 'on' : 'off'}`} aria-pressed={sound} onClick={toggleSound} data-silent>
      <Speaker size={16} aria-hidden="true" />
    </button>
    <button className="icon-button" type="button" aria-label="Reduce motion" title="Reduce motion" aria-pressed={reduceMotion} onClick={toggleMotion}>
      <Sparkles size={16} aria-hidden="true" />
    </button>
  </>
}
