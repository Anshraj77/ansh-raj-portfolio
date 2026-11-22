'use client'

import { MessageCircle, Send, X } from 'lucide-react'
import { FormEvent, useState } from 'react'

type Message = { role: 'assistant' | 'user'; text: string }

const welcome = 'Ask about my experience, projects, skills, education or how I work. I answer only from this portfolio.'

function answer(question: string) {
  const q = question.toLowerCase()
  if (/(experience|intern|fixify|intuitive)/.test(q)) return 'I interned as an AI Engineer at Intuitive Robotics (Apr–Sep 2026) and as a Full Stack Developer at Fixify (Jul–Sep 2025). At Fixify, I helped translate customer and vendor workflows into technical requirements and tasks.'
  if (/(careconnect|health|ollama|llm)/.test(q)) return 'CareConnect AI is an AI-powered healthcare app project. I contributed to locally hosted LLM integration through Ollama REST APIs, validation, response handling, process flows and technical documentation.'
  if (/(lung|cancer|machine learning|ml)/.test(q)) return 'My lung cancer detection project explored CT scan classification as Normal, Benign or Malignant. I used Python, OpenCV and Scikit-learn, comparing HOG + GLCM features with SVM, Random Forest, KNN and CNN approaches.'
  if (/(skill|stack|technology|tech)/.test(q)) return 'My skills include Python, Java, SQL, React.js, Node.js, Flask, REST APIs, LLMs, Ollama, QLoRA, Jira, requirement gathering, workflow analysis, process mapping and testing. AWS, Azure and CI/CD are foundational; Jenkins is conceptual.'
  if (/(education|degree|college|cgpa)/.test(q)) return 'I am completing a B.Tech in CSE (Machine Learning) at Centurion University of Technology and Management, Bhubaneswar (2022–2026), with a CGPA of 8.53.'
  if (/(work|process|approach|requirement)/.test(q)) return 'My working process is: gather requirements, document scope and flows, build and test, then track and report. I focus on making stakeholder needs clear enough for a team to act on.'
  if (/(contact|email|phone|hire)/.test(q)) return 'You can reach me at anshr8872@gmail.com or +91-8539996277. I am open to opportunities in project coordination, business analysis, and AI & software engineering.'
  return 'I can help with information that appears on this portfolio. Try asking about my experience, CareConnect AI, the lung cancer detection project, skills, education or how I work.'
}

export function PortfolioChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', text: welcome }])
  const [input, setInput] = useState('')
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const question = input.trim()
    if (!question) return
    setMessages((items) => [...items, { role: 'user', text: question }, { role: 'assistant', text: answer(question) }])
    setInput('')
  }
  return <>
    {open && <section className="chat-window" aria-label="Ask my portfolio">
      <div className="chat-heading"><div><h2>Ask my portfolio</h2><p>Answers are limited to this site.</p></div><button className="icon-button" aria-label="Close chat" onClick={() => setOpen(false)}><X size={15} /></button></div>
      <div className="chat-messages" aria-live="polite">{messages.map((message, index) => <div key={index} className={`message ${message.role === 'user' ? 'user' : ''}`}>{message.text}</div>)}</div>
      <form className="chat-form" onSubmit={send}><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question…" aria-label="Your question" /><button aria-label="Send question"><Send size={15} /></button></form>
    </section>}
    <button className="chat-toggle" onClick={() => setOpen(!open)} aria-expanded={open}><MessageCircle size={16} /> Ask my portfolio</button>
  </>
}
