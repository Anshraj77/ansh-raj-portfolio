import { ImageResponse } from 'next/og'
import { projects, site } from '@/lib/content'

export const alt = 'Ansh Raj project case study'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function ProjectImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug)
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', background: '#0b1020', color: '#f1f4ff', padding: 76 }}>
      <div style={{ display: 'flex', color: '#a3bdfa', fontSize: 27 }}>{site.name} · {site.title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', color: '#a3bdfa', fontSize: 27 }}>{project?.eyebrow ?? 'Engineering projects'}</div>
        <div style={{ display: 'flex', fontWeight: 700, fontSize: 72, lineHeight: 1.03 }}>{project?.title ?? 'Project case study'}</div>
        <div style={{ display: 'flex', fontSize: 29 }}>{project?.summary ?? site.description}</div>
      </div>
      <div style={{ display: 'flex', color: '#c1cce6', fontSize: 24 }}>{project?.tech.slice(0, 4).join(' · ') ?? 'Ansh Raj Portfolio'}</div>
    </div>,
    size,
  )
}
