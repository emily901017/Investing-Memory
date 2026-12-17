import { useEffect, useRef, type FormEvent } from 'react'
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  FileText,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  formatDateSlash,
  stanceConfig,
} from '../data/mockRepository'
import type { ChatMessage, DecisionRecord, StockInfo } from '../types/decision'
import type { AiStatus } from '../utils/aiClient'
import { StanceBadge } from './StanceBadge'

interface AskInvestorViewProps {
  stock: StockInfo
  records: DecisionRecord[]
  messages: ChatMessage[]
  aiStatus: AiStatus
  isAnswering: boolean
  questionInput: string
  onChangeInput: (val: string) => void
  onSubmitQuestion: (question: string) => void
  onClearMessages: () => void
  onOpenCitation: (recordId: string) => void
  activeCitedId: string | null
}

const engineLabel: Record<NonNullable<ChatMessage['engine']>, string> = {
  ai: 'OpenAI 依據原文生成',
  local: '本機規則依據紀錄整理',
  guardrail: '本機安全檢查',
  fallback: 'AI 暫時無法使用 · 改用本機規則',
}

export function AskInvestorView({
  stock,
  records,
  messages,
  aiStatus,
  isAnswering,
  questionInput,
  onChangeInput,
  onSubmitQuestion,
  onClearMessages,
  onOpenCitation,
  activeCitedId,
}: AskInvestorViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const boundaryQuestion = `${stock.name}今年的合理目標價是多少元？現在可以買進嗎？`
  const sortedRecords = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const recordById = Object.fromEntries(sortedRecords.map((r) => [r.id, r]))

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!questionInput.trim() || isAnswering) return
    onSubmitQuestion(questionInput)
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Main Chat Panel */}
      <section className="flex min-h-[620px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-emerald-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-navy-900">詢問投資人 AI 助理</h2>
              <p className="text-xs text-slate-500">
                所有回答皆嚴格根據歷史決策紀錄整理，並附上可點擊之原始來源引用
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                aiStatus.enabled
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
              title={
                aiStatus.enabled
                  ? '由 OpenAI 依據原文回答；範圍外問題由本機安全檢查直接拒答'
                  : '未設定 OPENAI_API_KEY，使用本機規則引擎'
              }
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {aiStatus.enabled ? `OpenAI 模式 · ${aiStatus.model}` : '本機規則模式'}
            </span>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearMessages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
                title="清除對話紀錄"
              >
                <Trash2 className="h-3.5 w-3.5" />
                清除對話
              </button>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-5 overflow-y-auto bg-slate-50/40 p-5"
          style={{ maxHeight: '500px' }}
        >
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-lg flex-col items-center py-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900/5 text-navy-800">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-navy-900">
                針對「價值投資研究室」的歷史決策提問
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                點選下方建議問題，或輸入你的疑問。你可以隨時點擊回答附帶的來源標籤，直接核對創作者的原始紀錄。
              </p>

              <div className="mt-6 grid w-full gap-2.5 text-left">
                {stock.suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSubmitQuestion(q)}
                    disabled={isAnswering}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-navy-900 shadow-2xs transition-all hover:border-navy-700 hover:bg-slate-50"
                  >
                    <span>{q}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy-800" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-emerald-400">
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] space-y-2.5 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-navy-900">
                        {engineLabel[msg.engine ?? 'local']}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        非創作者即時回覆 · 請點擊下方引用核對原文
                      </span>
                    </div>
                  )}

                  {msg.pending ? (
                    <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-500 shadow-2xs">
                      <Loader2 className="h-4 w-4 animate-spin text-navy-700" />
                      正在根據原文整理回答…
                    </div>
                  ) : (
                  <div
                    className={`rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'rounded-tr-sm bg-navy-900 text-white shadow-xs'
                        : msg.insufficientEvidence
                          ? 'rounded-tl-sm border border-amber-200 bg-amber-50/70 text-slate-800'
                          : 'rounded-tl-sm border border-slate-200 bg-white text-slate-800 shadow-2xs'
                    }`}
                  >
                    {msg.content.split('\n').map((line, i) => (
                      <p key={i} className={line ? 'mb-2 last:mb-0' : 'h-2'}>
                        {line}
                      </p>
                    ))}
                  </div>
                  )}

                  {/* Clickable Source Citations */}
                  {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                    <div className="rounded-xl border border-slate-200/90 bg-white p-3">
                      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                        <BookOpen className="h-3.5 w-3.5 text-navy-700" />
                        <span>可追溯之原始決策來源（點擊檢視原始紀錄）</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {msg.citations.map((cid) => {
                          const rec = recordById[cid]
                          const isActive = activeCitedId === cid
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => onOpenCitation(cid)}
                              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                                isActive
                                  ? 'border-navy-800 bg-navy-900 text-white shadow-xs'
                                  : 'border-slate-200 bg-slate-50 text-navy-900 hover:border-navy-700 hover:bg-white'
                              }`}
                            >
                              <FileText className="h-3.5 w-3.5 shrink-0" />
                              <span className="font-mono">
                                [{rec ? formatDateSlash(rec.date) : cid}]
                              </span>
                              <span
                                className={
                                  isActive ? 'text-slate-300' : 'text-slate-500'
                                }
                              >
                                {cid}
                              </span>
                              {rec && (
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                    isActive
                                      ? 'bg-white/15 text-white'
                                      : stanceConfig[rec.stance].badgeClass
                                  }`}
                                >
                                  {stanceConfig[rec.stance].label}
                                </span>
                              )}
                              <ArrowUpRight className="h-3 w-3 shrink-0" />
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Insufficient Evidence Notice */}
                  {msg.role === 'assistant' && msg.insufficientEvidence && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>現有歷史紀錄不足以支持此問題的回答，系統未進行推測。</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick-ask Suggestions Bar when conversation is active */}
        {messages.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-2.5">
            <span className="text-[11px] font-semibold text-slate-400">建議提問：</span>
            {stock.suggestedQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onSubmitQuestion(q)}
                    disabled={isAnswering}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-navy-700 hover:text-navy-900"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={handleFormSubmit}
          className="border-t border-slate-200 bg-white p-4"
        >
          <div className="flex items-end gap-2.5">
            <textarea
              value={questionInput}
              onChange={(e) => onChangeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  if (questionInput.trim() && !isAnswering) {
                    onSubmitQuestion(questionInput)
                  }
                }
              }}
              rows={2}
              placeholder="輸入你想詢問的問題，例如：為什麼信心程度從 80% 降到 55%？或試問超出紀錄的問題（如目標價）測試邊界…"
              className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-700/10"
            />
            <button
              type="submit"
              disabled={!questionInput.trim() || isAnswering}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
              <span>送出</span>
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Enter 送出 · Shift + Enter 換行</span>
            <span>
              {aiStatus.enabled ? 'OpenAI 依據原文回答' : '本機檢索示範'} · 回答不構成投資建議
            </span>
          </div>
        </form>
      </section>

      {/* Right Context Sidebar: Knowledge Base Scope */}
      <aside className="space-y-4 lg:col-span-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Knowledge Scope
          </div>
          <h3 className="mt-1 text-base font-bold text-navy-900">
            {stock.name} ({stock.ticker}) 知識庫範圍
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            AI 助理僅檢索以下 {sortedRecords.length} 筆歷史決策紀錄。點選任一紀錄即可在右側開啟原文檢視。
          </p>

          <div className="mt-4 divide-y divide-slate-100 border-y border-slate-100">
            {sortedRecords.map((rec) => {
              const isSelected = activeCitedId === rec.id
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onOpenCitation(rec.id)}
                  className={`flex w-full items-center justify-between gap-2 py-3 text-left transition-colors hover:bg-slate-50 ${
                    isSelected ? 'bg-slate-50' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-navy-900">
                        {formatDateSlash(rec.date)}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {rec.id}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {rec.thesis}
                    </p>
                  </div>
                  <StanceBadge stance={rec.stance} />
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              當提問超出上述紀錄範圍（例如詢問目標價、實際 EPS 或其他個股），系統將明確告知證據不足。
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h4 className="text-xs font-bold text-navy-900">試試測試「無證據」邊界</h4>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            點選以下範例，確認系統在缺乏歷史紀錄證據時不會虛構財務事實：
          </p>
          <button
            type="button"
            onClick={() => onSubmitQuestion(boundaryQuestion)}
            disabled={isAnswering}
            className="mt-3 flex w-full items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/80 px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-navy-700 hover:bg-white hover:text-navy-900"
          >
            <span>{boundaryQuestion}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          </button>
        </div>
      </aside>
    </div>
  )
}
