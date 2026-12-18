import { notes, site } from '@/lib/content'

export const dynamic = 'force-static'

function xml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}

export function GET() {
  const feed = new URL('/rss.xml', site.url).href
  const items = notes.map((note) => {
    const url = xml(new URL(`/notes/${note.slug}`, site.url).href)
    return `<item><title>${xml(note.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${xml(note.summary)}</description>${note.tags.map((tag) => `<category>${xml(tag)}</category>`).join('')}</item>`
  }).join('\n')
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${xml(site.name)}’s engineering notes</title><link>${xml(new URL('/notes', site.url).href)}</link>
<description>Engineering notes on local AI, computer vision and software development.</description>
<atom:link href="${xml(feed)}" rel="self" type="application/rss+xml" />
${items}
</channel></rss>`
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
