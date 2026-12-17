import { useEffect, useMemo, useState } from 'react'
import { Clock3, Sparkles } from 'lucide-react'
import { AskInvestorView } from './components/AskInvestorView'
import { CreatorWorkspaceView } from './components/CreatorWorkspaceView'
import { DashboardView } from './components/DashboardView'
import { DecisionDetailPanel } from './components/DecisionDetailPanel'
import { DisclaimerBanner } from './components/DisclaimerBanner'
import { Sidebar } from './components/Sidebar'
import { ThesisView } from './components/ThesisView'
import { TopHeader } from './components/TopHeader'
import {
  availableStocks,
  formatDateSlash,
  initialDecisionRecords,
} from './data/mockRepository'
import type { ActiveTab, ChatMessage, DecisionRecord } from './types/decision'
import { askAi, fetchAiStatus, type AiStatus } from './utils/aiClient'
import {
  checkGuardrails,
  generateGroundedAnswer,
  type GroundedAnswer,
} from './utils/qaEngine'

const pageMeta: Record<ActiveTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: '投資人決策總覽',
    subtitle: '不只看結論，更理解創作者的投資觀點如何形成、演進與調整。',
  },
  thesis: {
    title: '投資觀點時間軸',
    subtitle: '依時間順序檢視每次立場變化、信心程度、判斷理由與歷史原文。',
  },
  ask: {
    title: '詢問投資人',
    subtitle: '提出問題並獲得嚴格依據歷史決策紀錄整理、附可點擊來源的回答。',
  },
  creator: {
    title: '創作者工作區',
    subtitle: '輸入研究筆記並轉換為結構化決策紀錄，即時加入本機知識庫。',
  },
}

export default function App() {
  const [records, setRecords] = useState<DecisionRecord[]>(initialDecisionRecords)
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard')
  const [selectedTicker, setSelectedTicker] = useState<string>(
    availableStocks[0].ticker
  )
  // 實際顯示的紀錄會在下方依目前標的回退到最新一筆
  const [selectedRecordId, setSelectedRecordId] = useState<string>('')
  const [detailOpen, setDetailOpen] = useState<boolean>(true)
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false)

  // Grounded Q&A state：每支股票各自保留一段對話
  const [messagesByTicker, setMessagesByTicker] = useState<Record<string, ChatMessage[]>>({})
  const [questionInput, setQuestionInput] = useState<string>('')
  const [isAnswering, setIsAnswering] = useState(false)
  const [aiStatus, setAiStatus] = useState<AiStatus>({ enabled: false, model: null })

  useEffect(() => {
    fetchAiStatus().then(setAiStatus)
  }, [])

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => a.date.localeCompare(b.date)),
    [records]
  )

  const currentStock = useMemo(
    () =>
      availableStocks.find((s) => s.ticker === selectedTicker) ??
      availableStocks[0],
    [selectedTicker]
  )

  const stockRecords = useMemo(
    () => sortedRecords.filter((r) => r.stock === currentStock.ticker),
    [sortedRecords, currentStock]
  )

  const messages = messagesByTicker[currentStock.ticker] ?? []

  const selectedRecord = useMemo(
    () =>
      stockRecords.find((r) => r.id === selectedRecordId) ??
      stockRecords[stockRecords.length - 1] ??
      null,
    [stockRecords, selectedRecordId]
  )

  const latestDate = stockRecords[stockRecords.length - 1]?.date ?? ''

  const handleSelectTicker = (ticker: string) => {
    setSelectedTicker(ticker)
    setSelectedRecordId('')
    setDrawerOpen(false)
    setQuestionInput('')
  }

  const handleSelectTimelineRecord = (record: DecisionRecord) => {
    setSelectedRecordId(record.id)
    setDetailOpen(true)
  }

  const appendMessages = (ticker: string, ...items: ChatMessage[]) => {
    setMessagesByTicker((prev) => ({
      ...prev,
      [ticker]: [...(prev[ticker] ?? []), ...items],
    }))
  }

  const replaceMessage = (ticker: string, id: string, next: ChatMessage) => {
    setMessagesByTicker((prev) => ({
      ...prev,
      [ticker]: (prev[ticker] ?? []).map((m) => (m.id === id ? next : m)),
    }))
  }

  const handleSubmitQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim()
    if (!trimmed || isAnswering) return

    const now = new Date().toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
    })
    // 送出當下的標的與紀錄；回覆抵達前切換股票，回答仍歸在原本那支股票
    const ticker = currentStock.ticker
    const stock = currentStock
    const recordsAtAsk = stockRecords
    const context = { stock, allStocks: availableStocks }
    const stamp = Date.now()

    const userMsg: ChatMessage = {
      id: `user_${stamp}`,
      role: 'user',
      content: trimmed,
      timestamp: now,
    }
    const assistantId = `assistant_${stamp}`
    const toMessage = (
      answer: GroundedAnswer,
      engine: NonNullable<ChatMessage['engine']>
    ): ChatMessage => ({
      id: assistantId,
      role: 'assistant',
      content: answer.content,
      citations: answer.citations,
      insufficientEvidence: answer.insufficientEvidence,
      timestamp: now,
      engine,
    })

    setQuestionInput('')
    setActiveTab('ask')

    // 1. 本機安全檢查：被擋下的問題不會送到 OpenAI
    const blocked = checkGuardrails(trimmed, recordsAtAsk, context)
    if (blocked) {
      appendMessages(ticker, userMsg, toMessage(blocked, 'guardrail'))
      return
    }

    // 2. 沒有設定 key：使用本機規則引擎
    if (!aiStatus.enabled) {
      appendMessages(
        ticker,
        userMsg,
        toMessage(generateGroundedAnswer(trimmed, recordsAtAsk, context), 'local')
      )
      return
    }

    // 3. OpenAI 依據原文回答；失敗時改用本機規則
    appendMessages(ticker, userMsg, {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: now,
      pending: true,
    })
    setIsAnswering(true)
    try {
      const answer = await askAi(trimmed, stock, recordsAtAsk)
      replaceMessage(ticker, assistantId, toMessage(answer, 'ai'))
    } catch {
      replaceMessage(
        ticker,
        assistantId,
        toMessage(generateGroundedAnswer(trimmed, recordsAtAsk, context), 'fallback')
      )
    } finally {
      setIsAnswering(false)
    }
  }

  const handleOpenCitation = (recordId: string) => {
    const exists = stockRecords.some((r) => r.id === recordId)
    if (!exists) return
    setSelectedRecordId(recordId)
    setDrawerOpen(true)
  }

  const handleViewInTimeline = (record: DecisionRecord) => {
    setSelectedRecordId(record.id)
    setDrawerOpen(false)
    setDetailOpen(true)
    setActiveTab('thesis')
  }

  const handleSaveNewRecord = (newRecord: DecisionRecord) => {
    setRecords((prev) => [...prev, newRecord])
    setSelectedRecordId(newRecord.id)
  }

  const isDockedPanelTab = activeTab === 'dashboard' || activeTab === 'thesis'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab)
          setDrawerOpen(false)
          if (tab === 'dashboard' || tab === 'thesis') {
            setDetailOpen(true)
          }
        }}
        recordCount={stockRecords.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right of fixed 16rem sidebar on lg+ */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <div className="flex flex-1">
          {/* Main Center Content Column */}
          <div className="flex min-w-0 flex-1 flex-col">
            <TopHeader
              activeTab={activeTab}
              selectedTicker={selectedTicker}
              onSelectTicker={handleSelectTicker}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />

            <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6 lg:px-8">
              {/* Page Heading */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Investing Memory · 價值投資研究室
                  </div>
                  <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
                    {pageMeta[activeTab].title}
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    {pageMeta[activeTab].subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {activeTab !== 'thesis' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('thesis')
                        setDetailOpen(true)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 shadow-2xs transition-colors hover:bg-slate-50"
                    >
                      <Clock3 className="h-3.5 w-3.5 text-slate-500" />
                      檢視時間軸
                    </button>
                  )}
                  {activeTab !== 'ask' && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('ask')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-navy-800"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                      詢問投資人
                    </button>
                  )}
                </div>
              </div>

              <DisclaimerBanner />

              {/* Active View */}
              {activeTab === 'dashboard' && (
                <DashboardView
                  stock={currentStock}
                  records={stockRecords}
                  selectedRecordId={selectedRecord?.id ?? null}
                  onSelectRecord={handleSelectTimelineRecord}
                  onNavigateTab={(tab) => {
                    setActiveTab(tab)
                    if (tab === 'thesis') setDetailOpen(true)
                  }}
                  onAskFromDashboard={handleSubmitQuestion}
                />
              )}

              {activeTab === 'thesis' && (
                <ThesisView
                  stock={currentStock}
                  records={stockRecords}
                  selectedRecordId={selectedRecord?.id ?? null}
                  onSelectRecord={handleSelectTimelineRecord}
                  onAskAboutEvolution={() =>
                    handleSubmitQuestion(currentStock.suggestedQuestions[0])
                  }
                />
              )}

              {activeTab === 'ask' && (
                <AskInvestorView
                  stock={currentStock}
                  records={stockRecords}
                  messages={messages}
                  aiStatus={aiStatus}
                  isAnswering={isAnswering}
                  questionInput={questionInput}
                  onChangeInput={setQuestionInput}
                  onSubmitQuestion={handleSubmitQuestion}
                  onClearMessages={() =>
                    setMessagesByTicker((prev) => ({ ...prev, [currentStock.ticker]: [] }))
                  }
                  onOpenCitation={handleOpenCitation}
                  activeCitedId={drawerOpen ? selectedRecord?.id ?? null : null}
                />
              )}

              {activeTab === 'creator' && (
                <CreatorWorkspaceView
                  stock={currentStock}
                  existingCount={records.length}
                  onSaveRecord={handleSaveNewRecord}
                  onViewSavedInTimeline={handleViewInTimeline}
                />
              )}
            </main>

            <footer className="mt-auto border-t border-slate-200/80 bg-white/60 px-4 py-3.5 text-xs text-slate-400 sm:px-6 lg:px-8">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
                <span>Investing Memory · 不只跟隨結論，更理解投資人的思考演進</span>
                <span>最近決策紀錄日期：{formatDateSlash(latestDate)}（虛構示範資料）</span>
              </div>
            </footer>
          </div>

          {/* Docked Decision Detail Panel on Dashboard & Thesis */}
          {isDockedPanelTab && (
            <DecisionDetailPanel
              record={selectedRecord}
              open={detailOpen}
              mode="docked"
              onClose={() => setDetailOpen(false)}
            />
          )}
        </div>
      </div>

      {/* Slide-over Citation Drawer when inspecting citations in Ask the Investor */}
      {!isDockedPanelTab && (
        <DecisionDetailPanel
          record={selectedRecord}
          open={drawerOpen}
          mode="drawer"
          onClose={() => setDrawerOpen(false)}
          onViewInTimeline={handleViewInTimeline}
        />
      )}
    </div>
  )
}
