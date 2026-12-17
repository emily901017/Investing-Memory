import { Building2, ChevronDown, Menu } from 'lucide-react'
import { availableStocks, creatorProfile } from '../data/mockRepository'
import type { ActiveTab } from '../types/decision'

interface TopHeaderProps {
  activeTab: ActiveTab
  selectedTicker: string
  onSelectTicker: (ticker: string) => void
  onOpenMobileMenu: () => void
}

const pageTitles: Record<ActiveTab, string> = {
  dashboard: '投資人總覽',
  thesis: '投資觀點時間軸',
  ask: '詢問投資人',
  creator: '創作者工作區',
}

export function TopHeader({
  activeTab,
  selectedTicker,
  onSelectTicker,
  onOpenMobileMenu,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="開啟側邊選單"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-slate-400 sm:inline">訂閱空間</span>
          <span className="hidden text-slate-300 sm:inline">/</span>
          <span className="truncate font-semibold text-navy-900">
            {pageTitles[activeTab]}
          </span>
        </div>

        {/* Stock Selector */}
        <div className="hidden h-5 w-px bg-slate-200 md:block" />
        <div className="relative hidden items-center md:flex">
          <Building2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500" />
          <select
            aria-label="選擇追蹤標的"
            value={selectedTicker}
            onChange={(e) => onSelectTicker(e.target.value)}
            className="h-9 appearance-none rounded-lg border border-slate-200 bg-slate-50 py-1 pr-8 pl-8 text-xs font-semibold text-navy-900 transition-colors hover:border-slate-300 focus:border-navy-700 focus:bg-white focus:outline-none"
          >
            {availableStocks.map((stock) => (
              <option key={stock.ticker} value={stock.ticker}>
                {stock.name} ({stock.ticker})
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-400" />
        </div>
      </div>

      {/* Right Creator Profile & Demo Indicator */}
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          虛構示範資料
        </span>

        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
            {creatorProfile.avatarChar}
          </div>
          <div className="hidden text-left sm:block">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-navy-900">
                {creatorProfile.name}
              </span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                {creatorProfile.subscriptionStatus}
              </span>
            </div>
            <div className="text-[11px] text-slate-500">{creatorProfile.description}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
