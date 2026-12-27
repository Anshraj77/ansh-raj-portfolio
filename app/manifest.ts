import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ansh Raj — Portfolio',
    short_name: 'Ansh Raj',
    description: 'Project coordination, business analysis, AI and software engineering portfolio.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0c13',
    theme_color: '#0a0c13',
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon', sizes: '32x32', type: 'image/png' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  }
}
