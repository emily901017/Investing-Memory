import { formatDateSlash, formatYearMonth, stanceConfig } from '../data/mockRepository'
import type { DecisionRecord } from '../types/decision'

export interface GroundedAnswer {
  content: string
  citations: string[]
  insufficientEvidence: boolean
}

// Queries clearly outside the scope of the historical decision records
const UNSUPPORTED_TOPIC_PATTERN =
  /目標價|買進價|賣出價|進場點|出場點|幾元|多少錢|股價會|會漲|會跌|該買|可以買|能買嗎|要賣|買不買|建議買|EPS|毛利率數字|營收數字|財報數字|法說會時間|配息|股利|殖利率|本益比幾倍|聯發科|鴻海|輝達|NVIDIA|蘋果|Apple|英特爾|Intel|三星|美股|ETF|0050|天氣|匯率|川普|關稅/i

function extractKeywords(text: string): string[] {
  const cleaned = text
    .replace(/[？?！!，,。.\s、：:「」『』（）()]/g, ' ')
    .trim()
  const tokens = cleaned
    .split(/\s+/)
    .filter((token) => token.length >= 2)
  // Also extract 2-4 char CJK substrings for custom user-added notes
  const cjkTerms: string[] = []
  const cjkBlocks = text.match(/[\u4e00-\u9fff]{2,}/g) || []
  const stopWords = new Set([
    '為什麼',
    '什麼',
    '哪些',
    '怎麼',
    '如何',
    '請問',
    '可以',
    '目前',
    '過去',
    '現在',
    '台積電',
    '2330',
    '投資',
    '紀錄',
    '觀點',
    '看法',
    '覺得',
    '認為',
    '有沒有',
    '是不是',
    '關於',
    '這個',
    '那個',
  ])

  for (const block of cjkBlocks) {
    if (!stopWords.has(block) && block.length <= 6) {
      cjkTerms.push(block)
    }
    for (let i = 0; i <= block.length - 2; i++) {
      const bi = block.slice(i, i + 2)
      if (!stopWords.has(bi)) {
        cjkTerms.push(bi)
      }
    }
  }

  return Array.from(new Set([...tokens, ...cjkTerms]))
}

export function generateGroundedAnswer(
  rawQuestion: string,
  records: DecisionRecord[]
): GroundedAnswer {
  const question = rawQuestion.trim()
  if (!question || records.length === 0) {
    return {
      content: '目前的歷史決策紀錄沒有足夠資料可以回答這個問題。',
      citations: [],
      insufficientEvidence: true,
    }
  }

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const userCreated = sorted.filter((r) => r.isUserCreated)

  // Check if a newly added KOL record directly matches an otherwise unsupported keyword
  const keywords = extractKeywords(question)
  const matchedUserRecords = userCreated.filter((record) => {
    const haystack = `${record.thesis} ${record.reasons.join(' ')} ${record.risks.join(' ')} ${record.originalNote}`.toLowerCase()
    return keywords.some((kw) => kw.length >= 2 && haystack.includes(kw.toLowerCase()))
  })

  // 1. Unsupported financial facts, target prices, buy/sell advice, or other companies
  if (UNSUPPORTED_TOPIC_PATTERN.test(question) && matchedUserRecords.length === 0) {
    return {
      content:
        '目前的歷史決策紀錄中，沒有包含這項問題所需的證據（例如具體股價、目標價、實際財務數字、買賣操作建議或其他標的資訊）。\n\n為避免憑空推測，本系統僅會根據「價值投資研究室」已保存的決策紀錄回答。你可以改詢問：觀點為何從看好轉為觀望、紀錄中重視哪些風險，或哪些原始投資假設尚待確認。',
      citations: [],
      insufficientEvidence: true,
    }
  }

  // 2. Suggested Question 1 / Thesis evolution & stance change
  if (/為什麼|為何|轉為|轉變|變化|改變|演進|從看好|變觀望|態度|立場/.test(question)) {
    const first = sorted[0]
    const latest = sorted[sorted.length - 1]
    const timelineLines = sorted.map((rec) => {
      const ym = formatYearMonth(rec.date)
      const label = stanceConfig[rec.stance].label
      if (rec.id === 'decision_001') {
        return `${ym}（${label}，信心 ${rec.confidence}%）：看好先進製程的長期 AI 需求與技術競爭力，同時提醒留意資本支出與產業景氣循環。`
      }
      if (rec.id === 'decision_002') {
        return `${ym}（${label}，信心 ${rec.confidence}%）：仍認同長期產業趨勢，但認為市場可能已提前反映部分成長預期，因此轉為中性並重新檢視估值。`
      }
      if (rec.id === 'decision_003') {
        return `${ym}（${label}，信心 ${rec.confidence}%）：並未完全否定長期成長邏輯，但選擇保留觀察，等待更多獲利與產業資訊以確認原始假設。`
      }
      return `${ym}（${label}，信心 ${rec.confidence}%）：${rec.thesis}`
    })

    const hasOnlyDefaultThree =
      sorted.length === 3 &&
      first.id === 'decision_001' &&
      latest.id === 'decision_003'

    const intro = hasOnlyDefaultThree
      ? '從目前三筆歷史決策紀錄來看，觀點轉變主要來自「估值」與「原始投資假設」的重新評估，而不是完全否定長期 AI 需求。'
      : `從目前 ${sorted.length} 筆歷史決策紀錄來看，投資人的立場從 ${formatYearMonth(first.date)} 的「${stanceConfig[first.stance].label}」逐步演進至 ${formatYearMonth(latest.date)} 的「${stanceConfig[latest.stance].label}」。`

    const outro = hasOnlyDefaultThree
      ? '因此，這次變化比較接近從「積極看好」逐步轉為「審慎觀望」，而非轉為看空。'
      : `整體脈絡顯示，觀點調整均反映在各時期對成長邏輯、估值與風險的重新檢視，最新紀錄的信心程度為 ${latest.confidence}%。`

    return {
      content: `${intro}\n\n${timelineLines.join('\n\n')}\n\n${outro}`,
      citations: sorted.map((r) => r.id),
      insufficientEvidence: false,
    }
  }

  // 3. Suggested Question 2 / Key investment risks
  if (/風險|擔心|隱憂|挑戰|留意|注意|威脅|下檔/.test(question)) {
    const withRisks = sorted.filter((r) => r.risks.length > 0)
    const perDateLines = withRisks.map(
      (r) =>
        `• ${formatDateSlash(r.date)}（${stanceConfig[r.stance].label}）：${r.risks.join('、')}`
    )

    return {
      content: `根據歷史決策紀錄，投資人關注的風險隨階段而有所不同，從早期的產業面風險逐步聚焦到估值與預期落差：\n\n${perDateLines.join('\n')}\n\n需留意的是，以上僅為紀錄中明確列出的風險因子；現有資料並未提供各項風險的發生機率、量化影響或實際財務數據。`,
      citations: withRisks.map((r) => r.id),
      insufficientEvidence: false,
    }
  }

  // 4. Suggested Question 3 / Unverified original assumptions
  if (/假設|驗證|確認|證實|等待|資訊|還沒有|還沒/.test(question)) {
    const initial = sorted.find((r) => r.id === 'decision_001') ?? sorted[0]
    const watchRec =
      sorted.find((r) => r.id === 'decision_003') ?? sorted[sorted.length - 1]
    const cited = Array.from(new Set([initial.id, watchRec.id]))

    return {
      content: `對照早期與近期紀錄，仍有待進一步確認的原始假設包括：\n\n1. 先進製程的長期成長動能是否如最初預期般持續（${formatDateSlash(initial.date)} 提出的核心假設：${initial.thesis}）。\n2. 實際獲利與產業表現是否符合原始成長假設，避免出現「實際表現與原始預期出現落差」（${formatDateSlash(watchRec.date)} 明確指出需重新檢視原始成長假設，並等待更多獲利與產業資訊）。\n\n目前的歷史紀錄並未記載這些假設已經獲得最終驗證，也未包含具體財報驗證數據。`,
      citations: cited,
      insufficientEvidence: false,
    }
  }

  // 5. Confidence level trend
  if (/信心|把握|確定|分數|比例|百分比/.test(question)) {
    const lines = sorted.map(
      (r) => `• ${formatDateSlash(r.date)}（${stanceConfig[r.stance].label}）：${r.confidence}% — ${r.thesis}`
    )
    const first = sorted[0]
    const latest = sorted[sorted.length - 1]
    const diff = latest.confidence - first.confidence
    const direction =
      diff < 0
        ? `由 ${first.confidence}% 逐步下調至 ${latest.confidence}%（減少 ${Math.abs(diff)} 個百分點）`
        : diff > 0
          ? `由 ${first.confidence}% 上調至 ${latest.confidence}%（增加 ${diff} 個百分點）`
          : `維持在 ${latest.confidence}%`

    return {
      content: `從紀錄中的主觀信心程度來看，整體趨勢${direction}：\n\n${lines.join('\n')}\n\n此數值代表投資人在各時間點對自身判斷的主觀信心評估，並非量化勝率或績效預測。`,
      citations: sorted.map((r) => r.id),
      insufficientEvidence: false,
    }
  }

  // 6. Valuation / market expectations
  if (/估值|預期|提前反映|獲利成長|評價|合理/.test(question)) {
    const relevant = sorted.filter((r) =>
      /估值|預期|獲利/.test(`${r.thesis} ${r.reasons.join(' ')} ${r.risks.join(' ')} ${r.originalNote}`)
    )
    if (relevant.length > 0) {
      const details = relevant.map(
        (r) =>
          `• ${formatDateSlash(r.date)}（${stanceConfig[r.stance].label}）：${r.thesis} 原文提及：「${r.originalNote}」`
      )
      return {
        content: `關於估值與市場預期，歷史紀錄有以下明確記載：\n\n${details.join('\n\n')}\n\n紀錄中僅表達需要重新檢視估值與獲利成長的關係，並未提供具體本益比倍數或目標價。`,
        citations: relevant.map((r) => r.id),
        insufficientEvidence: false,
      }
    }
  }

  // 7. AI / advanced process / long-term competitiveness
  if (/ai|先進製程|晶片|技術|競爭力|長期成長|產業趨勢/i.test(question)) {
    const relevant = sorted.filter((r) =>
      /AI|先進製程|技術|成長|產業/i.test(
        `${r.thesis} ${r.reasons.join(' ')} ${r.originalNote}`
      )
    )
    if (relevant.length > 0) {
      const lines = relevant.map(
        (r) => `• ${formatDateSlash(r.date)}（${stanceConfig[r.stance].label}）：${r.thesis}`
      )
      return {
        content: `從歷史紀錄來看，投資人對 AI 與長期成長邏輯並未完全否定，但態度逐漸轉向審慎驗證：\n\n${lines.join('\n')}\n\n即使在後期轉為中性與觀望時，原文仍保留「長期產業趨勢沒有完全改變」及「並沒有完全否定長期成長的邏輯」的說法。`,
        citations: relevant.map((r) => r.id),
        insufficientEvidence: false,
      }
    }
  }

  // 8. Specific date / month lookup
  const monthMatch = question.match(/(6月|六月|06|9月|九月|09|12月|十二月|12|最新|最近|最初|第一筆)/)
  if (monthMatch) {
    let target: DecisionRecord | undefined
    const token = monthMatch[1]
    if (/6|六/.test(token)) target = sorted.find((r) => r.date.includes('-06-'))
    else if (/9|九/.test(token)) target = sorted.find((r) => r.date.includes('-09-'))
    else if (/12|十二/.test(token)) target = sorted.find((r) => r.date.includes('-12-'))
    else if (/最新|最近/.test(token)) target = sorted[sorted.length - 1]
    else if (/最初|第一筆/.test(token)) target = sorted[0]

    if (target) {
      return {
        content: `在 ${formatDateSlash(target.date)} 的紀錄中，投資人對 ${target.company}（${target.stock}）的立場為「${stanceConfig[target.stance].label}」（信心程度 ${target.confidence}%）。\n\n核心觀點：${target.thesis}\n主要理由：${target.reasons.join(' ')}\n留意風險：${target.risks.join(' ')}\n\n原始紀錄摘要：「${target.originalNote}」`,
        citations: [target.id],
        insufficientEvidence: false,
      }
    }
  }

  // 9. Match against newly added user records or general keyword search across records
  const keywordMatches = sorted.filter((r) => {
    const combined = `${r.thesis} ${r.reasons.join(' ')} ${r.risks.join(' ')} ${r.originalNote}`.toLowerCase()
    return keywords.some((kw) => kw.length >= 2 && combined.includes(kw.toLowerCase()))
  })

  if (keywordMatches.length > 0) {
    const lines = keywordMatches.map(
      (r) =>
        `• ${formatDateSlash(r.date)}（${stanceConfig[r.stance].label}，信心 ${r.confidence}%）：${r.thesis}`
    )
    return {
      content: `在目前的歷史決策紀錄中，以下紀錄與你的問題最相關：\n\n${lines.join('\n')}\n\n建議點選下方來源引用，直接檢視當時的原始決策筆記與完整理由。若需要超出紀錄範圍的資訊，現有資料尚無法支持進一步推論。`,
      citations: keywordMatches.map((r) => r.id),
      insufficientEvidence: false,
    }
  }

  // 10. Default fallback: clear insufficient evidence response
  return {
    content:
      '目前的歷史決策紀錄中沒有足夠證據可以回答這個問題。\n\n現有知識庫僅收錄「價值投資研究室」針對台積電（2330）保存的決策紀錄，無法對紀錄以外的市場消息、個股或未記載假設做出推論。你可以嘗試詢問觀點為何轉變、過去關注的風險，或尚未驗證的投資假設。',
    citations: [],
    insufficientEvidence: true,
  }
}
