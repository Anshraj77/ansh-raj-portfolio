export const MAX_QUESTION_LENGTH = 800
export const MAX_REPLY_LENGTH = 3600
export const MAX_CHAT_MESSAGES = 9

export const chatPrompts = [
  'What did Ansh build at Intuitive Robotics?',
  'How does WhyKart recommend products?',
  'What skills does Ansh bring to a team?',
]

export type ChatMessage = { role: 'user' | 'assistant'; content: string }
export type ChatSource = { label: string; href: string }
export type ChatReply = {
  answer: string
  mode: 'ai' | 'guide'
  source?: ChatSource
}
