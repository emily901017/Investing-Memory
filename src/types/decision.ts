export type Stance = 'bullish' | 'neutral' | 'bearish' | 'watch'

export interface DecisionRecord {
  id: string
  stock: string
  company: string
  date: string
  stance: Stance
  thesis: string
  reasons: string[]
  risks: string[]
  confidence: number
  originalNote: string
  sourceLabel: string
  isUserCreated?: boolean
}

export interface CreatorProfile {
  name: string
  description: string
  tag: string
  subscriptionStatus: string
  avatarChar: string
}

export interface StockInfo {
  ticker: string
  name: string
  englishName: string
  exchange: string
  sector: string
  tag: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: string[]
  insufficientEvidence?: boolean
  timestamp: string
}

export type ActiveTab = 'dashboard' | 'thesis' | 'ask' | 'creator'
