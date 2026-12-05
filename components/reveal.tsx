'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useInteractionPreferences } from './interaction-preferences'

export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reduceMotion || systemReduce ? undefined : { opacity: [0.68, 1], y: [14, 0] }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
