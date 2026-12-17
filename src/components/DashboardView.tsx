import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import {
  formatDateSlash,
  suggestedQuestions,
} from '../data/mockRepository'
import type { ActiveTab, DecisionRecord, StockInfo } from '../types/decision'
import { DecisionTimeline } from './DecisionTimeline'
import { OverviewCards } from './OverviewCards'
import { StanceBadge } from './StanceBadge'

interface DashboardViewProps {
  stock: StockInfo
  records: DecisionRecord[]
  selectedRecordId: string | null
  onSelectRecord: (record: DecisionRecord) => void
  onNavigateTab: (tab: ActiveTab) => void
  onAskFromDashboard: (question: string) => void
}

export function DashboardView({
  stock,
  records,
  selectedRecordId,
  onSelectRecord,
  onNavigateTab,
  onAskFromDashboard,
}: DashboardViewProps) {
  const [quickInput, setQuickInput] = useState('')
  const sortedDesc = [...records].sort((a, b) => b.date.localeCompare(a.date))

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!quickInput.trim()) return
    onAskFromDashboard(quickInput.trim())
    setQuickInput('')
  }

  return (
    <div className="space-y-6">
      <OverviewCards stock={stock} records={records} />

      {/* Main 2-column grid: Timeline + Quick Ask */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Thesis Evolution Timeline */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
          <div className="flex items-center justify-between gap-2 pb-4">
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Thesis Evolution Timeline
              </div>
              <h2 className="mt-0.5 text-base font-bold text-navy-900">
                投資觀點時間軸（點選節點查看詳情）
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('thesis')}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-navy-700 transition-colors hover:bg-slate-100"
            >
              完整檢視
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <DecisionTimeline
            records={records}
            selectedId={selectedRecordId}
            onSelectRecord={onSelectRecord}
            compact
          />
        </section>

        {/* Grounded AI Q&A Quick Launcher */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-emerald-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Ask the Investor
                </div>
                <h2 className="text-base font-bold text-navy-900">詢問投資人</h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="h-3 w-3" />
              附來源引用
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
            <p className="font-semibold text-navy-900">
              想快速掌握觀點轉折或歷史風險？
            </p>
            <p className="mt-1">
              點擊下方建議問題或直接提問，AI 將嚴格根據歷史決策紀錄整理回答，並附上可點擊之原始來源。
            </p>
          </div>

          {/* Suggested Questions — immediately submits & opens Ask view */}
          <div className="mt-4 space-y-2">
            <div className="text-[11px] font-semibold text-slate-400">建議問題</div>
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onAskFromDashboard(q)}
                className="group flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-navy-900 transition-all hover:border-navy-700 hover:bg-slate-50"
              >
                <span>{q}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-navy-800" />
              </button>
            ))}
          </div>

          {/* Direct Input */}
          <form onSubmit={handleQuickSubmit} className="mt-auto pt-4">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 focus-within:border-navy-700 focus-within:bg-white">
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="輸入自訂問題並送出…"
                className="w-full bg-transparent px-2.5 py-1.5 text-xs text-navy-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!quickInput.trim()}
                aria-label="送出問題"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white transition-colors hover:bg-navy-800 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Recent Decisions Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Recent Decision Records
            </div>
            <h2 className="mt-0.5 text-base font-bold text-navy-900">
              近期歷史決策紀錄
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('thesis')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
          >
            <Clock3 className="h-3.5 w-3.5" />
            查看全部 ({records.length})
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {sortedDesc.map((rec) => {
            const isSelected = rec.id === selectedRecordId
            return (
              <button
                key={rec.id}
                type="button"
                onClick={() => onSelectRecord(rec)}
                className={`flex w-full flex-wrap items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors sm:flex-nowrap ${
                  isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                }`}
              >
                <span className="w-24 shrink-0 font-mono text-xs font-semibold text-slate-600">
                  {formatDateSlash(rec.date)}
                </span>
                <StanceBadge stance={rec.stance} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy-900">
                  {rec.thesis}
                </span>
                <span className="shrink-0 font-mono text-xs text-slate-500">
                  信心 <strong className="text-navy-900">{rec.confidence}%</strong>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-300" />
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
