'use client'

import { useRef, useState, type FormEvent } from 'react'
import { Copy, Send } from 'lucide-react'
import { site } from '@/lib/content'

type ContactStatus = { message: string; draft?: string; mailto?: string }
type ContactReceipt = { ok?: boolean; message?: string; success?: boolean | string }

export function ContactForm({ useFormSubmit = false }: { useFormSubmit?: boolean }) {
  const [status, setStatus] = useState<ContactStatus | null>(null)
  const [copyStatus, setCopyStatus] = useState('')
  const [sending, setSending] = useState(false)
  const inFlight = useRef(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return

    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const payload = Object.fromEntries(form)
    const subject = `Portfolio: ${String(payload.subject ?? '').trim() || `Enquiry from ${payload.name}`}`
    const body = `${payload.message}\n\nFrom ${payload.name} (${payload.email})`
    const emailFallback = {
      draft: `To: ${site.email}\nSubject: ${subject}\n\n${body}`,
      mailto: `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    }

    inFlight.current = true
    setSending(true)
    setStatus(null)
    setCopyStatus('')

    try {
      // FormSubmit accepts direct browser submissions from the verified site.
      const endpoint = useFormSubmit ? `https://formsubmit.co/ajax/${site.email}` : formElement.action
      const requestBody = useFormSubmit ? { ...payload, _subject: subject, _template: 'table' } : payload
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(requestBody),
        referrerPolicy: 'origin',
        signal: AbortSignal.timeout(15_000),
      })
      const result = await response.json().catch(() => null) as ContactReceipt | null
      const accepted = useFormSubmit ? result?.success === true || result?.success === 'true' : result?.ok === true
      if (response.ok && accepted) {
        formElement.reset()
        setStatus({ message: 'Thanks. Your message was sent.' })
      } else {
        const message = (!useFormSubmit && result?.message) || 'The form could not confirm delivery. Your message is still here.'
        setStatus({ message, ...(useFormSubmit || response.status >= 500 || response.status === 429 || response.ok ? emailFallback : {}) })
      }
    } catch {
      setStatus({ message: 'The form could not confirm delivery. Your message is still here.', ...emailFallback })
    } finally {
      inFlight.current = false
      setSending(false)
    }
  }

  async function copyDraft() {
    if (!status?.draft) return
    try {
      await navigator.clipboard.writeText(status.draft)
      setCopyStatus('Email draft copied.')
    } catch {
      setCopyStatus('You can select and copy your message in the form above.')
    }
  }

  function clearStatus() {
    if (status) setStatus(null)
    if (copyStatus) setCopyStatus('')
  }

  return (
    <form className="contact-form" action={useFormSubmit ? `https://formsubmit.co/${site.email}` : '/api/contact'} method="post" onSubmit={submit} onChange={clearStatus}>
      <label>Your name<input name="name" required autoComplete="name" maxLength={120} readOnly={sending} /></label>
      <label>Email address<input name="email" type="email" required autoComplete="email" maxLength={254} readOnly={sending} /></label>
      <label><span>Subject <span className="form-optional">(optional)</span></span><input name="subject" maxLength={120} readOnly={sending} /></label>
      <label>How can I help?<textarea name="message" required maxLength={2500} readOnly={sending} /></label>
      <input type="text" name={useFormSubmit ? '_honey' : '_gotcha'} hidden tabIndex={-1} autoComplete="off" />
      <button className="button button-primary" type="submit" disabled={sending}>
        {sending ? 'Sending…' : 'Send message'} <Send size={15} aria-hidden="true" />
      </button>
      <p className="form-status" role="status" hidden={!status && !copyStatus}>
        {copyStatus || status?.message}
      </p>
      {status?.mailto && (
        <div className="flex flex-wrap gap-2">
          <button className="button" type="button" onClick={copyDraft}><Copy size={15} aria-hidden="true" /> Copy email draft</button>
          <a className="button" href={status.mailto}>Open email app</a>
        </div>
      )}
    </form>
  )
}

export function CopyEmailButton() {
  const [result, setResult] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email)
      setResult('Email copied')
    } catch {
      setResult('Copy unavailable')
    }
  }
  return <button className="button" type="button" onClick={copy}><Copy size={15} aria-hidden="true" /> <span aria-live="polite">{result || 'Copy email'}</span></button>
}
