'use client'

import { Printer } from 'lucide-react'

export function PrintResumeButton() {
  return <button className="button bg-paper" onClick={() => window.print()}><Printer size={15} /> Print / save PDF</button>
}
