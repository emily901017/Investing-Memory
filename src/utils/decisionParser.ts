import type { DecisionRecord, Stance, StockInfo } from '../types/decision'

export interface ParsedDecisionDraft {
  date: string
  stance: Stance
  confidence: number
  thesis: string
  reasons: string[]
  risks: string[]
  originalNote: string
}

export function parseDecisionNote(rawNote: string, existingCount: number): ParsedDecisionDraft {
  const note = rawNote.trim()
  const sentences = note
    .split(/[。！？\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)

  const clauses = note
    .split(/[，。；！？\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3)

  // Determine stance conservatively from Taiwanese investing keywords
  const bearishHits = (note.match(/看空|減碼|出清|賣出|下修|衰退|惡化|基本面轉壞|放棄/g) || []).length
  const watchHits = (note.match(/觀望|觀察|等待|保留|暫緩|再確認|不確定|先看|審慎/g) || []).length
  const neutralHits = (note.match(/中性|合理|反映|重新評估|重新檢視|平衡|估值偏高/g) || []).length
  const bullishHits = (note.match(/看好|買進|加碼|成長|優勢|競爭力|長線|樂觀|正向|受惠/g) || []).length

  let stance: Stance = 'neutral'
  let confidence = 60

  if (bearishHits > 0 && bearishHits >= bullishHits) {
    stance = 'bearish'
    confidence = 65
  } else if (watchHits > 0) {
    stance = 'watch'
    confidence = 55
  } else if (bullishHits > neutralHits && bullishHits > 0) {
    stance = 'bullish'
    confidence = 75
  } else {
    stance = 'neutral'
    confidence = 60
  }

  // Extract risks from clauses mentioning risk-related cues
  const riskCues = /風險|疑慮|擔心|注意|留意|不確定|落差|修正|循環|成本|支出|競爭|壓力|波動/
  const riskClauses = clauses
    .filter((c) => riskCues.test(c))
    .map((c) => (c.endsWith('。') ? c : `${c}。`))
    .slice(0, 3)

  // Extract reasons from clauses not purely risk warnings
  const reasonClauses = clauses
    .filter((c) => !riskCues.test(c))
    .map((c) => (c.endsWith('。') ? c : `${c}。`))
    .slice(0, 3)

  const thesis =
    sentences[0]
      ? sentences[0].length > 52
        ? `${sentences[0].slice(0, 52)}…`
        : `${sentences[0]}${sentences[0].endsWith('。') ? '' : '。'}`
      : note.slice(0, 52)

  // Use today's local date (in 2026-12-xx context, ensure unique/clean ISO date)
  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  const defaultDate = `${yyyy}-${mm}-${dd}`

  // Avoid unused param lint while keeping future extensibility
  void existingCount

  return {
    date: defaultDate,
    stance,
    confidence,
    thesis,
    reasons:
      reasonClauses.length > 0
        ? reasonClauses
        : ['依據筆記整理之核心判斷理由（可自行微調）。'],
    risks:
      riskClauses.length > 0
        ? riskClauses
        : ['需持續追蹤後續基本面與估值變化。'],
    originalNote: note,
  }
}

export function createRecordFromDraft(
  draft: ParsedDecisionDraft,
  nextIndex: number,
  stock: StockInfo
): DecisionRecord {
  const padded = String(nextIndex).padStart(3, '0')
  return {
    id: `decision_${padded}`,
    stock: stock.ticker,
    company: stock.name,
    date: draft.date,
    stance: draft.stance,
    confidence: Math.max(0, Math.min(100, Math.round(draft.confidence))),
    thesis: draft.thesis.trim(),
    reasons: draft.reasons.map((r) => r.trim()).filter(Boolean),
    risks: draft.risks.map((r) => r.trim()).filter(Boolean),
    originalNote: draft.originalNote.trim(),
    sourceLabel: '原始決策紀錄',
    sourceType: '創作者工作區筆記',
    isUserCreated: true,
  }
}
