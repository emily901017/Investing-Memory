import { Info } from 'lucide-react'

export function DisclaimerBanner() {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-amber-200/90 bg-amber-50/80 px-4 py-2.5 text-xs leading-relaxed text-amber-900">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
      <p>
        <span className="font-semibold">虛構示範資料聲明：</span>
        本應用程式所有投資紀錄與觀點演進皆為虛構範例，僅用於展示產品決策追蹤功能，並非實際 KOL 發言、真實財務事實或任何投資建議。
      </p>
    </div>
  )
}
