'use client'

import { Github, Star } from 'lucide-react'
import { useEffect, useState } from 'react'

type Repo = { name: string; html_url: string; description: string | null; stargazers_count: number; language: string | null }

export function GithubRepos() {
  const [repos, setRepos] = useState<Repo[]>([])
  const [error, setError] = useState(false)
  useEffect(() => { fetch('/api/github').then((r) => r.ok ? r.json() : Promise.reject()).then((data: Repo[]) => setRepos(data)).catch(() => setError(true)) }, [])
  if (error || repos.length === 0) return <p className="text-muted">{error ? 'The repository feed is unavailable. ' : 'Loading live repositories… '}<a className="text-accent underline" href="https://github.com/Anshraj77" target="_blank" rel="noreferrer">View my GitHub profile</a>.</p>
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {repos.map((repo) => (
        <a key={repo.html_url} className="project-card repo-card" href={repo.html_url} target="_blank" rel="noreferrer">
          <div className="repo-card-name"><Github size={17} className="shrink-0" aria-hidden="true" /> {repo.name}</div>
          {repo.description && <p>{repo.description}</p>}
          <div className="repo-meta">{repo.language && <span>{repo.language}</span>}<span><Star size={14} aria-hidden="true" /> {repo.stargazers_count} stars</span></div>
        </a>
      ))}
    </div>
  )
}
