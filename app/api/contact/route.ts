import { NextResponse } from 'next/server'

const MAX_BODY_LENGTH = 32_000
const FORM_URL = /^https:\/\/formspree\.io\/(?:p\/[a-z0-9_-]+\/)?f\/[a-z0-9_-]+\/?$/i
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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

  const { name, email, message, _gotcha } = data as Record<string, unknown>
  if ((typeof _gotcha === 'string' && _gotcha.trim()) ||
      typeof name !== 'string' || !name.trim() || name.length > 120 ||
      typeof email !== 'string' || email.length > 254 || !EMAIL.test(email.trim()) ||
      typeof message !== 'string' || !message.trim() || message.length > 2500) {
    return reply(400, 'Please enter your name, a valid email address, and a message of up to 2,500 characters.')
  }

  const endpoint = process.env.FORMSPREE_ENDPOINT?.trim()
  if (!endpoint || !FORM_URL.test(endpoint)) {
    if (endpoint) console.error('Contact form has an invalid FORMSPREE_ENDPOINT')
    return reply(503, 'Direct delivery is unavailable. Your message is still here and can be copied or opened as an email draft.')
  }

  try {
    const upstream = await fetch(endpoint.replace(/\/$/, ''), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Referer: `${origin || siteOrigin}/`,
      },
      body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    })

    if (upstream.status === 429) {
      return reply(429, 'The form has reached its delivery limit. Try again later or use the email draft.')
    }

    // Formspree's JSON success response includes the next page URL.
    const receipt = upstream.ok ? await upstream.json() as { next?: string; ok?: boolean; error?: unknown; errors?: unknown } | null : null
    if (receipt && !receipt.error && !receipt.errors && (typeof receipt.next === 'string' || receipt.ok === true)) {
      return reply(200, 'Thanks. Your message was submitted.')
    }

    console.error('Contact form delivery was not accepted by Formspree', upstream.status)
  } catch {
    console.error('Contact form could not confirm delivery with Formspree')
  }

  return reply(502, 'The form could not confirm delivery. Your message is still here.')
}
