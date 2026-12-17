import { ChevronRight, Sparkles } from 'lucide-react'
import { formatDateSlash, stanceConfig } from '../data/mockRepository'
import type { DecisionRecord } from '../types/decision'
import { StanceBadge } from './StanceBadge'

interface DecisionTimelineProps {
  records: DecisionRecord[]
  selectedId: string | null
  onSelectRecord: (record: DecisionRecord) => void
  compact?: boolean
}

export function DecisionTimeline({
  records,
  selectedId,
  onSelectRecord,
  compact = false,
}: DecisionTimelineProps) {
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="relative" role="list" aria-label="投資觀點時間軸">
      {sorted.map((record, index) => {
        const isSelected = record.id === selectedId
        const isLast = index === sorted.length - 1
        const cfg = stanceConfig[record.stance]

        return (
          <div key={record.id} role="listitem" className="relative flex gap-4">
            {/* Vertical connector column */}
            <div className="flex w-6 shrink-0 flex-col items-center">
              <div
                className={`z-10 mt-5 h-3.5 w-3.5 rounded-full border-2 border-white transition-all ${
                  cfg.dotClass
                } ${isSelected ? `ring-4 ${cfg.ringClass} scale-110` : 'ring-1 ring-slate-200'}`}
              />
              {!isLast && (
                <div className="my-1 w-0.5 flex-1 bg-slate-200" aria-hidden="true" />
              )}
            </div>

            {/* Clickable Timeline Node Card */}
            <button
              type="button"
              onClick={() => onSelectRecord(record)}
              aria-pressed={isSelected}
              className={`group mb-3.5 flex w-full flex-col rounded-xl border text-left transition-all ${
                compact ? 'p-4' : 'p-5'
              } ${
                isSelected
                  ? 'border-navy-700 bg-slate-50/90 shadow-sm ring-1 ring-navy-700/15'
                  : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <time className="font-mono text-xs font-semibold text-slate-700">
                    {formatDateSlash(record.date)}
                  </time>
                  <StanceBadge stance={record.stance} />
                  {record.isUserCreated && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                      <Sparkles className="h-3 w-3" />
                      本機新增
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    {record.id}
                  </span>
                  <ChevronRight
                    className={`h-4 w-4 transition-transform ${
                      isSelected
                        ? 'translate-x-0.5 text-navy-800'
                        : 'text-slate-300 group-hover:translate-x-0.5 group-hover:text-slate-500'
                    }`}
                  />
                </div>
              </div>

              <h3
                className={`mt-2.5 font-semibold leading-relaxed text-navy-900 ${
                  compact ? 'text-sm' : 'text-[15px]'
                }`}
              >
                {record.thesis}
              </h3>

              {!compact && (
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  原文摘錄：「{record.excerpt ?? record.originalNote}」
                </p>
              )}

              {/* Confidence meter */}
              <div className="mt-3.5 flex items-center gap-3">
                <span className="text-xs text-slate-500">信心程度</span>
                <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${cfg.barClass}`}
                    style={{ width: `${record.confidence}%` }}
                  />
                </div>
                <span className="font-mono text-xs font-semibold text-navy-900">
                  {record.confidence}%
                </span>
                <span className="ml-auto text-xs font-medium text-navy-700 opacity-0 transition-opacity group-hover:opacity-100">
                  {isSelected ? '檢視中' : '查看詳情'}
                </span>
              </div>
            </button>
          </div>
        )
      })}
    </div>
  )
}
