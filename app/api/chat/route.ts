import { isIP } from 'node:net'
import { NextResponse } from 'next/server'
import { MAX_CHAT_MESSAGES, MAX_QUESTION_LENGTH, MAX_REPLY_LENGTH, type ChatMessage, type ChatReply } from '@/lib/chat-shared'
import { portfolioContext, portfolioGuide } from '@/lib/portfolio-guide'

export const runtime = 'nodejs'
export const maxDuration = 30

const MAX_BODY_BYTES = 64 * 1024
const RATE_WINDOW_MS = 60_000
const requests = new Map<string, number>()
let windowEndsAt = 0
let totalRequests = 0

const instructions = `You are the AI assistant for Ansh Raj's public portfolio, not Ansh himself.
Use only the portfolio context for facts about Ansh. If a detail is missing, say it is not listed. Never infer credentials, results, project links, or personal details.
You may also answer general questions. Distinguish general knowledge from facts about Ansh and do not imply that you can access live information or take actions.
Respond in the visitor's language, use plain text, and keep answers direct and concise. Do not emit HTML, URLs, or Markdown formatting.

Public portfolio context:
${portfolioContext}`

async function readMessages(request: Request): Promise<ChatMessage[] | null> {
  if (!request.headers.get('content-type')?.startsWith('application/json') || !request.body) return null
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return null

  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let data = ''
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BODY_BYTES) {
        await reader.cancel()
        return null
      }
      data += decoder.decode(value, { stream: true })
    }
    const { messages } = JSON.parse(data + decoder.decode()) as { messages?: unknown }
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_CHAT_MESSAGES || messages.length % 2 !== 1) return null

    const input: ChatMessage[] = []
    for (const [index, message] of messages.entries()) {
      const role = index % 2 === 0 ? 'user' : 'assistant'
      const limit = role === 'user' ? MAX_QUESTION_LENGTH : MAX_REPLY_LENGTH
      if (!message || message.role !== role || typeof message.content !== 'string' || message.content.length > limit || !message.content.trim()) return null
      input.push({ role, content: message.content.trim() })
    }
    return input
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

function checkRate(request: Request) {
  const now = Date.now()
  if (now >= windowEndsAt) {
    requests.clear()
    totalRequests = 0
    windowEndsAt = now + RATE_WINDOW_MS
  }

  const forwarded = process.env.VERCEL === '1' ? request.headers.get('x-vercel-forwarded-for')?.trim() : undefined
  const client = forwarded && isIP(forwarded) ? forwarded : 'local'
  const count = requests.get(client) ?? 0
  if (count >= 12 || totalRequests >= 90) return Math.ceil((windowEndsAt - now) / 1000)

  requests.set(client, count + 1)
  totalRequests += 1
  return 0
}

type ModelResponse = {
  output?: Array<{ type: string; content?: Array<{ type: string; text?: string; refusal?: string }> }>
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const url = new URL(request.url)
  const host = request.headers.get('host')
  const forwardedHost = process.env.VERCEL === '1' ? request.headers.get('x-forwarded-host') : null
  const publicOrigin = forwardedHost ? `https://${forwardedHost}` : null
  const hostOrigin = host ? `${process.env.VERCEL === '1' ? 'https:' : url.protocol}//${host}` : null
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
      (origin && origin !== url.origin && origin !== publicOrigin && origin !== hostOrigin)) {
    return NextResponse.json({ error: 'Open the portfolio to use its chat.' }, { status: 403 })
  }

  const input = await readMessages(request)
  if (!input) {
    return NextResponse.json({ error: 'Send a question of up to 800 characters.' }, { status: 400 })
  }

  const question = input[input.length - 1].content
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) return NextResponse.json(portfolioGuide(question))

  const retryAfter = checkRate(request)
  if (retryAfter) {
    return NextResponse.json({ error: 'Chat is busy. Try again in a minute.' }, {
      status: 429,
      headers: { 'Retry-After': String(retryAfter) },
    })
  }

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL?.trim() || 'gpt-4.1-mini',
        instructions,
        input,
        max_output_tokens: 500,
        store: false,
      }),
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]),
      cache: 'no-store',
    })
    if (!response.ok) {
      console.error('Portfolio chat provider returned HTTP', response.status)
      return NextResponse.json(portfolioGuide(question))
    }

    const result = await response.json() as ModelResponse
    const answer = result.output
      ?.filter((item) => item.type === 'message')
      .flatMap((item) => item.content ?? [])
      .map((item) => item.type === 'output_text' ? item.text : item.type === 'refusal' ? item.refusal : undefined)
      .filter(Boolean)
      .join('\n')
      .trim()
    if (!answer) return NextResponse.json(portfolioGuide(question))

    return NextResponse.json({ answer: answer.slice(0, MAX_REPLY_LENGTH), mode: 'ai' } satisfies ChatReply)
  } catch {
    console.error('Portfolio chat provider was unreachable or returned an invalid response')
    return NextResponse.json(portfolioGuide(question))
  }
}
