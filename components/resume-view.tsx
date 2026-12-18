import Link from 'next/link'
import { ArrowLeft, Download } from 'lucide-react'
import { Header } from '@/components/header'
import { PrintResumeButton } from '@/components/print-resume'
import { ResumePrelude } from '@/components/resume-prelude'
import { certifications, education, experiences, projects, site } from '@/lib/content'

const versions = {
  engineering: {
    title: site.title,
    route: '/resume',
    pdf: '/Ansh-Raj-Resume.pdf',
    summary: 'Computer Science graduate with internship experience in full-stack development and local AI integration. Built and deployed WhyKart, an e-commerce demo with an explainable recommendation feed and shopper controls.',
    experience: experiences,
    projectList: projects,
    skills: [
      ['Languages', 'Python, Java, TypeScript, JavaScript, SQL'],
      ['Software', 'React, Node.js, Flask, REST APIs, PostgreSQL, Redis Streams, Docker'],
      ['Applied AI', 'Ollama, QLoRA, ML Kit Pose Detection, OpenCV, scikit-learn, TensorFlow'],
      ['Testing and automation', 'API testing, Jira, n8n, Python automation'],
    ],
  },
  businessAnalysis: {
    title: 'Business Analysis & Project Coordination',
    route: '/resume/business-analysis',
    pdf: '/Ansh-Raj-Business-Analysis-Resume.pdf',
    summary: 'Computer Science graduate with internship experience gathering requirements, mapping workflows and breaking down stakeholder feedback into development tasks. Used Jira to track priorities and issues, and worked with teams to test CRM and AI-assisted application workflows.',
    experience: [
      {
        ...experiences[0],
        bullets: [
          'Mapped inputs, validation checks, model calls and response states for an AI-assisted Android healthcare application.',
          'Evaluated four locally hosted language models against app requirements and worked with the team to test integrations.',
          'Documented process flows and technical handoffs for the healthcare application.',
        ],
      },
      {
        ...experiences[1],
        bullets: [
          experiences[1].bullets[1],
          'Used Jira to prioritise work and track issues, and tested API and CRM features before release.',
          'Contributed to an n8n and Python workflow that transferred application data into Excel and Google Sheets.',
          'Helped build CRM and vendor-management features supporting customer and vendor service workflows.',
        ],
      },
    ],
    projectList: projects.filter(({ slug }) => slug === 'whykart' || slug === 'careconnect-ai'),
    skills: [
      ['Business analysis', 'Requirements gathering, workflow analysis, process mapping, CRM workflows, technical documentation'],
      ['Project coordination', 'Jira, prioritisation, scope documentation, issue tracking, stakeholder communication'],
      ['Validation and reporting', 'API testing, workflow validation, Excel, Google Sheets, SQL, n8n'],
    ],
  },
}

export function ResumeView({ variant }: { variant: keyof typeof versions }) {
  const version = versions[variant]
  const alternate = variant === 'engineering' ? versions.businessAnalysis : versions.engineering

  return (
    <ResumePrelude pdf={version.pdf}>
      <Header />
      <main className="resume-main">
        <nav className="resume-actions no-print" aria-label="Résumé options">
          <Link className="button bg-paper" href="/"><ArrowLeft size={15} aria-hidden="true" /> Portfolio</Link>
          <Link className="button bg-paper" href={alternate.route}>View {alternate.title} CV</Link>
          <a className="button button-primary" href={version.pdf} download><Download size={15} aria-hidden="true" /> Download PDF</a>
          <PrintResumeButton />
        </nav>
        <article className="resume">
          <header>
            <h1 className="display">{site.name}</h1>
            <p className="resume-title">{version.title}</p>
            <p className="resume-contact">
              <a href={`mailto:${site.email}`}>{site.email}</a> · {site.phone} · <a href={site.url}>Portfolio</a> · <a href={site.github}>GitHub</a> · <a href={site.linkedin}>LinkedIn</a>
            </p>
          </header>
          <section>
            <h2>Professional summary</h2>
            <p>{version.summary}</p>
          </section>
          <section>
            <h2>Professional experience</h2>
            {version.experience.map((item) => (
              <div className="resume-entry" key={item.company}>
                <div className="resume-entry-heading">
                  <h3>{item.role} · {item.company}</h3>
                  <p>{item.period}</p>
                </div>
                <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
              </div>
            ))}
          </section>
          <section>
            <h2>Projects</h2>
            {version.projectList.map((project) => (
              <div className="resume-entry" key={project.slug}>
                <h3><a href={`${site.url}/projects/${project.slug}`}>{project.title}</a></h3>
                <p>
                  {project.resumeSummary ?? project.summary}
                  {project.liveUrl && <> <a href={project.liveUrl}>Live demo</a></>}
                  {project.github && <> {project.liveUrl && '· '}<a href={project.github}>Source code</a></>}
                </p>
              </div>
            ))}
          </section>
          <section>
            <h2>Skills</h2>
            {version.skills.map(([label, items]) => <p key={label}><b>{label}:</b> {items}</p>)}
          </section>
          <section>
            <h2>Education</h2>
            <h3>{education.degree}</h3>
            <p>{education.school} · {education.period} · CGPA {education.cgpa}</p>
          </section>
          <section>
            <h2>Certifications</h2>
            <ul>{certifications.map(({ title, issuer, year }) => <li key={title}>{issuer} · {title}{/^\d{4}$/.test(year) && ` (${year})`}</li>)}</ul>
          </section>
        </article>
      </main>
    </ResumePrelude>
  )
}
