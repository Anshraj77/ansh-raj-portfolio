import { NextResponse } from 'next/server'

const username = 'Anshraj77'
type Repo = { name: string; html_url: string; description: string | null; stargazers_count: number; language: string | null; fork?: boolean }

export async function GET() {
  const token = process.env.GITHUB_TOKEN
  try {
    if (token) {
      const graph = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: `query { user(login: \"${username}\") { pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository { name url description stargazerCount primaryLanguage { name } } } } } }` }), next: { revalidate: 3600 } })
      const data = await graph.json() as { data?: { user?: { pinnedItems?: { nodes?: Array<{ name: string; url: string; description: string | null; stargazerCount: number; primaryLanguage?: { name: string } | null }> } } } }
      const pinned = data.data?.user?.pinnedItems?.nodes
      if (pinned?.length) return NextResponse.json(pinned.map((repo) => ({ name: repo.name, html_url: repo.url, description: repo.description, stargazers_count: repo.stargazerCount, language: repo.primaryLanguage?.name || null })))
    }
    const rest = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`, { headers: { Accept: 'application/vnd.github+json' }, next: { revalidate: 3600 } })
    if (!rest.ok) throw new Error('GitHub request failed')
    const repos = await rest.json() as Repo[]
    return NextResponse.json(repos.filter((repo) => !repo.fork).slice(0, 3))
  } catch { return NextResponse.json({ message: 'GitHub is unavailable.' }, { status: 503 }) }
}
