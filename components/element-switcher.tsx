'use client'

import { Flame, Sparkles, Zap } from 'lucide-react'
import { useInteractionPreferences, type ElementMode } from './interaction-preferences'

const MODES: Array<{ id: ElementMode; label: string; icon: typeof Sparkles }> = [
  { id: 'arcane', label: 'Arcane', icon: Sparkles },
  { id: 'thunder', label: 'Thunder', icon: Zap },
  { id: 'solar', label: 'Solar', icon: Flame },
]

export function ElementSwitcher() {
  const { element, setElement } = useInteractionPreferences()

  return (
    <div className="element-switcher" role="group" aria-label="Choose visual energy palette">
      {MODES.map(({ id, label, icon: Icon }) => {
        const active = element === id
        return (
          <button
            key={id}
            type="button"
            className="element-chip"
            data-element={id}
            aria-pressed={active}
            data-sound="slash"
            onClick={() => setElement(id)}
          >
            <Icon size={13} aria-hidden="true" />
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}
