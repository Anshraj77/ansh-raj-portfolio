import Link from 'next/link'
import { ArrowUpRight, Briefcase, CalendarDays, Cpu, Download, MapPin, Sparkles } from 'lucide-react'
import { AuraMeter } from '@/components/aura-meter'
import { ClashSlider } from '@/components/clash-slider'
import { ContactDial } from '@/components/contact-dial'
import { ContactForm } from '@/components/contact-form'
import { DotBloom } from '@/components/dot-bloom'
import { ElementSwitcher } from '@/components/element-switcher'
import { GithubRepos } from '@/components/github-repos'
import { Header } from '@/components/header'
import { HeroStarfield } from '@/components/hero-starfield'
import { HeroFocusLines, RoleTicker } from '@/components/kinetic-hero'
import { LivePortrait } from '@/components/live-portrait'
import { PageLoading } from '@/components/page-loading'
import { ProjectGallery } from '@/components/project-gallery'
import { Recommendations } from '@/components/recommendations'
import { Reveal } from '@/components/reveal'
import { SkillKeypad } from '@/components/skill-keypad'
import { SplatDiorama } from '@/components/splat-diorama'
import { WorkExplorer } from '@/components/work-explorer'
import { certifications, education, experiences, notes, now, site, workSteps } from '@/lib/content'

export const revalidate = 3600

const MARQUEE_ITEMS = [
  'NOVAPRYX LIVE',
  'LANGGRAPH + CELERY',
  'FASTAPI + POSTGRESQL RLS',
  'NEXT.JS + TYPESCRIPT',
  'LOCAL LLMS (OLLAMA)',
  'WEBGL2 + SAKUGA VFX',
  'YOLOV8 + OPENCV',
  'OPEN FOR HIRE & CLIENT BUILDS',
]

export default function Home() {
  const proof = [
    { value: String(experiences.length), label: 'Engineering internships', href: '#experience' },
    { value: '~20%', label: 'API response-time speedup', href: '#experience' },
    { value: '1,097', label: 'CT images benchmarked', href: '/projects/lung-cancer-detection#results-title' },
    { value: education.cgpa, label: 'B.Tech CSE (ML) CGPA', href: '#about' },
  ]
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
    <div className="site-shell home-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      <Header />
      <PageLoading />
      <main id="main-content">
        <section className="hero hero-bento" aria-labelledby="intro-title">
          <HeroStarfield />
          <div className="container hero-bento-grid">
            <Reveal className="hero-bento-main">
              <div className="hero-kicker">
                <span className="availability"><span aria-hidden="true" /> OPEN TO AI/ML ROLES &amp; CLIENT BUILDS</span>
                <span className="hero-loc"><MapPin size={13} aria-hidden="true" /> {site.location}</span>
              </div>
              <h1 id="intro-title" className="display hero-cyber-title">{site.name}</h1>
              <RoleTicker />
              <p className="hero-copy">{site.intro}</p>
              <div className="hero-actions">
                <a className="button button-primary unleash-cta" href="#contact">
                  <span>Hire / Work Together</span>
                  <Briefcase size={16} aria-hidden="true" />
                </a>
                <a className="button" href="/resume/download" download>
                  Download CV (PDF) <Download size={16} aria-hidden="true" />
                </a>
                <a className="button" href={site.bookingUrl.startsWith('https://') ? site.bookingUrl : '#contact'}>
                  Book 15-min Call <CalendarDays size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="hero-element-row">
                <span className="hero-element-hint"><Sparkles size={12} aria-hidden="true" /> Studio Palette:</span>
                <ElementSwitcher />
              </div>
            </Reveal>

            <div className="hero-bento-side">
              <Reveal delay={0.08} className="hero-bento-portrait">
                <HeroFocusLines />
                <div className="hero-orbit" aria-hidden="true" />
                <LivePortrait />
                <span className="hero-status-pill"><span aria-hidden="true" /> Interactive VFX Studio</span>
              </Reveal>
              <div className="hero-bento-tiles">
                <Link className="hero-mini-tile" href="/projects/novapryx">
                  <span className="hero-mini-tag"><Cpu size={12} aria-hidden="true" /> FEATURED</span>
                  <b>NovaPryx</b>
                  <span>LangGraph + FastAPI + RLS</span>
                </Link>
                <Link className="hero-mini-tile" href="#projects">
                  <span className="hero-mini-tag"><Sparkles size={12} aria-hidden="true" /> SHOWCASE</span>
                  <b>7 Live Builds</b>
                  <span>Scroll rotating wheel ↓</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <div className="sakuga-marquee" aria-hidden="true">
          <div className="sakuga-marquee-track">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span key={`${item}-${i}`} className="sakuga-marquee-item">
                <b>◆</b> {item}
              </span>
            ))}
          </div>
        </div>

        <section className="section readiness-section" aria-label="Engineering readiness and proof">
          <div className="container">
            <ul className="proof-grid" aria-label="Engineering evidence">
              {proof.map(({ value, label, href }, i) => (
                <li key={label}>
                  <Link className="proof-card" href={href}>
                    <span className="proof-index">0{i + 1}</span>
                    <b>{value}</b>
                    <span>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <AuraMeter />
          </div>
        </section>

        <section id="projects" className="section selected-work border-t border-line" aria-labelledby="projects-title">
          <div className="container">
            <div className="section-heading projects-heading-studio">
              <span className="eyebrow">Scroll-Driven Orbital Showcase</span>
              <h2 id="projects-title" className="display">Rotating Projects</h2>
              <p>Scroll down to rotate the wheel and inspect each build in 3D holographic parallax — or click any node to jump directly.</p>
            </div>
            <ProjectGallery />
          </div>
        </section>

        <section id="splat-stage" className="section splat-section border-t border-line" aria-labelledby="splat-title">
          <div className="container">
            <Reveal className="section-heading">
              <span className="eyebrow">WebGL2 Splat Diorama</span>
              <h2 id="splat-title" className="display">Sculpted in 3D space.</h2>
              <p>Code-sculpted Gaussian splats sorted back-to-front in real time. Drag or use arrow keys to orbit around each scene.</p>
            </Reveal>
            <SplatDiorama />
          </div>
        </section>

        <section id="about" className="section border-t border-line" aria-labelledby="about-title">
          <div className="container">
            <div className="split">
              <Reveal className="section-heading">
                <span className="eyebrow">About &amp; Focus Clash</span>
                <h2 id="about-title" className="display">From requirements to working software.</h2>
              </Reveal>
              <Reveal delay={0.08} className="about-body">
                <p className="about-lead">I build full-stack apps and applied AI features. In a <Link className="inline-link" href="/projects/whykart#outcome">WhyKart ranking test</Link>, three electronics views moved an electronics product to the top of the feed.</p>
                <p>My internships took me from connecting local language models to an Android app to building and testing CRM workflows.</p>
                <div className="fact-row"><span>Education</span><b>{education.degree} · {education.period}<br />{education.school} · {education.cgpa} CGPA</b></div>
              </Reveal>
            </div>
            <div className="mt-10">
              <ClashSlider />
            </div>
          </div>
        </section>

        <section id="experience" className="section border-t border-line" aria-labelledby="experience-title">
          <div className="container split">
            <Reveal className="section-heading">
              <span className="eyebrow">Track Record</span>
              <h2 id="experience-title" className="display">Experience</h2>
              <p>AI workflows, full-stack features, CRM systems, and automation.</p>
            </Reveal>
            <ol className="timeline">
              {experiences.map((experience, index) => (
                <li key={experience.company} className="timeline-item cel-card">
                  <Reveal delay={index * 0.08}>
                    <p className="timeline-period">EXP // 0{index + 1} · {experience.period} <span>·</span> {experience.company}</p>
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

        <section id="skills" className="section skills-stage border-t border-line" aria-labelledby="skills-title">
          <DotBloom />
          <div className="container">
            <Reveal className="section-heading"><h2 id="skills-title" className="display">Explore by skill</h2></Reveal>
            <SkillKeypad />
          </div>
        </section>

        <section id="how-i-work" className="section border-t border-line" aria-labelledby="work-title">
          <div className="container">
            <Reveal className="section-heading">
              <span className="eyebrow">Execution Protocol</span>
              <h2 id="work-title" className="display">How I work</h2>
            </Reveal>
            <div className="work-grid">
              {workSteps.map(([number, title, copy], index) => (
                <Reveal key={number} delay={index * 0.07} className="work-step">
                  <span className="work-step-num">STEP // {number}</span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <span id="lab" className="section-anchor" aria-hidden="true" />
        <section id="capabilities" className="section capabilities border-t border-line" aria-labelledby="capabilities-title">
          <div className="container">
            <Reveal className="section-heading">
              <span className="eyebrow">Interactive Explorer</span>
              <h2 id="capabilities-title" className="display">Where I can help</h2>
              <p>Choose an area to see how I’d approach it and where I’ve done similar work.</p>
            </Reveal>
            <WorkExplorer />
          </div>
        </section>

        <section id="certifications" className="section border-t border-line" aria-labelledby="certifications-title">
          <div className="container">
            <Reveal className="section-heading">
              <span className="eyebrow">Credentials</span>
              <h2 id="certifications-title" className="display">Certifications</h2>
            </Reveal>
            <ul className="cert-list">
              {certifications.map(({ title, issuer, year, verifyUrl }, idx) => (
                <li key={title} className="cel-card">
                  <span className="cert-tag">CERT // 0{idx + 1}</span>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm text-muted">{issuer} · {year}</p>
                  {verifyUrl.startsWith('https://') ? <a className="inline-link text-sm" href={verifyUrl}>Verify credential</a> : <p className="text-sm text-muted">{verifyUrl}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Recommendations />
        <section id="now" className="section border-t border-line" aria-labelledby="now-title">
          <div className="container split">
            <div className="section-heading">
              <span className="eyebrow">Current Status</span>
              <h2 id="now-title" className="display">Now</h2>
            </div>
            <dl>
              <div className="fact-row"><dt>Currently building</dt><dd>{now.building}</dd></div>
              <div className="fact-row"><dt>Currently learning</dt><dd>{now.learning}</dd></div>
              <div className="fact-row"><dt>Open to work</dt><dd>{now.work}</dd></div>
            </dl>
          </div>
        </section>

        <section id="github" className="section border-t border-line" aria-labelledby="github-title">
          <div className="container">
            <Reveal className="section-heading">
              <span className="eyebrow">Open Source</span>
              <h2 id="github-title" className="display">Recent GitHub work</h2>
            </Reveal>
            <GithubRepos />
          </div>
        </section>

        <section id="notes" className="section border-t border-line" aria-labelledby="notes-title">
          <div className="container split">
            <Reveal className="section-heading">
              <span className="eyebrow">Field Notes</span>
              <h2 id="notes-title" className="display">Engineering notes</h2>
              <Link className="card-link" href="/notes">View all notes <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </Reveal>
            <div className="notes-grid">
              {notes.map((note, index) => (
                <Reveal key={note.slug} delay={index * 0.09}>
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
                <span className="readiness-badge"><span aria-hidden="true" /> Available for hire &amp; consulting</span>
                <h2 id="contact-title" className="display">Let’s talk.</h2>
                <p>Looking for an AI/ML engineer or full-stack builder for your team or next product launch? Send an inquiry or copy my direct contact below.</p>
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
            <Link href="/hire">Hire me</Link>
            <Link href="/resume" prefetch={false}>Printable résumé</Link>
            <a href={site.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
