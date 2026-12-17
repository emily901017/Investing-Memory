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
  /** 原始內容標題，例如會員文章標題 */
  sourceTitle?: string
  /** 原始內容類型，例如「會員專欄文章」「影片逐字稿」 */
  sourceType?: string
  /** 原文中的代表性摘句（必須是原文逐字內容） */
  excerpt?: string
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
  logoChar: string
  /** 系統歸納的觀點演進摘要 */
  thesisSummary: string
  suggestedQuestions: string[]
  /** 創作者工作區的範例筆記 */
  sampleNote: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: string[]
  insufficientEvidence?: boolean
  timestamp: string
  /** 等待 AI 回覆中 */
  pending?: boolean
  /**
   * 回答來源：ai = OpenAI 依據原文生成；local = 本機規則；
   * guardrail = 本機安全檢查直接拒答；fallback = AI 失敗後改用本機規則
   */
  engine?: 'ai' | 'local' | 'guardrail' | 'fallback'
}

export type ActiveTab = 'dashboard' | 'thesis' | 'ask' | 'creator'
