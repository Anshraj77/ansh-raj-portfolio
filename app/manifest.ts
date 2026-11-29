import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Ansh Raj — Portfolio', short_name: 'Ansh Raj', description: 'Project coordination, business analysis, AI and software engineering portfolio.', start_url: '/', display: 'standalone', background_color: '#faf9f6', theme_color: '#4f30d5', icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }
}
