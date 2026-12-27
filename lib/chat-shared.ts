export const MAX_QUESTION_LENGTH = 800
export const MAX_REPLY_LENGTH = 3600
export const MAX_CHAT_MESSAGES = 9

export const chatPrompts = [
  'What did Ansh build at Intuitive Robotics?',
  'How does WhyKart recommend products?',
  'Which project best shows RAG/LLM skills?',
  'Is Ansh available to join now?',
]

export type ChatMessage = { role: 'user' | 'assistant'; content: string }
export type ChatSource = { label: string; href: string }
export type ChatReply = {
  answer: string
  mode: 'ai' | 'guide'
  sources?: ChatSource[]
  fallback?: boolean
}

export type ChatEvent =
  | { type: 'delta'; text: string }
  | { type: 'complete'; mode: ChatReply['mode']; sources?: ChatSource[]; fallback?: boolean }
