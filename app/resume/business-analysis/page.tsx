import type { Metadata } from 'next'
import { ResumeView } from '@/components/resume-view'

export const metadata: Metadata = {
  title: 'Business Analysis Résumé',
  description: 'Business analysis and project coordination résumé for Ansh Raj.',
  alternates: { canonical: '/resume/business-analysis' },
}

export default function BusinessAnalysisResumePage() {
  return <ResumeView variant="businessAnalysis" />
}
