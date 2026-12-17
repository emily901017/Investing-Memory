import {
  Activity,
  FilePenLine,
  LayoutDashboard,
  MessageSquareText,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react'
import { creatorProfile } from '../data/mockRepository'
import type { ActiveTab } from '../types/decision'

interface SidebarProps {
  activeTab: ActiveTab
  onSelectTab: (tab: ActiveTab) => void
  recordCount: number
  mobileOpen: boolean
  onCloseMobile: () => void
}

interface NavItem {
  id: ActiveTab
  label: string
  sublabel: string
  icon: typeof LayoutDashboard
  section: 'subscriber' | 'creator'
}

const navItems: NavItem[] = [
  {
    id: 'dashboard',
    label: '總覽儀表板',
    sublabel: 'Dashboard',
    icon: LayoutDashboard,
    section: 'subscriber',
  },
  {
    id: 'thesis',
    label: '投資觀點',
    sublabel: 'Investment Thesis',
    icon: TrendingUp,
    section: 'subscriber',
  },
  {
    id: 'ask',
    label: '詢問投資人',
    sublabel: 'Ask the Investor',
    icon: MessageSquareText,
    section: 'subscriber',
  },
  {
    id: 'creator',
    label: '創作者工作區',
    sublabel: 'KOL 決策輸入',
    icon: FilePenLine,
    section: 'creator',
  },
]

export function Sidebar({
  activeTab,
  onSelectTab,
  recordCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const subscriberItems = navItems.filter((item) => item.section === 'subscriber')
  const creatorItems = navItems.filter((item) => item.section === 'creator')

  const handleNavClick = (tab: ActiveTab) => {
    onSelectTab(tab)
    onCloseMobile()
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 text-slate-200 transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/30">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <div className="text-[15px] font-bold tracking-tight text-white">
                Investing <span className="font-medium text-slate-300">Memory</span>
              </div>
              <div className="text-[11px] text-slate-400">投資決策知識庫</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="關閉側邊選單"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            訂閱者視角
          </div>
          <nav className="space-y-1" aria-label="主要導覽">
            {subscriberItems.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/12 text-white shadow-[inset_3px_0_0_0_#34d399]'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.id === 'thesis' && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                      {recordCount}
                    </span>
                  )}
                  {item.id === 'ask' && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  )}
                </button>
              )
            })}
          </nav>

          <div className="mt-7 px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            創作者工具（次要功能）
          </div>
          <nav className="space-y-1" aria-label="創作者導覽">
            {creatorItems.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/12 text-white shadow-[inset_3px_0_0_0_#34d399]'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span className="flex-1 text-left">{item.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Bottom Proposition + Creator Profile */}
        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="rounded-lg border border-white/10 bg-navy-800/80 p-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="text-xs font-semibold text-slate-100">不只看結論，更理解思考脈絡</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  每則 AI 回答皆可追溯至歷史原始決策紀錄。
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg px-2 py-1.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300 ring-1 ring-emerald-400/30">
              {creatorProfile.avatarChar}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-white">
                {creatorProfile.name}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>{creatorProfile.subscriptionStatus}</span>
                <span>·</span>
                <span>{creatorProfile.tag}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
