import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json() as { name?: string; email?: string; message?: string }
  if (!body.name?.trim() || !body.email?.includes('@') || !body.message?.trim()) return NextResponse.json({ message: 'Please complete all fields with a valid email address.' }, { status: 400 })
  const endpoint = process.env.FORMSPREE_ENDPOINT
  if (!endpoint) return NextResponse.json({ message: 'The contact form is ready for Formspree. Until it is connected, please email anshr8872@gmail.com directly.' })
  const upstream = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ name: body.name, email: body.email, message: body.message }) })
  if (!upstream.ok) return NextResponse.json({ message: 'Message could not be sent. Please email anshr8872@gmail.com directly.' }, { status: 502 })
  return NextResponse.json({ message: 'Thanks — your message has been sent.' })
}
