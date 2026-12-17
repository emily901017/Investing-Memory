import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Lightbulb,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { formatDateSlash, stanceConfig } from '../data/mockRepository'
import type { DecisionRecord, Stance } from '../types/decision'
import {
  createRecordFromDraft,
  parseDecisionNote,
  type ParsedDecisionDraft,
} from '../utils/decisionParser'
import { StanceBadge } from './StanceBadge'

interface CreatorWorkspaceViewProps {
  existingCount: number
  onSaveRecord: (record: DecisionRecord) => void
  onViewSavedInTimeline: (record: DecisionRecord) => void
}

const SAMPLE_NOTE =
  '持續追蹤先進製程產能與 AI 客戶需求，長期競爭優勢仍在，但近期仍需留意資本支出節奏與海外擴廠成本壓力，現階段維持審慎觀望，等待下一季獲利品質確認。'

export function CreatorWorkspaceView({
  existingCount,
  onSaveRecord,
  onViewSavedInTimeline,
}: CreatorWorkspaceViewProps) {
  const [rawNote, setRawNote] = useState('')
  const [draft, setDraft] = useState<ParsedDecisionDraft | null>(null)
  const [reasonsText, setReasonsText] = useState('')
  const [risksText, setRisksText] = useState('')
  const [lastSaved, setLastSaved] = useState<DecisionRecord | null>(null)

  const handleExtract = () => {
    if (!rawNote.trim()) return
    const parsed = parseDecisionNote(rawNote, existingCount)
    setDraft(parsed)
    setReasonsText(parsed.reasons.join('\n'))
    setRisksText(parsed.risks.join('\n'))
    setLastSaved(null)
  }

  const handleFillSample = () => {
    setRawNote(SAMPLE_NOTE)
    setDraft(null)
    setLastSaved(null)
  }

  const handleSave = () => {
    if (!draft) return
    const finalizedDraft: ParsedDecisionDraft = {
      ...draft,
      reasons: reasonsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      risks: risksText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    }

    const newRecord = createRecordFromDraft(finalizedDraft, existingCount + 1)
    onSaveRecord(newRecord)
    setLastSaved(newRecord)
    setDraft(null)
    setRawNote('')
    setReasonsText('')
    setRisksText('')
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Raw Note Input */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Creator Workspace · KOL Decision Input
              </div>
              <h2 className="mt-1 text-base font-bold text-navy-900">
                新增投資決策紀錄（台積電 2330）
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
              本機狀態示範
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            輸入創作者的研究筆記或口述整理文字，系統將在本機解析為結構化投資觀點、立場、理由與風險，並保留原始文字作為可追溯來源。
          </p>

          <div className="mt-5 flex items-center justify-between">
            <label
              htmlFor="creator-note-input"
              className="text-xs font-semibold text-navy-900"
            >
              原始筆記（將完整保存為 KOL 歷史原文）
            </label>
            <button
              type="button"
              onClick={handleFillSample}
              className="inline-flex items-center gap-1 text-xs font-medium text-navy-700 hover:underline"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              填入示範筆記
            </button>
          </div>

          <textarea
            id="creator-note-input"
            value={rawNote}
            onChange={(e) => {
              setRawNote(e.target.value)
              if (lastSaved) setLastSaved(null)
            }}
            rows={8}
            placeholder="輸入你的投資觀點或研究筆記……"
            className="mt-2 w-full flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-navy-900 placeholder:text-slate-400 focus:border-navy-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-700/10"
          />

          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>建議包含：目前立場、核心理由、以及需要留意的風險</span>
            <span className="font-mono">{rawNote.trim().length} 字</span>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={handleExtract}
              disabled={!rawNote.trim()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4 text-emerald-400" />
              AI 整理投資觀點
            </button>
            {rawNote && (
              <button
                type="button"
                onClick={() => {
                  setRawNote('')
                  setDraft(null)
                }}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3.5 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                title="清空輸入"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>

          {lastSaved && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  已儲存 {lastSaved.id}（{formatDateSlash(lastSaved.date)}）至本機決策時間軸與 AI 知識庫！
                </span>
              </div>
              <button
                type="button"
                onClick={() => onViewSavedInTimeline(lastSaved)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
              >
                前往時間軸檢視
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>解析流程完全於瀏覽器本機執行，儲存後無須重新整理頁面即可同步顯示。</span>
          </div>
        </section>

        {/* Right: Editable Structured Preview */}
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Structured Extraction Preview
              </div>
              <h2 className="mt-1 text-base font-bold text-navy-900">
                結構化預覽與編輯
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                draft
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border border-slate-200 bg-slate-50 text-slate-500'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  draft ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {draft ? '可編輯確認' : '等待整理'}
            </span>
          </div>

          {!draft ? (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-navy-900">
                結構化預覽將顯示於此處
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                在左側輸入研究筆記後，點選「AI 整理投資觀點」，即可預覽、微調立場與理由，並儲存至時間軸。
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {/* Preview header meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-navy-900">台積電 · 2330</span>
                <StanceBadge stance={draft.stance} />
              </div>

              {/* Date + Stance + Confidence */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="draft-date"
                    className="block text-xs font-semibold text-slate-600"
                  >
                    決策日期
                  </label>
                  <input
                    id="draft-date"
                    type="date"
                    value={draft.date}
                    onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-navy-900 focus:border-navy-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="draft-stance"
                    className="block text-xs font-semibold text-slate-600"
                  >
                    投資立場
                  </label>
                  <select
                    id="draft-stance"
                    value={draft.stance}
                    onChange={(e) =>
                      setDraft({ ...draft, stance: e.target.value as Stance })
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-navy-900 focus:border-navy-700 focus:outline-none"
                  >
                    {(Object.keys(stanceConfig) as Stance[]).map((key) => (
                      <option key={key} value={key}>
                        {stanceConfig[key].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="draft-confidence"
                    className="block text-xs font-semibold text-slate-600"
                  >
                    信心程度 (0–100)
                  </label>
                  <div className="mt-1.5 flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 focus-within:border-navy-700">
                    <input
                      id="draft-confidence"
                      type="number"
                      min={0}
                      max={100}
                      value={draft.confidence}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          confidence: Number(e.target.value),
                        })
                      }
                      className="w-full bg-transparent font-mono text-xs font-semibold text-navy-900 focus:outline-none"
                    />
                    <span className="text-xs text-slate-400">%</span>
                  </div>
                </div>
              </div>

              {/* Thesis */}
              <div>
                <label
                  htmlFor="draft-thesis"
                  className="block text-xs font-semibold text-slate-600"
                >
                  核心投資觀點
                </label>
                <textarea
                  id="draft-thesis"
                  rows={2}
                  value={draft.thesis}
                  onChange={(e) => setDraft({ ...draft, thesis: e.target.value })}
                  className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 bg-white p-3 text-sm text-navy-900 focus:border-navy-700 focus:outline-none"
                />
              </div>

              {/* Reasons */}
              <div>
                <label
                  htmlFor="draft-reasons"
                  className="block text-xs font-semibold text-slate-600"
                >
                  判斷理由 <span className="font-normal text-slate-400">（每行一項）</span>
                </label>
                <textarea
                  id="draft-reasons"
                  rows={3}
                  value={reasonsText}
                  onChange={(e) => setReasonsText(e.target.value)}
                  className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-navy-900 focus:border-navy-700 focus:outline-none"
                />
              </div>

              {/* Risks */}
              <div>
                <label
                  htmlFor="draft-risks"
                  className="block text-xs font-semibold text-slate-600"
                >
                  風險因素 <span className="font-normal text-slate-400">（每行一項）</span>
                </label>
                <textarea
                  id="draft-risks"
                  rows={2}
                  value={risksText}
                  onChange={(e) => setRisksText(e.target.value)}
                  className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-navy-900 focus:border-navy-700 focus:outline-none"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  取消預覽
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!draft.thesis.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-800 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                  儲存至本機決策紀錄
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
