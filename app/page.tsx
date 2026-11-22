import Link from 'next/link'
import { ArrowDown, ArrowUpRight, Download, Github, Linkedin, Mail, Phone } from 'lucide-react'
import { ContactForm, CopyEmailButton } from '@/components/contact-form'
import { GithubRepos } from '@/components/github-repos'
import { Header } from '@/components/header'
import { PortfolioChat } from '@/components/portfolio-chat'
import { ProjectGallery } from '@/components/project-gallery'
import { Reveal } from '@/components/reveal'
import { certifications, experiences, notes, site, skills, workSteps } from '@/lib/content'

export default function Home() {
  const personSchema = {
    '@context': 'https://schema.org', '@type': 'Person', name: site.name, url: site.url,
    email: site.email, sameAs: [site.github, site.linkedin],
    jobTitle: 'Project Coordination, Business Analysis, AI & Software Engineering',
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Centurion University of Technology and Management, Bhubaneswar' },
  }
  return <div className="site-shell">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
    <Header />
    <main>
      <section className="hero" aria-labelledby="intro-title">
        <div className="container hero-grid">
          <Reveal>
            <div className="availability"><i /> Open to opportunities</div>
            <h1 id="intro-title" className="display">Turning stakeholder needs into <span className="accent">clear plans</span> and working software.</h1>
            <p className="hero-copy">I’m Ansh Raj — focused on project coordination, business analysis, and AI & software engineering. I bring structure to the path from requirement to release.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">View projects <ArrowDown size={16} /></a>
              <a className="button" href="/Ansh-Raj-Resume.pdf" download>Download resume <Download size={16} /></a>
              <a className="button" href="#contact">Contact <Mail size={16} /></a>
            </div>
          </Reveal>
          <Reveal delay={.15} className="hero-aside">
            <div className="folio-kicker"><span className="pulse-dot" /> Available for meaningful work</div>
            <div className="signal-orbit" aria-hidden="true"><div className="signal-core">AR</div><span className="orbit-label label-one">ANALYSE</span><span className="orbit-label label-two">BUILD</span><span className="orbit-label label-three">ALIGN</span></div>
            <strong>Clear thinking. Useful systems.</strong>
            <p>From workflow mapping and task tracking to local LLM integration and testing.</p>
            <ul className="mini-list"><li><span>Based in</span> Bengaluru, India</li><li><span>Education</span> B.Tech CSE (ML)</li><li><span>CGPA</span> 8.53</li></ul>
          </Reveal>
        </div>
      </section>

      <section id="about" className="section" aria-labelledby="about-title">
        <div className="container split">
          <Reveal><div className="section-heading"><span className="eyebrow">About me</span><h2 id="about-title" className="display">A bridge between people, process and product.</h2></div></Reveal>
          <Reveal delay={.08}><div className="about-body"><p className="about-lead">I’m a CS graduate with experience across AI engineering, full-stack development, CRM systems and workflow automation.</p><p>I gather stakeholder requirements, turn them into technical requirements and tasks, keep progress visible, and document scope, process flows and status for both developers and business teams.</p><div className="fact-row"><span>Education</span><b>B.Tech CSE (Machine Learning), 2022–2026<br />Centurion University of Technology and Management, Bhubaneswar</b></div><div className="fact-row"><span>Working style</span><b>Clear documentation, practical collaboration and thoughtful follow-through.</b></div></div></Reveal>
        </div>
      </section>

      <section id="experience" className="section border-y border-line" aria-labelledby="experience-title">
        <div className="container"><Reveal><div className="section-heading"><span className="eyebrow">Experience</span><h2 id="experience-title" className="display">I make the work easier to understand and move forward.</h2><p>Internship experience across AI workflows, full-stack features, CRM systems and automation.</p></div></Reveal><ol className="timeline">{experiences.map((experience, index) => <Reveal key={experience.company} delay={index * .1}><li className="timeline-item"><div className="timeline-period">{experience.period}</div><div className="timeline-content"><h3>{experience.role} <span>·</span> {experience.company}</h3><ul>{experience.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></div></li></Reveal>)}</ol></div>
      </section>

      <section id="projects" className="section" aria-labelledby="projects-title">
        <div className="container"><Reveal><div className="section-heading"><span className="eyebrow">Selected work</span><h2 id="projects-title" className="display">Projects with the process shown.</h2><p>Each case study pairs the technical work with the thinking, flow and documentation behind it.</p></div></Reveal><ProjectGallery /></div>
      </section>

      <section id="how-i-work" className="section border-y border-line" aria-labelledby="work-title">
        <div className="container"><Reveal><div className="section-heading"><span className="eyebrow">How I work</span><h2 id="work-title" className="display">A simple path from input to action.</h2></div></Reveal><div className="work-grid">{workSteps.map(([number, title, copy], index) => <Reveal key={number} delay={index * .07} className="work-step"><span className="step-number">{number}</span><h3>{title}</h3><p>{copy}</p></Reveal>)}</div></div>
      </section>

      <section id="skills" className="section" aria-labelledby="skills-title">
        <div className="container"><Reveal><div className="section-heading"><span className="eyebrow">Skills</span><h2 id="skills-title" className="display">A practical toolkit for moving work forward.</h2><p>Cloud and DevOps items marked foundational or conceptual reflect my current level.</p></div></Reveal><div className="skill-grid">{skills.map((skill, index) => <Reveal key={skill.name} delay={index * .04} className="skill-card"><h3>{skill.name}</h3><div className="skill-list">{skill.items.map((item) => <span key={item}>{item}</span>)}</div></Reveal>)}</div></div>
      </section>

      <section id="certifications" className="section border-y border-line" aria-labelledby="certifications-title">
        <div className="container"><Reveal><div className="section-heading"><span className="eyebrow">Certifications</span><h2 id="certifications-title" className="display">Learning that supports the work.</h2></div></Reveal><ul className="cert-list">{certifications.map((certificate, index) => <Reveal key={certificate} delay={index * .07}><li>{certificate}</li></Reveal>)}</ul></div>
      </section>

      <section id="github" className="section" aria-labelledby="github-title">
        <div className="container"><Reveal><div className="section-heading"><span className="eyebrow">GitHub</span><h2 id="github-title" className="display">Recent work, directly from GitHub.</h2><p>Pinned repositories appear with a GitHub token; otherwise the live public repository feed is used.</p></div></Reveal><GithubRepos /></div>
      </section>

      <section id="notes" className="section border-y border-line" aria-labelledby="notes-title">
        <div className="container split"><Reveal><div className="section-heading"><span className="eyebrow">Notes</span><h2 id="notes-title" className="display">Small notes from the work.</h2><p>Concise reflections on approaches I have actually used.</p><Link className="card-link" href="/notes">View all notes <ArrowUpRight size={16} /></Link></div></Reveal><div className="notes-grid">{notes.map((note, index) => <Reveal key={note.slug} delay={index * .09}><Link className="note-card" href={`/notes/${note.slug}`}><small>{note.date}</small><h2>{note.title}</h2><p>{note.summary}</p></Link></Reveal>)}</div></div>
      </section>

      <section id="contact" className="section" aria-labelledby="contact-title"><div className="container"><Reveal className="contact-panel"><div><span className="eyebrow">Contact</span><h2 id="contact-title" className="display">Let’s make the next step clear.</h2><p>I’m open to opportunities in project coordination, business analysis, and AI & software engineering.</p><div className="contact-methods"><a href={`mailto:${site.email}`}><Mail size={15} /> {site.email}</a><a href={`tel:${site.phone.replace(/-/g, '')}`}><Phone size={15} /> {site.phone}</a><a href={site.linkedin} target="_blank" rel="noreferrer"><Linkedin size={15} /> LinkedIn</a><a href={site.github} target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a></div><div className="mt-5"><CopyEmailButton /></div></div><ContactForm /></Reveal></div></section>
    </main>
    <footer className="footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} Ansh Raj. Built with care and clear intent.</span><div className="footer-links"><Link href="/resume">Printable resume</Link><a href={site.github} target="_blank" rel="noreferrer">GitHub</a><a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div></div></footer>
    <PortfolioChat />
  </div>
}
