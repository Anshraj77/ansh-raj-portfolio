'use client'

import Link from 'next/link'
import { MessageSquare, Plus, Send, Sparkles, X } from 'lucide-react'
import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react'
import { chatPrompts, MAX_CHAT_MESSAGES, MAX_QUESTION_LENGTH, type ChatMessage, type ChatReply } from '@/lib/chat-shared'

type ChatEntry = ChatMessage & Pick<Partial<ChatReply>, 'mode' | 'source'>
type ChatControl = { openChat: (question?: string) => void; dialogId: string }
const ChatContext = createContext<ChatControl | null>(null)

export function ChatButton({ children, ...props }: Omit<ComponentProps<'button'>, 'onClick'>) {
  const chat = useContext(ChatContext)
  return <button {...props} type="button" aria-haspopup="dialog" aria-controls={chat?.dialogId} onClick={() => chat?.openChat()}>{children}</button>
}

export function ChatQuestions() {
  const chat = useContext(ChatContext)
  return (
    <div className="assistant-questions">
      <p>Try asking</p>
      {chatPrompts.map((question) => (
        <button key={question} type="button" aria-haspopup="dialog" aria-controls={chat?.dialogId} onClick={() => chat?.openChat(question)}>
          <MessageSquare size={17} aria-hidden="true" /> {question}
        </button>
      ))}
    </div>
  )
}

export function PortfolioChat({ children, modelConfigured }: { children: ReactNode; modelConfigured: boolean }) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const inputField = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const pending = useRef(false)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatEntry[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) {
      element.showModal()
      inputField.current?.focus()
    }
  }, [open])

  useEffect(() => {
    const element = log.current
    if (open && element) element.scrollTop = element.scrollHeight
  }, [open, messages, busy, error])

  async function send(question: string) {
    const content = question.trim()
    if (!content || content.length > MAX_QUESTION_LENGTH || pending.current) return
    pending.current = true
    const conversation: ChatEntry[] = [...messages, { role: 'user', content }]
    setMessages(conversation)
    setInput('')
    setError('')
    setBusy(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation.slice(-MAX_CHAT_MESSAGES).map(({ role, content }) => ({ role, content })) }),
        signal: AbortSignal.timeout(26_000),
      })
      const result = await response.json().catch(() => null) as (ChatReply & { error?: string }) | null
      if (!response.ok || !result?.answer) {
        throw new Error(result?.error || (response.status === 429 ? 'Chat is busy. Try again in a minute.' : 'Chat is temporarily unavailable. Try again.'))
      }
      setMessages([...conversation, { role: 'assistant', content: result.answer, mode: result.mode, source: result.source }])
    } catch (failure) {
      setMessages(conversation.slice(0, -1))
      setInput((draft) => draft || content)
      setError(failure instanceof Error && failure.name === 'Error' ? failure.message : 'The chat could not connect. Try again.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  function openChat(question?: string) {
    setOpen(true)
    if (question) void send(question)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (input.trim()) void send(input)
  }

  function startOver() {
    setMessages([])
    setInput('')
    setError('')
    inputField.current?.focus()
  }

  return (
    <ChatContext.Provider value={{ openChat, dialogId: id }}>
      {children}
      <ChatButton className="chat-toggle" aria-expanded={open}><Sparkles size={18} aria-hidden="true" /> Ask Ansh’s AI</ChatButton>
      <dialog ref={dialog} id={id} className="chat-window" aria-labelledby={`${id}-title`} onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
        <div className="chat-content">
          <header className="chat-heading">
            <span className="chat-mark"><Sparkles size={20} aria-hidden="true" /></span>
            <div><h2 id={`${id}-title`}>Ansh’s portfolio assistant</h2><p>{modelConfigured ? 'AI chat' : 'Portfolio guide mode'}</p></div>
            <div className="chat-actions">
              {messages.length > 0 && <button type="button" className="icon-button" aria-label="Start a new chat" disabled={busy} onClick={startOver}><Plus size={18} /></button>}
              <button type="button" className="icon-button" aria-label="Close chat" onClick={() => dialog.current?.close()}><X size={18} /></button>
            </div>
          </header>
          <div ref={log} className="chat-messages" role="log" aria-label="Conversation" aria-live="polite">
            <div className="message assistant">
              {modelConfigured ? 'Hi! Ask me about Ansh’s projects, experience, or anything you’re curious about.' : 'Hi! I can share highlights from Ansh’s projects, experience, and skills.'}
            </div>
            {messages.length === 0 && <div className="chat-suggestions">{chatPrompts.map((question) => (
              <button key={question} type="button" onClick={() => void send(question)}>{question}</button>
            ))}</div>}
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
                {message.mode === 'guide' && <span className="message-label">Portfolio guide</span>}
                <p>{message.content}</p>
                {message.source && <Link href={message.source.href} onClick={() => dialog.current?.close()}>{message.source.label}</Link>}
              </div>
            ))}
            {busy && <div className="message assistant typing" role="status"><span /><span /><span /><span className="sr-only">Waiting for a reply</span></div>}
            {error && <p className="chat-error" role="alert">{error}</p>}
          </div>
          <form className="chat-form" onSubmit={submit}>
            <input ref={inputField} value={input} maxLength={MAX_QUESTION_LENGTH} onChange={(event) => setInput(event.target.value)} placeholder="Ask a question…" aria-label="Your question" />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send question"><Send size={17} /></button>
          </form>
          {modelConfigured && <p className="chat-note">Chat messages are sent to OpenAI. Keep personal details out of the chat.</p>}
        </div>
      </dialog>
    </ChatContext.Provider>
  )
}
