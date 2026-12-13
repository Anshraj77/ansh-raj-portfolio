import type { Metadata } from 'next'
import { ResumeView } from '@/components/resume-view'

export const metadata: Metadata = {
  title: 'AI & Software Engineering Résumé',
  description: 'Engineering résumé for Ansh Raj, featuring WhyKart, applied machine learning and software development.',
  alternates: { canonical: '/resume' },
}

export default function ResumePage() {
  return <ResumeView variant="engineering" />
}
