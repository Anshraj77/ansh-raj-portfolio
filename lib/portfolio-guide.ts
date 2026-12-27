import { education, experiences, helmetDetection, notes, now, projects, recruiter, site, skills } from './content'
import type { ChatReply } from './chat-shared'

export const evidence = [
  ...projects.map((project) => ({
    id: project.slug,
    label: project.title,
    href: `/projects/${project.slug}`,
    text: [project.summary, project.outcome].filter((item) => !item.includes('{{TODO')).join(' '),
  })),
  ...experiences.map(({ company, role, period, bullets }, index) => ({
    id: `experience-${index}`, label: company, href: '/#experience', text: `${role} at ${company} (${period}). ${bullets.join(' ')}`,
  })),
  ...notes.map(({ slug, title, summary, date }) => ({
    id: slug, label: title, href: `/notes/${slug}`, text: `${date === 'Draft' ? 'Draft note. ' : ''}${summary}`,
  })),
  { id: 'skills', label: 'Technical skills', href: '/#skills', text: recruiter.skills.map(([label, items]) => `${label} — ${items}.`).join(' ') },
  { id: 'education', label: 'Résumé', href: '/resume', text: `${education.degree}, ${education.period}, from ${education.school}. CGPA ${education.cgpa}.` },
  { id: 'recruiting', label: 'Hiring information', href: '/hire', text: `${now.work} ${recruiter.availability.startsWith('{{TODO') ? 'A joining date and notice period are not listed. Ask through the contact form.' : recruiter.availability}` },
]

export const unknownAnswer: ChatReply = {
  answer: 'That information is not listed on the portfolio. You can ask Ansh through the contact form.',
  mode: 'guide',
  sources: [{ label: 'Contact Ansh', href: '/#contact' }],
}

export function portfolioGuide(question: string): ChatReply {
  const text = question.trim().toLowerCase()
  const [robotics, fixify] = experiences
  const careconnect = projects.find(({ slug }) => slug === 'careconnect-ai')
  const lungStudy = projects.find(({ slug }) => slug === 'lung-cancer-detection')
  const novapryx = projects.find(({ slug }) => slug === 'novapryx')
  const poseAnalysis = projects.find(({ slug }) => slug === 'pose-based-exercise-analysis')
  const whykart = projects.find(({ slug }) => slug === 'whykart')

  function reply(answer: string, label: string, href: string): ChatReply {
    return { answer, mode: 'guide', sources: [{ label, href }] }
  }

  if (/^(?:hi|hello|hey)(?:\s+there)?[!.? ]*$/.test(text)) {
    return { mode: 'guide', answer: 'Hi! What would you like to know about Ansh? You can ask about his projects, experience, or skills.' }
  }
  if (/^(?:thanks|thank you|thanks a lot)[!. ]*$/.test(text)) {
    return { mode: 'guide', answer: 'You’re welcome! Feel free to ask another question about Ansh’s work.' }
  }
  if (/\b(?:availab\w*|join(?:ing)?|notice period|start date)\b/.test(text)) {
    return { answer: evidence.find(({ id }) => id === 'recruiting')!.text, mode: 'guide', sources: [{ label: 'Hiring information', href: '/hire' }, ...unknownAnswer.sources!] }
  }
  if (/\brag\b|retrieval.augmented/.test(text)) {
    return reply('CareConnect AI shows Ansh’s local LLM integration work with Ollama. A RAG implementation is not documented in that case study. Ask Ansh through the contact form about unlisted work.', 'CareConnect AI', '/projects/careconnect-ai')
  }
  if (/ruview|wifi.sens/.test(text)) {
    return reply('RuView is a WiFi-sensing platform with an Android app. Its implementation and evaluation details are pending.', 'RuView case study', '/projects/ruview')
  }

  if (/intuitive|robotics/.test(text)) {
    return reply(`Ansh was an ${robotics.role} at ${robotics.company} (${robotics.period}). ${robotics.bullets.slice(0, 2).join(' ')}`, 'Read experience', '/#experience')
  }
  if (/fixify|vendor|crm/.test(text)) {
    return reply(`Ansh was a ${fixify.role} at ${fixify.company} (${fixify.period}). ${fixify.bullets.slice(0, 2).join(' ')}`, 'Read experience', '/#experience')
  }
  if (novapryx && /novapryx|nova[\s-]?pryx|lead qualification|langgraph|celery/.test(text)) {
    if (novapryx.liveUrl && /\b(live|demo|try|link)\b/.test(text)) {
      return reply(novapryx.summary, 'Open live NovaPryx app', novapryx.liveUrl)
    }
    return reply(`${novapryx.summary} ${novapryx.outcome}`, 'Read the NovaPryx case study', `/projects/${novapryx.slug}`)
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
  return unknownAnswer
}
