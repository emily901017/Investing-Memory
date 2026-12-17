import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Sparkles,
  X,
} from 'lucide-react'
import { formatDateSlash, stanceConfig } from '../data/mockRepository'
import type { DecisionRecord } from '../types/decision'
import { StanceBadge } from './StanceBadge'

interface DecisionDetailPanelProps {
  record: DecisionRecord | null
  open: boolean
  mode: 'docked' | 'drawer'
  onClose: () => void
  onViewInTimeline?: (record: DecisionRecord) => void
}

export function DecisionDetailPanel({
  record,
  open,
  mode,
  onClose,
  onViewInTimeline,
}: DecisionDetailPanelProps) {
  const [expanded, setExpanded] = useState(false)

  // 切換到另一筆紀錄時，原文回到收合狀態
  useEffect(() => {
    setExpanded(false)
  }, [record?.id])

  if (!record) return null

  const cfg = stanceConfig[record.stance]
  const paragraphs = record.originalNote
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
  const charCount = record.originalNote.replace(/\s/g, '').length
  const canCollapse = charCount > 160

  const panelBody = (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Decision Record Detail
          </div>
          <h2 className="text-sm font-bold text-navy-900">歷史決策詳情</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          aria-label="關閉決策詳情面板"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {/* Date & Source ID */}
        <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-navy-900">
            <Calendar className="h-3.5 w-3.5 text-slate-500" />
            <span className="font-mono">{formatDateSlash(record.date)}</span>
          </div>
          <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">
            {record.id}
          </span>
        </div>

        {/* Stock & Stance */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-sm font-bold text-white">
              {record.company.slice(0, 1)}
            </div>
            <div>
              <div className="text-sm font-bold text-navy-900">
                {record.company}{' '}
                <span className="font-mono text-xs font-medium text-slate-500">
                  {record.stock}
                </span>
              </div>
              <div className="text-xs text-slate-500">{cfg.shortDesc}</div>
            </div>
          </div>
          <StanceBadge stance={record.stance} size="md" />
        </div>

        {/* Structured Summary Section (Clearly labeled as structured summary) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-navy-800">
              <Sparkles className="h-3 w-3 text-navy-700" />
              結構化觀點整理
            </span>
            <span className="text-[11px] text-slate-400">系統結構化欄位</span>
          </div>

          {/* Thesis */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">核心投資觀點</h3>
            <p className="mt-1.5 text-[15px] font-semibold leading-relaxed text-navy-900">
              {record.thesis}
            </p>
          </div>

          {/* Confidence */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-slate-600">信心程度</span>
              <div className="font-mono text-lg font-bold text-navy-900">
                {record.confidence}
                <span className="text-xs font-normal text-slate-400"> / 100</span>
              </div>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all duration-300 ${cfg.barClass}`}
                style={{ width: `${record.confidence}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              代表創作者於 {formatDateSlash(record.date)} 記錄此觀點時的主觀信心水準。
            </p>
          </div>

          {/* Reasons */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">判斷理由</h3>
            <ul className="mt-2 space-y-2">
              {record.reasons.map((reason, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Risks */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">關注風險因素</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {record.risks.map((risk, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/90 px-3 py-1.5 text-xs font-medium text-amber-900"
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  {risk}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Original KOL Source Note — Visually distinct from AI summary */}
        <div className="rounded-xl border border-navy-900/15 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-navy-900">
              <BookOpen className="h-4 w-4 text-navy-700" />
              <span>{record.sourceLabel}</span>
            </div>
            <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[10px] font-semibold text-white">
              KOL 歷史原文
            </span>
          </div>

          {record.sourceTitle && (
            <div className="mt-3">
              {record.sourceType && (
                <div className="text-[11px] font-medium text-slate-500">
                  {record.sourceType}
                </div>
              )}
              <h3 className="mt-0.5 text-sm font-bold leading-snug text-navy-900">
                {record.sourceTitle}
              </h3>
            </div>
          )}

          <div className="relative mt-3">
            <blockquote
              className={`space-y-3 border-l-2 border-navy-700 pl-3 text-sm leading-relaxed text-slate-800 ${
                canCollapse && !expanded ? 'max-h-56 overflow-hidden' : ''
              }`}
            >
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </blockquote>
            {canCollapse && !expanded && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-50 to-transparent" />
            )}
          </div>

          {canCollapse && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  收合原文
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  展開全文（約 {charCount} 字）
                </>
              )}
            </button>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3 w-3" />
              來源編號：{record.id}
            </span>
            <span>{formatDateSlash(record.date)}</span>
          </div>
        </div>

        {onViewInTimeline && (
          <button
            type="button"
            onClick={() => onViewInTimeline(record)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            在完整時間軸中檢視此紀錄
          </button>
        )}
      </div>
    </div>
  )

  if (mode === 'docked') {
    if (!open) return null
    return (
      <>
        {/* Desktop docked panel */}
        <aside
          aria-label="歷史決策詳情"
          className="hidden xl:block xl:w-96 xl:shrink-0 xl:border-l xl:border-slate-200 xl:bg-white"
        >
          <div className="sticky top-0 h-screen overflow-hidden">{panelBody}</div>
        </aside>

        {/* Tablet/mobile slide-over drawer */}
        <div className="fixed inset-0 z-40 flex justify-end xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside
            aria-label="歷史決策詳情"
            className="relative z-10 h-full w-full max-w-md shadow-2xl"
          >
            {panelBody}
          </aside>
        </div>
      </>
    )
  }

  // Drawer mode (used when clicking citations in Ask the Investor)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="引用之原始決策紀錄"
        className="relative z-10 h-full w-full max-w-md border-l border-slate-200 shadow-2xl"
      >
        {panelBody}
      </aside>
    </div>
  )
}
