import { Github, Star } from 'lucide-react'
import { getGithubRepos } from '@/lib/github-repositories'

const dateFormat = new Intl.DateTimeFormat('en-IN', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })

export async function GithubRepos() {
  const { repos, cachedSelection } = await getGithubRepos()
  return (
    <>
      {cachedSelection && <p className="mb-3 text-sm text-muted">Selected public repositories. Live GitHub statistics are temporarily unavailable.</p>}
      <div className="grid gap-3 md:grid-cols-3">
        {repos.map((repo) => (
          <a key={repo.html_url} className="project-card min-h-0 p-5" href={repo.html_url} target="_blank" rel="noreferrer">
            <div className="flex items-center gap-2 text-accent"><Github size={16} aria-hidden="true" /><span className="text-sm font-bold">{repo.name}</span></div>
            {repo.description && <p className="mt-3 text-sm">{repo.description}</p>}
            <div className="mt-auto flex flex-wrap gap-3 pt-4 text-xs text-muted">
              {repo.language && <span>{repo.language}</span>}
              {repo.stargazers_count !== undefined && <span className="flex items-center gap-1"><Star size={13} aria-hidden="true" /> {repo.stargazers_count} stars</span>}
              {repo.updated_at && <time dateTime={repo.updated_at}>Updated {dateFormat.format(new Date(repo.updated_at))}</time>}
            </div>
          </a>
        ))}
      </div>
    </>
  )
}
