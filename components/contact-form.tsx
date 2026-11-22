'use client'

import { FormEvent, useState } from 'react'
import { Copy, Send } from 'lucide-react'
import { site } from '@/lib/content'

export function ContactForm() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSending(true); setStatus('')
    const form = new FormData(event.currentTarget)
    const response = await fetch('/api/contact', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)), headers: { 'Content-Type': 'application/json' } })
    const result = await response.json() as { message?: string }
    setStatus(result.message || 'Something went wrong. Please email me directly.')
    if (response.ok) event.currentTarget.reset()
    setSending(false)
  }
  return <form className="contact-form" onSubmit={submit}>
    <label>Your name<input name="name" required autoComplete="name" /></label>
    <label>Email address<input name="email" type="email" required autoComplete="email" /></label>
    <label>How can I help?<textarea name="message" required /></label>
    <button className="button button-primary" type="submit" disabled={sending}>{sending ? 'Sending…' : <>Send message <Send size={15} /></>}</button>
    {status && <p className="form-status" role="status">{status}</p>}
  </form>
}

export function CopyEmailButton() {
  const [copied, setCopied] = useState(false)
  async function copy() {
    await navigator.clipboard.writeText(site.email)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }
  return <button className="button" type="button" onClick={copy}><Copy size={15} /> {copied ? 'Email copied' : 'Copy email'}</button>
}
