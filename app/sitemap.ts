import type { MetadataRoute } from 'next'
import { projects, site } from '@/lib/content'

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ['', '/notes', '/resume', '/resume/business-analysis']
  return [...staticPages.map((path) => ({ url: `${site.url}${path}`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: path === '' ? 1 : .7 })), ...projects.map((project) => ({ url: `${site.url}/projects/${project.slug}`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: .8 }))]
}
