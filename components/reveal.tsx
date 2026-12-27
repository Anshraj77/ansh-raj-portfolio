'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useInteractionPreferences } from './interaction-preferences'

export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = reduceMotion || Boolean(systemReduce)
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={noMotion ? undefined : { opacity: [0.55, 1], y: [20, 0], scale: [0.97, 1.006, 1] }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.56, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
