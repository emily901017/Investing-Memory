import type { DecisionRecord, StockInfo } from '../types/decision'
import type { GroundedAnswer } from './qaEngine'

export interface AiStatus {
  enabled: boolean
  model: string | null
}

/** 詢問開發伺服器是否已設定 OpenAI key；伺服器不存在（例如靜態部署）時視為未啟用 */
export async function fetchAiStatus(): Promise<AiStatus> {
  try {
    const res = await fetch('/api/ai-status')
    if (!res.ok) return { enabled: false, model: null }
    const data = await res.json()
    return { enabled: Boolean(data.enabled), model: data.model ?? null }
  } catch {
    return { enabled: false, model: null }
  }
}

/** 呼叫 /api/ask；失敗時丟出錯誤，由呼叫端改用本機規則 */
export async function askAi(
  question: string,
  stock: StockInfo,
  records: DecisionRecord[]
): Promise<GroundedAnswer> {
  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      stock: { name: stock.name, ticker: stock.ticker },
      records: records.map((r) => ({
        id: r.id,
        date: r.date,
        stance: r.stance,
        confidence: r.confidence,
        thesis: r.thesis,
        reasons: r.reasons,
        risks: r.risks,
        sourceTitle: r.sourceTitle,
        sourceType: r.sourceType,
        originalNote: r.originalNote,
      })),
    }),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data || typeof data.content !== 'string') {
    throw new Error(data?.error ?? `http_${res.status}`)
  }
  return {
    content: data.content,
    citations: Array.isArray(data.citations) ? data.citations : [],
    insufficientEvidence: Boolean(data.insufficientEvidence),
  }
}
