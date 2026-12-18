import { unstable_cache } from 'next/cache'
import { projects, site } from './content'

type Repo = {
  name: string
  html_url: string
  description: string | null
  stargazers_count?: number
  language: string | null
  updated_at?: string
}

const username = new URL(site.github).pathname.split('/')[1]
const fallback: Repo[] = [
  ...projects.flatMap((project) => project.github ? [{
    name: project.title, html_url: project.github, description: project.summary, language: null,
  }] : []),
  {
    name: 'Portfolio', html_url: `${site.github}/ansh-raj-portfolio`,
    description: 'Next.js portfolio with engineering case studies and notes.', language: 'TypeScript',
  },
]

const loadRepos = unstable_cache(async (): Promise<Repo[]> => {
  const token = process.env.GITHUB_TOKEN?.trim()
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' }
  if (token) {
    headers.Authorization = `Bearer ${token}`
    try {
      const graph = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'query($login: String!) { user(login: $login) { pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository { name url description stargazerCount updatedAt isPrivate primaryLanguage { name } } } } } }', variables: { login: username } }),
        cache: 'no-store',
        signal: AbortSignal.timeout(2500),
      })
      if (graph.ok) {
        const data = await graph.json() as {
          data?: { user?: { pinnedItems?: { nodes?: Array<{ name: string; url: string; description: string | null; stargazerCount: number; updatedAt: string; isPrivate: boolean; primaryLanguage?: { name: string } | null } | null> } } }
        }
        const pinned = (data.data?.user?.pinnedItems?.nodes ?? []).flatMap((repo) => repo && !repo.isPrivate ? [{
          name: repo.name, html_url: repo.url, description: repo.description, stargazers_count: repo.stargazerCount,
          language: repo.primaryLanguage?.name ?? null, updated_at: repo.updatedAt,
        }] : [])
        if (pinned.length) return pinned.slice(0, 3)
      }
    } catch {
      // The public endpoint also works when a pinned-repository token expires.
    }
  }

  const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=12`, {
    headers, cache: 'no-store', signal: AbortSignal.timeout(2500),
  })
  if (!response.ok) throw new Error('GitHub repositories unavailable')
  const repos = await response.json() as (Repo & { fork: boolean; private: boolean })[]
  const publicRepos = repos.filter((repo) => !repo.fork && !repo.private).slice(0, 3)
  if (!publicRepos.length) throw new Error('GitHub returned no public repositories')
  return publicRepos
}, ['portfolio-github-repos'], { revalidate: 3600 })

export async function getGithubRepos(): Promise<{ repos: Repo[]; cachedSelection: boolean }> {
  try {
    return { repos: await loadRepos(), cachedSelection: false }
  } catch {
    return { repos: fallback, cachedSelection: true }
  }
}
