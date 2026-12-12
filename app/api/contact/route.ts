import { NextResponse } from 'next/server'
import { site } from '@/lib/content'

const MAX_BODY_LENGTH = 32_000
const FORMSPREE_URL = /^https:\/\/formspree\.io\/(?:p\/[a-z0-9_-]+\/)?f\/[a-z0-9_-]+\/?$/i
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UNAVAILABLE = 'Direct delivery is unavailable. Your message is still here and can be copied or opened as an email draft.'

type DeliveryReceipt = {
  next?: unknown
  ok?: unknown
  success?: unknown
  error?: unknown
  errors?: unknown
  message?: unknown
}

function reply(status: number, message: string) {
  return NextResponse.json({ ok: status === 200, message }, { status })
}

export async function POST(request: Request) {
  const url = new URL(request.url)
  const onVercel = process.env.VERCEL === '1'
  const host = (onVercel ? request.headers.get('x-forwarded-host') : null) || request.headers.get('host')
  const siteOrigin = host ? `${onVercel ? 'https:' : url.protocol}//${host}` : url.origin
  const origin = request.headers.get('origin')
  if (request.headers.get('sec-fetch-site') === 'cross-site' || (origin && origin !== siteOrigin && origin !== url.origin)) {
    return reply(403, 'Please submit through the contact form on this portfolio.')
  }

  const contentType = request.headers.get('content-type')?.split(';')[0].trim()
  if (contentType !== 'application/json' && contentType !== 'application/x-www-form-urlencoded') {
    return reply(415, 'Please use the contact form to send your message.')
  }
  if (Number(request.headers.get('content-length')) > MAX_BODY_LENGTH) {
    return reply(413, 'Please shorten your message and try again.')
  }

  let data: unknown
  try {
    const text = await request.text()
    if (Buffer.byteLength(text) > MAX_BODY_LENGTH) return reply(413, 'Please shorten your message and try again.')
    data = contentType === 'application/json' ? JSON.parse(text) : Object.fromEntries(new URLSearchParams(text))
  } catch {
    return reply(400, 'Please complete the form and try again.')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400, 'Please complete the contact form.')

  const { name, email, message, subject, _gotcha } = data as Record<string, unknown>
  if ((typeof _gotcha === 'string' && _gotcha.trim()) ||
      typeof name !== 'string' || !name.trim() || name.length > 120 ||
      typeof email !== 'string' || email.length > 254 || !EMAIL.test(email.trim()) ||
      typeof message !== 'string' || !message.trim() || message.length > 2500) {
    return reply(400, 'Please enter your name, a valid email address, and a message of up to 2,500 characters.')
  }
  if (subject !== undefined && (typeof subject !== 'string' || subject.length > 120)) {
    return reply(400, 'Please keep the subject to 120 characters.')
  }

  const formsubmit = process.env.CONTACT_EMAIL_PROVIDER === 'formsubmit'
  const endpoint = formsubmit ? `https://formsubmit.co/ajax/${site.email}` : process.env.FORMSPREE_ENDPOINT?.trim()
  if (!endpoint || (!formsubmit && !FORMSPREE_URL.test(endpoint))) return reply(503, UNAVAILABLE)

  const subjectLine = String(subject || `Enquiry from ${name}`).replace(/[\r\n]+/g, ' ').trim() || 'New enquiry'
  const emailSubject = `Portfolio: ${subjectLine}`
  const payload = { name: name.trim(), email: email.trim(), subject: emailSubject, message: message.trim() }
  const senderOrigin = formsubmit ? new URL(site.url).origin : origin || siteOrigin

  try {
    const upstream = await fetch(endpoint.replace(/\/$/, ''), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Origin: senderOrigin,
        Referer: `${senderOrigin}/`,
      },
      body: JSON.stringify(formsubmit ? { ...payload, _subject: emailSubject, _template: 'table' } : payload),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    })

    if (upstream.status === 429) {
      return reply(429, 'The form has reached its delivery limit. Try again later or use the email draft.')
    }

    const receipt = upstream.ok ? await upstream.json() as DeliveryReceipt | null : null
    if (receipt && !receipt.error && !receipt.errors) {
      const accepted = formsubmit ? receipt.success === true || receipt.success === 'true' : typeof receipt.next === 'string' || receipt.ok === true
      if (accepted) return reply(200, 'Thanks. Your message was sent.')
      if (formsubmit && typeof receipt.message === 'string' && /activation|activate form/i.test(receipt.message)) {
        console.error('FormSubmit requires activation for the portfolio recipient')
        return reply(503, UNAVAILABLE)
      }
    }

    console.error('Contact form delivery was not accepted', upstream.status)
  } catch {
    console.error('Contact form could not confirm delivery with its provider')
  }

  return reply(502, 'The form could not confirm delivery. Your message is still here.')
}
