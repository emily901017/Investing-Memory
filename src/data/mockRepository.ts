import rawMockData from './mockData.json'
import type { CreatorProfile, DecisionRecord, Stance, StockInfo } from '../types/decision'

export const creatorProfile: CreatorProfile = rawMockData.creator
export const availableStocks: StockInfo[] = rawMockData.stocks
export const suggestedQuestions: string[] = rawMockData.suggestedQuestions
export const defaultThesisSummary: string = rawMockData.thesisSummary
export const initialDecisionRecords: DecisionRecord[] = rawMockData.decisions as DecisionRecord[]

export const stanceConfig: Record<
  Stance,
  {
    label: string
    shortDesc: string
    badgeClass: string
    dotClass: string
    textClass: string
    ringClass: string
    barClass: string
  }
> = {
  bullish: {
    label: '看好',
    shortDesc: '偏多看待長期基本面',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-600',
    textClass: 'text-emerald-700',
    ringClass: 'ring-emerald-100',
    barClass: 'bg-emerald-600',
  },
  neutral: {
    label: '中性',
    shortDesc: '維持均衡、審慎評估估值',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-700',
    ringClass: 'ring-amber-100',
    barClass: 'bg-amber-500',
  },
  watch: {
    label: '觀望',
    shortDesc: '保留觀點、等待更多驗證資訊',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
    dotClass: 'bg-amber-600',
    textClass: 'text-amber-700',
    ringClass: 'ring-amber-100',
    barClass: 'bg-amber-600',
  },
  bearish: {
    label: '看空',
    shortDesc: '基本面或風險偏負面',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-600',
    textClass: 'text-rose-700',
    ringClass: 'ring-rose-100',
    barClass: 'bg-rose-600',
  },
}

export function formatDateSlash(isoDate: string): string {
  return isoDate.replace(/-/g, '/')
}

export function formatYearMonth(isoDate: string): string {
  const parts = isoDate.split('-')
  return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : isoDate
}
