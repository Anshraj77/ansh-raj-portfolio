import { NextResponse } from 'next/server'
import { getGithubRepos } from '@/lib/github-repositories'

export async function GET() {
  const { repos } = await getGithubRepos()
  return NextResponse.json(repos)
}
