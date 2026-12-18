import { certifications, education, experiences, helmetDetection, notes, projects, site, skills, workSteps } from './content'
import type { ChatReply } from './chat-shared'

export const portfolioContext = JSON.stringify({
  name: site.name,
  focus: site.title,
  location: site.location,
  contact: { email: site.email, github: site.github, linkedin: site.linkedin },
  education,
  projects,
  helmetDetection,
  experiences,
  skills,
  notes,
  certifications,
  workSteps: workSteps.map(([, title, detail]) => ({ title, detail })),
})

export function portfolioGuide(question: string): ChatReply {
  const text = question.trim().toLowerCase()
  const [robotics, fixify] = experiences
  const careconnect = projects.find(({ slug }) => slug === 'careconnect-ai')
  const lungStudy = projects.find(({ slug }) => slug === 'lung-cancer-detection')
  const poseAnalysis = projects.find(({ slug }) => slug === 'pose-based-exercise-analysis')
  const whykart = projects.find(({ slug }) => slug === 'whykart')

  function reply(answer: string, label: string, href: string): ChatReply {
    return { answer, mode: 'guide', source: { label, href } }
  }

  if (/^(?:hi|hello|hey)(?:\s+there)?[!.? ]*$/.test(text)) {
    return { mode: 'guide', answer: 'Hi! What would you like to know about Ansh? You can ask about his projects, experience, or skills.' }
  }
  if (/^(?:thanks|thank you|thanks a lot)[!. ]*$/.test(text)) {
    return { mode: 'guide', answer: 'You’re welcome! Feel free to ask another question about Ansh’s work.' }
  }

  if (/intuitive|robotics/.test(text)) {
    return reply(`Ansh was an ${robotics.role} at ${robotics.company} (${robotics.period}). ${robotics.bullets.slice(0, 2).join(' ')}`, 'Read experience', '/#experience')
  }
  if (/fixify|vendor|crm/.test(text)) {
    return reply(`Ansh was a ${fixify.role} at ${fixify.company} (${fixify.period}). ${fixify.bullets.slice(0, 2).join(' ')}`, 'Read experience', '/#experience')
  }
  if (whykart && /why[\s-]?[kc]art|y[\s-]?cart|e[\s-]?commerce|storefront/.test(text)) {
    if (whykart.liveUrl && /\b(live|demo|try|link)\b/.test(text)) {
      return reply(whykart.summary, 'Open the live WhyKart demo', whykart.liveUrl)
    }
    return reply(whykart.summary, 'Read the WhyKart case study', `/projects/${whykart.slug}`)
  }
  if (careconnect && /careconnect|ollama|\bllms?\b|healthcare/.test(text)) {
    return reply(`${careconnect.summary} ${careconnect.role.replace(/^I contributed/, 'Ansh contributed')}`, 'Open CareConnect AI', `/projects/${careconnect.slug}`)
  }
  if (lungStudy && /lung|cancer|\bct scan/.test(text)) {
    return reply(`${lungStudy.summary} ${lungStudy.outcome}`, 'Read the model results', `/projects/${lungStudy.slug}#results-title`)
  }
  if (/helmet|motorcycl|yolov8/.test(text)) {
    return reply(helmetDetection.summary, `See ${helmetDetection.title}`, `/projects/${helmetDetection.slug}`)
  }
  if (poseAnalysis && /pose|exercise|squat/.test(text)) {
    return reply(poseAnalysis.summary, 'Read the pose analysis case study', `/projects/${poseAnalysis.slug}`)
  }
  if (/skill|stack|language|technolog/.test(text)) {
    const toolkit = skills.filter(({ name }) => ['Programming', 'Development', 'AI & automation'].includes(name))
    return reply(toolkit.map(({ name, items }) => `${name} — ${items.join(', ')}.`).join('\n\n'), 'See all skills', '/#skills')
  }
  if (/educat|universit|cgpa|degree|college/.test(text)) {
    return reply(`${education.degree}, ${education.period}, from ${education.school}. CGPA ${education.cgpa}.`, 'View résumé', '/resume')
  }
  if (/contact|email|hire|linkedin|availab|reach/.test(text)) {
    return reply(`Ansh is open to opportunities in AI engineering, software development, business analysis and project coordination. You can reach him at ${site.email}.`, 'Get in touch', '/#contact')
  }
  if (/experience|intern/.test(text)) {
    return reply(experiences.map(({ role, company, period }) => `${role} at ${company} (${period})`).join('\n'), 'Read experience', '/#experience')
  }
  if (/project|built|build|portfolio/.test(text)) {
    return reply(projects.map(({ title, summary }) => `${title} — ${summary}`).join('\n\n'), 'Explore projects', '/#projects')
  }
  return reply('I can help with questions about Ansh’s work. Try asking what he built at Intuitive Robotics, how CareConnect AI works, or how to get in touch.', 'Browse the portfolio', '/')
}
