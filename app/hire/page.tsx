import type { Metadata } from 'next'
import Link from 'next/link'
import { CopyEmailButton } from '@/components/contact-form'
import { Header } from '@/components/header'
import { now, recruiter, site } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Hire me',
  description: 'AI/ML, applied AI and software engineering roles, project evidence and contact information for Ansh Raj.',
  alternates: { canonical: '/hire' },
}

export default function HirePage() {
  return (
    <>
      <Header />
      <main className="container prose">
        <h1 className="display">Hire me</h1>
        <p>{site.intro}</p>
        <p className="mt-3">{now.work} {recruiter.availability}</p>
        <div className="my-5 flex flex-wrap gap-2">
          <a className="button button-primary" href="/resume/download" download>Download CV (PDF)</a>
          <CopyEmailButton />
          <Link className="button" href="/#contact">Contact Ansh</Link>
        </div>
        <h2>Roles I’m targeting</h2>
        <div className="results-table-wrap">
          <table className="results-table">
            <caption className="sr-only">Target roles and relevant portfolio evidence</caption>
            <thead><tr><th scope="col">Role</th><th scope="col">What I’ve done</th><th scope="col">Evidence</th></tr></thead>
            <tbody>{recruiter.roles.map(({ role, work, evidence, href }) => (
              <tr key={role}><th scope="row">{role}</th><td>{work}</td><td><Link className="inline-link" href={href}>{evidence}</Link></td></tr>
            ))}</tbody>
          </table>
        </div>
        <h2>Core technologies</h2>
        <ul>{recruiter.skills.map(([label, skills]) => <li className="mb-2" key={label}><b>{label}</b> · {skills}</li>)}</ul>
      </main>
    </>
  )
}
