import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight, Download, Keyboard, MapPin } from 'lucide-react'
import { ContactDial } from '@/components/contact-dial'
import { ContactForm } from '@/components/contact-form'
import { GithubRepos } from '@/components/github-repos'
import { Header } from '@/components/header'
import { HeroStarfield } from '@/components/hero-starfield'
import { PageLoading } from '@/components/page-loading'
import { ProjectBackdrop } from '@/components/project-backdrop'
import { ProjectGallery } from '@/components/project-gallery'
import { Reveal } from '@/components/reveal'
import { SkillKeypad } from '@/components/skill-keypad'
import { TestPlanner } from '@/components/test-planner'
import { certifications, education, experiences, notes, site, workSteps } from '@/lib/content'

export default function Home() {
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    email: site.email,
    sameAs: [site.github, site.linkedin],
    jobTitle: 'Project Coordination, Business Analysis, AI & Software Engineering',
    alumniOf: { '@type': 'CollegeOrUniversity', name: education.school },
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <Header />
      <PageLoading />
      <main id="main-content">
        <section className="hero" aria-labelledby="intro-title">
          <HeroStarfield />
          <div className="container hero-stack">
            <Reveal className="hero-intro">
              <h1 id="intro-title" className="display">{site.name}</h1>
              <p className="hero-role">AI &amp; software engineering</p>
            </Reveal>
            <Reveal delay={.1} className="hero-visual">
              <div className="hero-orbit" aria-hidden="true" />
              <figure className="portrait-frame">
                <div className="portrait-image">
                  <Image src="/ansh-raj-portrait.jpg" alt="Portrait of Ansh Raj" fill priority sizes="(max-width: 620px) 160px, 238px" className="portrait-photo" />
                </div>
              </figure>
            </Reveal>
            <Reveal className="hero-details">
              <p className="hero-copy">I build full-stack apps and local AI integrations, and turn stakeholder requirements into workflows teams can implement and test.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#projects">Explore projects <ArrowDown size={17} aria-hidden="true" /></a>
                <a className="button" href="#skills">Explore skills <Keyboard size={17} aria-hidden="true" /></a>
                <a className="button" href="/Ansh-Raj-Resume.pdf" download>Download résumé <Download size={16} aria-hidden="true" /></a>
              </div>
              <div className="hero-meta">
                <span className="availability"><span aria-hidden="true" /> Open to opportunities</span>
                <span><MapPin size={13} aria-hidden="true" /> {site.location}</span>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="projects" className="section selected-work" aria-labelledby="projects-title">
          <div className="container">
            <div className="projects-intro">
              <ProjectBackdrop />
              <div className="section-heading projects-heading">
                <h2 id="projects-title" className="display">Projects</h2>
                <p>Full-stack development · Local AI · Machine learning</p>
              </div>
            </div>
            <ProjectGallery />
          </div>
        </section>

        <section id="about" className="section border-t border-line" aria-labelledby="about-title">
          <div className="container split">
            <Reveal className="section-heading">
              <span className="eyebrow">About me</span>
              <h2 id="about-title" className="display">From requirements to working software.</h2>
            </Reveal>
            <Reveal delay={.08} className="about-body">
              <p className="about-lead">I’m a computer science graduate with experience in AI engineering, full-stack development, CRM systems, and workflow automation.</p>
              <p>I gather stakeholder requirements, turn them into development tasks, and document scope, process flows, and progress for developers and business teams.</p>
              <div className="fact-row"><span>Education</span><b>{education.degree} · {education.period}<br />{education.school} · {education.cgpa} CGPA</b></div>
            </Reveal>
          </div>
        </section>

        <section id="experience" className="section border-t border-line" aria-labelledby="experience-title">
          <div className="container split">
            <Reveal className="section-heading">
              <h2 id="experience-title" className="display">Experience</h2>
              <p>AI workflows, full-stack features, CRM systems, and automation.</p>
            </Reveal>
            <ol className="timeline">
              {experiences.map((experience, index) => (
                <li key={experience.company} className="timeline-item">
                  <Reveal delay={index * .08}>
                    <p className="timeline-period">{experience.period} <span>·</span> {experience.company}</p>
                    <div className="timeline-content">
                      <h3>{experience.role}</h3>
                      <ul>{experience.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="skills" className="section border-t border-line" aria-labelledby="skills-title">
          <div className="container">
            <Reveal className="section-heading"><h2 id="skills-title" className="display">Explore by skill</h2></Reveal>
            <SkillKeypad />
          </div>
        </section>

        <section id="how-i-work" className="section border-t border-line" aria-labelledby="work-title">
          <div className="container">
            <Reveal className="section-heading"><h2 id="work-title" className="display">How I work</h2></Reveal>
            <div className="work-grid">
              {workSteps.map(([number, title, copy], index) => (
                <Reveal key={number} delay={index * .07} className="work-step">
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="lab" className="section border-t border-line" aria-labelledby="lab-title">
          <div className="container">
            <Reveal className="section-heading">
              <span className="eyebrow">Engineering lab</span>
              <h2 id="lab-title" className="display">Plan a regression suite</h2>
              <p>Set a time budget. Dynamic programming picks the checks with the most coverage points using sample durations and scores.</p>
            </Reveal>
            <TestPlanner />
          </div>
        </section>

        <section id="certifications" className="section border-t border-line" aria-labelledby="certifications-title">
          <div className="container">
            <Reveal className="section-heading"><h2 id="certifications-title" className="display">Certifications</h2></Reveal>
            <ul className="cert-list">{certifications.map((certificate) => <li key={certificate}>{certificate}</li>)}</ul>
          </div>
        </section>

        <section id="github" className="section border-t border-line" aria-labelledby="github-title">
          <div className="container">
            <Reveal className="section-heading">
              <h2 id="github-title" className="display">Recent GitHub work</h2>
            </Reveal>
            <GithubRepos />
          </div>
        </section>

        <section id="notes" className="section border-t border-line" aria-labelledby="notes-title">
          <div className="container split">
            <Reveal className="section-heading">
              <h2 id="notes-title" className="display">Engineering notes</h2>
              <Link className="card-link" href="/notes">View all notes <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </Reveal>
            <div className="notes-grid">
              {notes.map((note, index) => (
                <Reveal key={note.slug} delay={index * .09}>
                  <Link className="note-card" href={`/notes/${note.slug}`}>
                    <small>{note.date}</small>
                    <h3>{note.title}</h3>
                    <p>{note.summary}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section border-t border-line" aria-labelledby="contact-title">
          <div className="container">
            <Reveal className="contact-panel">
              <div>
                <h2 id="contact-title" className="display">Let’s talk.</h2>
                <p>I’m open to opportunities in AI and software engineering, business analysis, and project coordination.</p>
                <ContactDial />
              </div>
              <div className="contact-compose">
                <h3>Send me a message</h3>
                <ContactForm useFormSubmit={process.env.CONTACT_EMAIL_PROVIDER === 'formsubmit'} />
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <div className="footer-links">
            <Link href="/resume">Printable résumé</Link>
            <a href={site.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
