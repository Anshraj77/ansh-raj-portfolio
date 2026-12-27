import type { Metadata } from 'next'
import { ResumeView } from '@/components/resume-view'

export const metadata: Metadata = {
  title: 'AI/ML Engineering Résumé',
  description: 'Engineering résumé for Ansh Raj, featuring RuView, WhyKart and applied machine learning.',
  alternates: { canonical: '/resume' },
}

export default function ResumePage() {
  return <ResumeView variant="engineering" />
}
