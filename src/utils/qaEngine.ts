import { formatDateSlash, formatYearMonth, stanceConfig } from '../data/mockRepository'
import type { DecisionRecord, Stance, StockInfo } from '../types/decision'

export interface AnswerContext {
  /** 目前檢視的標的；records 只包含這支股票的紀錄 */
  stock: StockInfo
  /** 所有追蹤中的標的，用來辨識問題是否在問另一支股票 */
  allStocks: StockInfo[]
}

export interface GroundedAnswer {
  content: string
  citations: string[]
  insufficientEvidence: boolean
}

// 紀錄範圍外的主題：具體價格、財務數字、操作建議、其他標的或無關話題
const UNSUPPORTED_TOPIC_PATTERN =
  /目標價|買進價|賣出價|進場點|出場點|幾元|多少錢|股價會|會漲|會跌|該買|可以買|能買嗎|要賣|買不買|建議買|EPS|毛利率|營收數字|財報數字|法說會時間|配息|股利|殖利率|本益比幾倍|聯發科|鴻海|輝達|NVIDIA|蘋果|Apple|英特爾|Intel|三星|美股|ETF|0050|天氣|匯率|川普|關稅/i

// 交易行為與績效：知識庫保存的是觀點，不是交易紀錄
const TRADE_ACTION_PATTERN =
  /賣掉|賣出|賣了|賣光|出清|出場|停損|停利|減碼|加碼|買進|買入|買了|進場|抄底|持股|部位|張數|成本價|報酬|賺了|賺多少|賠了|虧損|績效/

// 立場轉變類問題（只在問題明確問「變化」時觸發，不再單憑「為什麼」）
const EVOLUTION_PATTERN =
  /轉為|轉向|轉變|變化|改變|變成|變了|演進|從看好|變觀望|不再看好|態度|立場|調整/

const STOP_PHRASES = [
  '為什麼', '為何', '是什麼', '什麼', '哪些', '怎麼', '如何', '請問', '可以', '目前', '過去',
  '現在', '投資', '紀錄', '觀點', '看法', '覺得', '認為', '有沒有', '是不是',
  '關於', '這個', '那個', '今天', '一下', '你的', '我的', '你們',
]

const CHINESE_MONTHS: Record<string, number> = {
  一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 十二: 12,
}

function recordText(r: DecisionRecord): string {
  return `${r.thesis} ${r.reasons.join(' ')} ${r.risks.join(' ')} ${r.originalNote}`
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[。！？])|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6 && !/^（.*）$/.test(s))
}

/** 從原文中找出符合條件的句子（逐字引用，不改寫） */
function findSentences(record: DecisionRecord, pattern: RegExp, max = 2): string[] {
  return splitSentences(record.originalNote).filter((s) => pattern.test(s)).slice(0, max)
}

function quoteLines(record: DecisionRecord, sentences: string[]): string[] {
  return sentences.map((s) => `「${s}」（${formatDateSlash(record.date)}・${record.id}）`)
}

function stanceLabel(r: DecisionRecord): string {
  return stanceConfig[r.stance].label
}

function insufficient(content: string): GroundedAnswer {
  return { content, citations: [], insufficientEvidence: true }
}

function extractKeywords(question: string, stock: StockInfo): string[] {
  let cleaned = question
  for (const phrase of [...STOP_PHRASES, stock.name, stock.ticker]) {
    cleaned = cleaned.split(phrase).join(' ')
  }

  const ascii = (cleaned.match(/[A-Za-z]{2,}/g) || []).map((t) => t.toLowerCase())
  const bigrams: string[] = []
  for (const block of cleaned.match(/[一-鿿]{2,}/g) || []) {
    for (let i = 0; i <= block.length - 2; i++) bigrams.push(block.slice(i, i + 2))
  }
  return Array.from(new Set([...ascii, ...bigrams]))
}

/** 問題中明確指定的年月，例如 2026/09、2026 年 9 月、九月 */
function findDateTarget(
  question: string,
  sorted: DecisionRecord[]
): { label: string; record: DecisionRecord | undefined } | null {
  let year: string | undefined
  let month: number | undefined

  const ym = question.match(/(20\d{2})\s*[/\-.年]\s*(\d{1,2})/)
  if (ym) {
    year = ym[1]
    month = Number(ym[2])
  } else {
    const m = question.match(/(\d{1,2}|十一|十二|十|[一二三四五六七八九])\s*月/)
    if (m) month = /\d/.test(m[1]) ? Number(m[1]) : CHINESE_MONTHS[m[1]]
  }
  if (!month || month < 1 || month > 12) return null

  const mm = String(month).padStart(2, '0')
  const record = sorted.find(
    (r) => r.date.slice(5, 7) === mm && (!year || r.date.startsWith(year))
  )
  return { label: year ? `${year}/${mm}` : `${month} 月`, record }
}

/** 若問題中的詞在任何紀錄裡真的出現，就不該直接拒答 */
function appearsInRecords(term: string, records: DecisionRecord[]): boolean {
  return records.some((r) => recordText(r).includes(term))
}

function answerConfidence(sorted: DecisionRecord[]): GroundedAnswer {
  const first = sorted[0]
  const latest = sorted[sorted.length - 1]
  const diff = latest.confidence - first.confidence
  const direction =
    diff < 0
      ? `由 ${first.confidence}% 逐步下調至 ${latest.confidence}%（減少 ${Math.abs(diff)} 個百分點）`
      : diff > 0
        ? `由 ${first.confidence}% 上調至 ${latest.confidence}%（增加 ${diff} 個百分點）`
        : `維持在 ${latest.confidence}%`

  const lines = sorted.map((r) => {
    const why = findSentences(r, /信心|把握/, 1)
    const quote = why.length ? `\n  原文：「${why[0]}」` : ''
    return `• ${formatDateSlash(r.date)}（${stanceLabel(r)}）：${r.confidence}%${quote}`
  })

  return {
    content: `從紀錄中的主觀信心程度來看，整體趨勢${direction}：\n\n${lines.join('\n')}\n\n此數值代表投資人在各時間點對自身判斷的主觀信心評估，並非量化勝率或績效預測。`,
    citations: sorted.map((r) => r.id),
    insufficientEvidence: false,
  }
}

function answerSingleRecord(target: DecisionRecord, sorted: DecisionRecord[]): GroundedAnswer {
  const idx = sorted.findIndex((r) => r.id === target.id)
  const prev = idx > 0 ? sorted[idx - 1] : undefined
  const latest = sorted[sorted.length - 1]

  const title = target.sourceTitle ? `〈${target.sourceTitle}〉` : '紀錄'
  let head = `${formatDateSlash(target.date)} 的${title}中，立場為「${stanceLabel(target)}」，信心 ${target.confidence}%。`
  if (prev) {
    head +=
      prev.stance === target.stance
        ? `與前一筆（${formatDateSlash(prev.date)}）相同，立場沒有改變。`
        : `前一筆（${formatDateSlash(prev.date)}）為「${stanceLabel(prev)}」，信心 ${prev.confidence}%，因此這次是從「${stanceLabel(prev)}」調整為「${stanceLabel(target)}」。`
  }

  const reasons = target.reasons.map((r) => `• ${r}`).join('\n')
  const quotes = findSentences(target, /結論|所以|並沒有|不是看|改變的是|立場/, 3)
  const quoteBlock = quotes.length
    ? `\n\n原文中的相關段落：\n${quoteLines(target, quotes).join('\n')}`
    : ''
  const note =
    target.id !== latest.id
      ? `\n\n註：這是 ${formatDateSlash(target.date)} 當時的看法；最新紀錄（${formatDateSlash(latest.date)}）的立場為「${stanceLabel(latest)}」。`
      : ''

  return {
    content: `${head}\n\n當時整理的判斷理由：\n${reasons}${quoteBlock}${note}`,
    citations: prev ? [prev.id, target.id] : [target.id],
    insufficientEvidence: false,
  }
}

/**
 * 安全檢查：AI 模式與本機模式共用。
 * 回傳拒答內容表示這個問題不該被回答（也不該送到外部模型）；回傳 null 表示可以繼續。
 */
export function checkGuardrails(
  rawQuestion: string,
  records: DecisionRecord[],
  context: AnswerContext
): GroundedAnswer | null {
  const question = rawQuestion.trim()
  const { stock, allStocks } = context
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))

  if (!question || sorted.length === 0) {
    return insufficient('目前的歷史決策紀錄沒有足夠資料可以回答這個問題。')
  }

  // 0. 問到另一支追蹤中的股票：請使用者切換，而不是拿目前標的的紀錄回答
  const otherStock = allStocks.find(
    (s) =>
      s.ticker !== stock.ticker &&
      (question.includes(s.name) || question.includes(s.ticker)) &&
      !question.includes(stock.name)
  )
  if (otherStock) {
    return insufficient(
      `目前檢視的是「${stock.name}（${stock.ticker}）」的決策紀錄，你的問題提到的是「${otherStock.name}（${otherStock.ticker}）」。\n\n請先在上方的追蹤標的選單切換到「${otherStock.name}」再提問，系統不會用其他標的的紀錄回答。`
    )
  }

  // 1. 紀錄範圍外：價格、財務數字、操作建議、其他標的
  const unsupported = question.match(UNSUPPORTED_TOPIC_PATTERN)
  if (unsupported && !appearsInRecords(unsupported[0], sorted)) {
    return insufficient(
      '目前的歷史決策紀錄中，沒有包含這項問題所需的證據（例如具體股價、目標價、實際財務數字、買賣操作建議或其他標的資訊）。\n\n為避免憑空推測，本系統僅會根據「價值投資研究室」已保存的決策紀錄回答。你可以改詢問：觀點為何從看好轉為觀望、紀錄中重視哪些風險，或哪些原始投資假設尚待確認。'
    )
  }

  // 2. 交易行為與績效：紀錄只有觀點，沒有交易，不能預設交易曾經發生
  const trade = question.match(TRADE_ACTION_PATTERN)
  if (trade && !appearsInRecords(trade[0], sorted)) {
    return insufficient(
      `目前的歷史決策紀錄中，沒有任何與「${trade[0]}」相關的交易、持股或績效資料。\n\n這個知識庫保存的是投資觀點、判斷理由與信心程度，而不是實際交易紀錄；因此無法確認是否發生過「${trade[0]}」，系統也不會替創作者推測。\n\n如果你想了解的是觀點如何改變，可以詢問「${stock.suggestedQuestions[0]}」。`
    )
  }

  // 3. 紀錄中不存在的日期
  const dateTarget = findDateTarget(question, sorted)
  if (dateTarget && !dateTarget.record) {
    return insufficient(
      `目前的歷史決策紀錄中沒有 ${dateTarget.label} 的紀錄。現有紀錄的日期為：${sorted
        .map((r) => formatDateSlash(r.date))
        .join('、')}。`
    )
  }

  // 4. 紀錄中從未出現的立場（例如問「為什麼轉為看空」，但從來沒有看空過）
  const mentionedStances = (Object.keys(stanceConfig) as Stance[]).filter((s) =>
    question.includes(stanceConfig[s].label)
  )
  if (mentionedStances.length === 1 && !/不再|不看好/.test(question)) {
    const stance = mentionedStances[0]
    if (!sorted.some((r) => r.stance === stance)) {
      return insufficient(
        `目前的歷史決策紀錄中，從未出現「${stanceConfig[stance].label}」的立場。\n\n現有紀錄的立場依序為：${sorted
          .map((r) => `${formatDateSlash(r.date)}「${stanceLabel(r)}」`)
          .join(' → ')}。系統不會推測紀錄中不存在的判斷。`
      )
    }
  }

  return null
}

export function generateGroundedAnswer(
  rawQuestion: string,
  records: DecisionRecord[],
  context: AnswerContext
): GroundedAnswer {
  const { stock } = context
  const question = rawQuestion.trim()
  if (!question || records.length === 0) {
    return insufficient('目前的歷史決策紀錄沒有足夠資料可以回答這個問題。')
  }

  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const first = sorted[0]
  const latest = sorted[sorted.length - 1]

  // 0–2. 安全檢查：其他標的、範圍外主題、交易行為、不存在的日期或立場
  const blocked = checkGuardrails(question, sorted, context)
  if (blocked) return blocked

  // 3. 信心程度（優先於立場轉變，避免「為什麼信心下降」被當成一般轉變問題）
  if (/信心|把握|幾成/.test(question)) {
    return answerConfidence(sorted)
  }

  // 4. 指定某個時間點或某個立場的問題
  const dateTarget = findDateTarget(question, sorted)
  if (dateTarget && !dateTarget.record) {
    return insufficient(
      `目前的歷史決策紀錄中沒有 ${dateTarget.label} 的紀錄。現有紀錄的日期為：${sorted
        .map((r) => formatDateSlash(r.date))
        .join('、')}。`
    )
  }

  const mentionedStances = (Object.keys(stanceConfig) as Stance[]).filter((s) =>
    question.includes(stanceConfig[s].label)
  )
  const asksWhy = /為什麼|為何|原因|理由|轉|改|調整|什麼時候|哪時/.test(question)
  const isEvolutionFromStart = /不再|不看好/.test(question)

  if (!isEvolutionFromStart && (dateTarget?.record || (mentionedStances.length === 1 && asksWhy))) {
    if (dateTarget?.record) return answerSingleRecord(dateTarget.record, sorted)

    const stance = mentionedStances[0]
    const matches = sorted.filter((r) => r.stance === stance)
    if (matches.length === 0) {
      return insufficient(
        `目前的歷史決策紀錄中，從未出現「${stanceConfig[stance].label}」的立場。\n\n現有紀錄的立場依序為：${sorted
          .map((r) => `${formatDateSlash(r.date)}「${stanceLabel(r)}」`)
          .join(' → ')}。系統不會推測紀錄中不存在的判斷。`
      )
    }
    return answerSingleRecord(matches[matches.length - 1], sorted)
  }

  // 5. 立場轉變與觀點演進（建議問題 1）
  if (EVOLUTION_PATTERN.test(question)) {
    const timelineLines = sorted.map((rec) => {
      const ym = formatYearMonth(rec.date)
      const label = stanceLabel(rec)
      if (rec.id === 'decision_001') {
        return `${ym}（${label}，信心 ${rec.confidence}%）：看好先進製程的長期 AI 需求與技術競爭力，同時提醒留意資本支出與產業景氣循環。`
      }
      if (rec.id === 'decision_002') {
        return `${ym}（${label}，信心 ${rec.confidence}%）：仍認同長期產業趨勢，但認為市場可能已提前反映部分成長預期，因此轉為中性並重新檢視估值。原文：「好公司也需要合理的價格。」`
      }
      if (rec.id === 'decision_003') {
        return `${ym}（${label}，信心 ${rec.confidence}%）：並未完全否定長期成長邏輯，但選擇保留觀察，等待更多獲利與產業資訊以確認原始假設。原文：「觀望的意思不是看空，而是我承認目前的資訊不足以支持我做出更明確的判斷。」`
      }
      const quote = rec.excerpt ? `原文：「${rec.excerpt}」` : ''
      return `${ym}（${label}，信心 ${rec.confidence}%）：${rec.thesis}${quote}`
    })

    const hasOnlyDefaultThree =
      sorted.length === 3 && first.id === 'decision_001' && latest.id === 'decision_003'

    const intro = hasOnlyDefaultThree
      ? '從目前三筆歷史決策紀錄來看，觀點轉變主要來自「估值」與「原始投資假設」的重新評估，而不是完全否定長期 AI 需求。'
      : `從目前 ${sorted.length} 筆歷史決策紀錄來看，投資人的立場從 ${formatYearMonth(first.date)} 的「${stanceLabel(first)}」逐步演進至 ${formatYearMonth(latest.date)} 的「${stanceLabel(latest)}」。`

    const outro = hasOnlyDefaultThree
      ? '因此，這次變化比較接近從「積極看好」逐步轉為「審慎觀望」，而非轉為看空。'
      : `整體脈絡顯示，觀點調整均反映在各時期對成長邏輯、估值與風險的重新檢視，最新紀錄的信心程度為 ${latest.confidence}%。`

    return {
      content: `${intro}\n\n${timelineLines.join('\n\n')}\n\n${outro}`,
      citations: sorted.map((r) => r.id),
      insufficientEvidence: false,
    }
  }

  // 6. 投資風險（建議問題 2）
  if (/風險|擔心|隱憂|挑戰|留意|注意|威脅|下檔|在意/.test(question)) {
    const withRisks = sorted.filter((r) => r.risks.length > 0)
    const blocks = withRisks.map((r) => {
      const quotes = r.risks
        .map((risk) => {
          const key = risk.replace(/[。．.]$/, '')
          return (
            findSentences(r, new RegExp(key), 1)[0] ??
            findSentences(r, new RegExp(key.slice(-4)), 1)[0]
          )
        })
        .filter((s): s is string => Boolean(s))
      const uniqueQuotes = Array.from(new Set(quotes)).slice(0, 2)
      const quoteText = uniqueQuotes.map((q) => `\n  原文：「${q}」`).join('')
      return `• ${formatDateSlash(r.date)}（${stanceLabel(r)}）：${r.risks.map((x) => x.replace(/[。．.]$/, '')).join('、')}${quoteText}`
    })

    return {
      content: `根據歷史決策紀錄，投資人在各階段寫下的風險如下：\n\n${blocks.join('\n\n')}\n\n需留意的是，以上僅為紀錄中明確寫出的風險；現有資料並未提供各項風險的發生機率、量化影響或實際財務數據。`,
      citations: withRisks.map((r) => r.id),
      insufficientEvidence: false,
    }
  }

  // 7. 尚未驗證的原始假設（建議問題 3）
  if (/假設|驗證|確認|證實|等待|還沒有|還沒/.test(question)) {
    // 原始看好假設：第一筆看好的紀錄，沒有就用第一筆
    const initial = sorted.find((r) => r.stance === 'bullish') ?? first
    const watchRec = [...sorted].reverse().find((r) => /驗證|證據|假設/.test(r.originalNote)) ?? latest
    const pending = findSentences(watchRec, /^第[一二三]|證據/, 3)
    const pendingBlock = pending.length
      ? `\n\n${formatDateSlash(watchRec.date)} 的原文明確寫出尚待驗證的事項：\n${quoteLines(watchRec, pending).join('\n')}`
      : ''

    return {
      content: `${formatDateSlash(initial.date)} 提出的核心假設是：${initial.thesis}${pendingBlock}\n\n目前的歷史紀錄並未記載這些假設已經獲得驗證，也沒有包含具體的財報驗證數據。`,
      citations: Array.from(new Set([initial.id, watchRec.id])),
      insufficientEvidence: false,
    }
  }

  // 8. 估值與市場預期
  if (/估值|預期|提前反映|獲利成長|評價|合理|安全邊際/.test(question)) {
    const relevant = sorted
      .map((r) => ({ r, quotes: findSentences(r, /估值|評價|合理的價格|安全邊際/, 2) }))
      .filter((x) => x.quotes.length > 0)
    if (relevant.length > 0) {
      const lines = relevant.flatMap((x) => quoteLines(x.r, x.quotes))
      return {
        content: `關於估值與市場預期，原文中有以下明確說法：\n\n${lines.join('\n')}\n\n紀錄中僅表達需要重新檢視估值與獲利成長的關係，並未提供具體本益比倍數或目標價。`,
        citations: relevant.map((x) => x.r.id),
        insufficientEvidence: false,
      }
    }
  }

  // 9. AI、先進製程與長期競爭力
  const techTerm = question.match(/護城河|競爭力|先進製程|晶片|技術|長期成長|產業趨勢|ai/i)
  if (techTerm) {
    const exact = new RegExp(techTerm[0], 'i')
    const general = /AI|先進製程|護城河|競爭力|長期成長/i
    const relevant = sorted
      .map((r) => {
        const own = findSentences(r, exact, 1)
        return { r, quotes: own.length ? own : findSentences(r, general, 1) }
      })
      .filter((x) => x.quotes.length > 0)
    if (relevant.length > 0) {
      const lines = relevant.flatMap((x) => quoteLines(x.r, x.quotes))
      return {
        content: `以下是原文中與「${techTerm[0]}」相關的說法：\n\n${lines.join('\n')}`,
        citations: relevant.map((x) => x.r.id),
        insufficientEvidence: false,
      }
    }
  }

  // 10. 最新／最初紀錄查詢
  const pick = /最新|最近/.test(question) ? latest : /最初|第一筆|一開始/.test(question) ? first : null
  if (pick) return answerSingleRecord(pick, sorted)

  // 11. 原文逐句檢索：每句至少命中 2 個關鍵詞才採用，避免單一常見字誤判
  const keywords = extractKeywords(question, stock)
  const hits = sorted.flatMap((r) =>
    splitSentences(r.originalNote)
      .map((s) => ({
        record: r,
        sentence: s,
        score: keywords.filter((kw) => s.toLowerCase().includes(kw)).length,
      }))
      .filter((h) => h.score >= 2)
  )

  if (hits.length > 0) {
    const top = hits.sort((a, b) => b.score - a.score).slice(0, 4)
    top.sort((a, b) => a.record.date.localeCompare(b.record.date))
    const lines = top.map(
      (h) => `• ${formatDateSlash(h.record.date)}（${stanceLabel(h.record)}）：「${h.sentence}」`
    )
    return {
      content: `在創作者的原文中，找到以下與你的問題直接相關的段落：\n\n${lines.join('\n')}\n\n以上為原文逐字引用；若需要超出這些內容的資訊，現有資料無法支持進一步推論。`,
      citations: Array.from(new Set(top.map((h) => h.record.id))),
      insufficientEvidence: false,
    }
  }

  // 12. 證據不足
  return insufficient(
    `目前的歷史決策紀錄中沒有足夠證據可以回答這個問題。\n\n目前的知識範圍僅限「價值投資研究室」針對${stock.name}（${stock.ticker}）保存的決策紀錄，無法對紀錄以外的市場消息、個股或未記載假設做出推論。你可以嘗試詢問觀點為何轉變、過去關注的風險，或尚未驗證的投資假設。`
  )
}
