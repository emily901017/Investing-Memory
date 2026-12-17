import {
  ArrowRight,
  CalendarClock,
  FileStack,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import {
  formatDateSlash,
  stanceConfig,
} from '../data/mockRepository'
import type { DecisionRecord, StockInfo } from '../types/decision'
import { StanceBadge } from './StanceBadge'

interface OverviewCardsProps {
  stock: StockInfo
  records: DecisionRecord[]
}

export function OverviewCards({ stock, records }: OverviewCardsProps) {
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))
  const first = sorted[0]
  const latest = sorted[sorted.length - 1]

  const firstCfg = stanceConfig[first.stance]
  const latestCfg = stanceConfig[latest.stance]
  const userCreatedCount = sorted.filter((r) => r.isUserCreated).length

  return (
    <section aria-label="標的與立場總覽" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Stock Card */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>追蹤標的</span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {stock.tag}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-lg font-bold text-white">
              {stock.logoChar}
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <h2 className="text-lg font-bold text-navy-900">{stock.name}</h2>
                <span className="font-mono text-sm font-semibold text-slate-500">
                  {stock.ticker}
                </span>
              </div>
              <p className="truncate text-xs text-slate-500">{stock.sector}</p>
            </div>
          </div>
          <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
            {stock.exchange} · 虛構追蹤範例
          </div>
        </div>

        {/* Current Stance */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>目前立場</span>
            <StanceBadge stance={latest.stance} />
          </div>
          <div className="mt-3">
            <div className={`text-2xl font-bold tracking-tight ${latestCfg.textClass}`}>
              {latestCfg.label}
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
              {latest.thesis}
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>當下信心程度</span>
            <span className="font-semibold text-navy-900">{latest.confidence}%</span>
          </div>
        </div>

        {/* Stance Evolution */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>立場演進</span>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div>
              <div className="text-[11px] text-slate-400">初始立場</div>
              <div className={`mt-0.5 text-xl font-bold ${firstCfg.textClass}`}>
                {firstCfg.label}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">最新立場</div>
              <div className={`mt-0.5 text-xl font-bold ${latestCfg.textClass}`}>
                {latestCfg.label}
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>{formatDateSlash(first.date)}</span>
            <span>→</span>
            <span>{formatDateSlash(latest.date)}</span>
          </div>
        </div>

        {/* Historical Decision Count */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>歷史決策紀錄</span>
            <FileStack className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-bold text-navy-900">{sorted.length}</span>
              <span className="text-sm font-medium text-slate-500">筆可追溯紀錄</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              每筆紀錄皆保留原始文字、理由與風險因子
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" />
              最近更新
            </span>
            <span className="font-semibold text-navy-900">
              {formatDateSlash(latest.date)}
            </span>
          </div>
        </div>
      </div>

      {/* AI Evolution Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-navy-800">
            <Sparkles className="h-3 w-3 text-navy-700" />
            AI 觀點演進摘要
          </span>
          <p className="text-sm font-medium text-slate-700">
            「{stock.thesisSummary}」
            {userCreatedCount > 0 && (
              <span className="ml-2 text-xs font-normal text-slate-500">
                （另有創作者新增之 {userCreatedCount} 筆本機紀錄，未納入此摘要）
              </span>
            )}
          </p>
        </div>
        <span className="text-[11px] text-slate-400">
          摘要由系統歸納，非原始逐字聲明
        </span>
      </div>
    </section>
  )
}
