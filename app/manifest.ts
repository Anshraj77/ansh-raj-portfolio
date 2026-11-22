import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Ansh Raj — Portfolio', short_name: 'Ansh Raj', description: 'Project coordination, business analysis, AI and software engineering portfolio.', start_url: '/', display: 'standalone', background_color: '#f8fafc', theme_color: '#176b87' }
}
