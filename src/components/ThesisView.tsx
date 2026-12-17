import { ArrowRight, Sparkles } from 'lucide-react'
import {
  defaultThesisSummary,
  formatDateSlash,
  stanceConfig,
} from '../data/mockRepository'
import type { DecisionRecord, StockInfo } from '../types/decision'
import { DecisionTimeline } from './DecisionTimeline'

interface ThesisViewProps {
  stock: StockInfo
  records: DecisionRecord[]
  selectedRecordId: string | null
  onSelectRecord: (record: DecisionRecord) => void
  onAskAboutEvolution: () => void
}

export function ThesisView({
  stock,
  records,
  selectedRecordId,
  onSelectRecord,
  onAskAboutEvolution,
}: ThesisViewProps) {
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const first = sorted[0]
  const latest = sorted[sorted.length - 1]
  const firstCfg = stanceConfig[first.stance]
  const latestCfg = stanceConfig[latest.stance]

  return (
    <div className="space-y-5">
      {/* Compact Thesis Evolution Summary Banner */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-navy-900">
              {stock.name} ({stock.ticker})
            </span>
            <span className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-navy-800">
              <Sparkles className="h-3 w-3" />
              AI 演進摘要
            </span>
          </div>
          <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
            「{defaultThesisSummary}」
          </p>
          <p className="mt-1 text-xs text-slate-500">
            點選下方任一時間軸節點，即可在右側檢視完整判斷理由、風險因子與 KOL 原始紀錄。
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
          <div className="flex items-center gap-3">
            <div>
              <div className="text-[11px] text-slate-400">
                初始 ({formatDateSlash(first.date)})
              </div>
              <div className={`text-lg font-bold ${firstCfg.textClass}`}>
                {firstCfg.label}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">
                最新 ({formatDateSlash(latest.date)})
              </div>
              <div className={`text-lg font-bold ${latestCfg.textClass}`}>
                {latestCfg.label}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onAskAboutEvolution}
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            詢問 AI 為何轉變
          </button>
        </div>
      </div>

      {/* Full Connected Timeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Chronological Decision History
            </div>
            <h2 className="mt-0.5 text-base font-bold text-navy-900">
              {stock.name} ({stock.ticker}) 完整決策時間軸
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            共 {sorted.length} 筆歷史紀錄
          </span>
        </div>

        <DecisionTimeline
          records={sorted}
          selectedId={selectedRecordId}
          onSelectRecord={onSelectRecord}
        />
      </section>
    </div>
  )
}
