'use client'

import { Github, Star } from 'lucide-react'
import { useEffect, useState } from 'react'

type Repo = { name: string; html_url: string; description: string | null; stargazers_count: number; language: string | null }

export function GithubRepos() {
  const [repos, setRepos] = useState<Repo[]>([])
  const [error, setError] = useState(false)
  useEffect(() => { fetch('/api/github').then((r) => r.ok ? r.json() : Promise.reject()).then((data: Repo[]) => setRepos(data)).catch(() => setError(true)) }, [])
  if (error || repos.length === 0) return <p className="text-sm text-muted">Live repositories are loading from GitHub. <a className="text-accent underline" href="https://github.com/Anshraj77" target="_blank" rel="noreferrer">View my GitHub profile</a>.</p>
  return <div className="grid gap-3 md:grid-cols-3">{repos.map((repo) => <a key={repo.html_url} className="project-card min-h-0 p-5" href={repo.html_url} target="_blank" rel="noreferrer"><div className="flex items-center gap-2 text-accent"><Github size={16} /><span className="text-sm font-bold">{repo.name}</span></div><p className="mt-3 text-sm">{repo.description || 'No repository description yet.'}</p><div className="mt-auto flex gap-3 pt-4 text-xs text-muted">{repo.language && <span>{repo.language}</span>}<span className="flex items-center gap-1"><Star size={13} /> {repo.stargazers_count}</span></div></a>)}</div>
}
