import Image from 'next/image'
import Link from 'next/link'
import { Download, Github, Linkedin, Mail, MapPin, Phone, Sparkles } from 'lucide-react'
import { ContactForm, CopyEmailButton } from '@/components/contact-form'
import { GithubRepos } from '@/components/github-repos'
import { Header } from '@/components/header'
import { ChatButton, ChatQuestions } from '@/components/portfolio-chat'
import { ProjectGallery } from '@/components/project-gallery'
import { Reveal } from '@/components/reveal'
import { certifications, education, experiences, notes, site, skills, workSteps } from '@/lib/content'

export default function Home() {
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    email: site.email,
    sameAs: [site.github, site.linkedin],
    jobTitle: site.title,
    alumniOf: { '@type': 'CollegeOrUniversity', name: education.school },
  }

  return (
    <div className="site-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <Header />
      <main id="main-content">
        <section className="hero container" aria-labelledby="intro-title">
          <div className="hero-copy">
            <div className="availability hero-entry"><span /> Open to opportunities</div>
            <p className="hero-intro hero-entry">Hi, I’m Ansh Raj.</p>
            <h1 id="intro-title" className="display hero-entry">I turn ideas into <span>working systems.</span></h1>
            <p className="hero-description hero-entry">I build AI and software, from connecting local language models to Android apps to translating stakeholder needs into tools teams can use.</p>
            <div className="hero-actions hero-entry">
              <a className="button button-primary" href="#projects">Explore my work</a>
              <ChatButton className="button"><Sparkles size={17} aria-hidden="true" /> Ask my AI</ChatButton>
            </div>
            <ul className="hero-links hero-entry" aria-label="Social and résumé links">
              <li><a href={site.github} target="_blank" rel="noreferrer"><Github size={17} aria-hidden="true" /> GitHub</a></li>
              <li><a href={site.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} aria-hidden="true" /> LinkedIn</a></li>
              <li><a href="/Ansh-Raj-Resume.pdf" download><Download size={16} aria-hidden="true" /> Résumé</a></li>
            </ul>
          </div>
          <div className="hero-visual">
            <Image src="/hero-ribbon.webp" alt="" fill priority sizes="(max-width: 860px) 94vw, (max-width: 1320px) 47vw, 630px" className="hero-art" />
            <div className="hero-profile">
              <Image src="/ansh-raj-portrait.jpg" alt="" width={48} height={48} className="profile-photo" />
              <div><strong>{site.name}</strong><span><MapPin size={13} aria-hidden="true" /> {site.location}</span></div>
            </div>
          </div>
        </section>

        <section id="projects" className="section work-section" aria-labelledby="projects-title">
          <div className="container">
            <ProjectGallery />
          </div>
        </section>

        <section className="assistant-section" aria-labelledby="assistant-title">
          <div className="container">
            <Reveal className="assistant-panel">
              <div>
                <span className="eyebrow"><Sparkles size={16} aria-hidden="true" /> Portfolio assistant</span>
                <h2 id="assistant-title" className="display">Curious about my work?</h2>
                <p>Ask about a project, a technical decision, or what I could bring to your team.</p>
                <ChatButton className="button assistant-button">Start a conversation</ChatButton>
              </div>
              <ChatQuestions />
            </Reveal>
          </div>
        </section>

        <section id="experience" className="section" aria-labelledby="experience-title">
          <div className="container split">
            <Reveal className="section-heading">
              <span className="eyebrow">Experience</span>
              <h2 id="experience-title" className="display">Where I’ve worked.</h2>
              <p>AI integration, CRM features, and the workflows that connect them.</p>
            </Reveal>
            <ol className="timeline">
              {experiences.map((experience, index) => (
                <li key={experience.company}>
                  <Reveal className="timeline-item" delay={index * .07}>
                    <span className="timeline-period">{experience.period}</span>
                    <h3>{experience.company}</h3>
                    <p className="timeline-role">{experience.role}</p>
                    <ul>{experience.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about" className="section tint-section" aria-labelledby="about-title">
          <div className="container">
            <div className="split">
              <Reveal className="section-heading">
                <span className="eyebrow">About me</span>
                <h2 id="about-title" className="display">From requirements to release.</h2>
              </Reveal>
              <Reveal className="about-body" delay={.07}>
                <p>I’m a computer science graduate with experience in AI engineering, full-stack development, and workflow automation. I turn stakeholder feedback into requirements, build and test against them, and document decisions so the next person has the context they need.</p>
                <div className="fact-row">
                  <span>Education</span>
                  <div><strong>{education.degree}</strong><br />{education.school}<br />{education.period} · CGPA {education.cgpa}</div>
                </div>
              </Reveal>
            </div>
            <div id="how-i-work" className="work-grid" aria-label="How I work">
              {workSteps.map(([number, title, copy], index) => <Reveal key={title} delay={index * .05} className="work-step"><span>{number}</span><h3>{title}</h3><p>{copy}</p></Reveal>)}
            </div>
          </div>
        </section>

        <section id="skills" className="section" aria-labelledby="skills-title">
          <div className="container">
            <Reveal className="section-heading"><span className="eyebrow">Skills & certifications</span><h2 id="skills-title" className="display">My toolkit.</h2></Reveal>
            <div className="skill-grid">{skills.map((skill, index) => (
              <Reveal key={skill.name} delay={index % 3 * .05} className="skill-card">
                <h3>{skill.name}</h3><div className="skill-list">{skill.items.map((item) => <span key={item}>{item}</span>)}</div>
              </Reveal>
            ))}</div>
            <div id="certifications" className="certifications">
              <h3>Certifications</h3>
              <ul className="cert-list">{certifications.map((certificate) => <li key={certificate}>{certificate}</li>)}</ul>
            </div>
          </div>
        </section>

        <section id="notes" className="section tint-section" aria-labelledby="notes-title">
          <div className="container split">
            <Reveal className="section-heading">
              <span className="eyebrow">Notes</span><h2 id="notes-title" className="display">Lessons from the work.</h2>
              <Link className="button" href="/notes">All notes</Link>
            </Reveal>
            <div className="notes-grid">
              {notes.map((note, index) => <Reveal key={note.slug} delay={index * .07}>
                <Link className="note-card" href={`/notes/${note.slug}`}><small>{note.date}</small><h3>{note.title}</h3><p>{note.summary}</p></Link>
              </Reveal>)}
            </div>
          </div>
        </section>

        <section id="github" className="section" aria-labelledby="github-title">
          <div className="container">
            <Reveal className="section-heading"><span className="eyebrow">GitHub</span><h2 id="github-title" className="display">Public repositories.</h2></Reveal>
            <GithubRepos />
          </div>
        </section>

        <section id="contact" className="section contact-section" aria-labelledby="contact-title">
          <div className="container">
            <Reveal className="contact-panel">
              <div>
                <span className="eyebrow">Contact</span>
                <h2 id="contact-title" className="display">Let’s work together.</h2>
                <p>I’m open to opportunities in AI, software engineering, business analysis, and project coordination.</p>
                <div className="contact-methods">
                  <a href={`mailto:${site.email}`}><Mail size={16} aria-hidden="true" /> {site.email}</a>
                  <a href={`tel:${site.phone.replace(/-/g, '')}`}><Phone size={16} aria-hidden="true" /> {site.phone}</a>
                </div>
                <div className="mt-5"><CopyEmailButton /></div>
              </div>
              <ContactForm />
            </Reveal>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <div className="footer-links">
            <Link href="/resume">Résumé</Link><a href={site.github} target="_blank" rel="noreferrer">GitHub</a><a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
