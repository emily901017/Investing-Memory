export type Stance = 'bullish' | 'neutral' | 'bearish' | 'watch'
export interface DecisionRecord {
  id: string; stock: string; company: string; date: string; stance: Stance; thesis: string
  reasons: string[]; risks: string[]; confidence: number; originalNote: string; sourceLabel: string
}
export const initialRecords: DecisionRecord[] = [
  { id:'decision_001', stock:'2330', company:'台積電', date:'2026-06-15', stance:'bullish', confidence:80, thesis:'AI 長期需求可能支持先進製程的持續成長。', reasons:['技術競爭力。','長期 AI 晶片需求。'], risks:['資本支出。','產業景氣循環。'], originalNote:'我認為 AI 長期需求值得持續追蹤，先進製程的競爭力是重要優勢，但仍需注意資本支出與產業循環。', sourceLabel:'原始決策紀錄' },
  { id:'decision_002', stock:'2330', company:'台積電', date:'2026-09-15', stance:'neutral', confidence:65, thesis:'長期成長邏輯仍在，但估值需要重新評估。', reasons:['市場對未來成長的預期可能已提前反映。','需要重新檢視估值與獲利成長的關係。'], risks:['估值修正。','市場預期落差。'], originalNote:'長期產業趨勢沒有完全改變，但我認為市場已經反映部分成長預期，因此現階段應該重新檢視估值。', sourceLabel:'原始決策紀錄' },
  { id:'decision_003', stock:'2330', company:'台積電', date:'2026-12-10', stance:'watch', confidence:55, thesis:'保留長期成長觀點，但等待更多資訊確認原始假設。', reasons:['需要重新檢視原始成長假設。','等待更多獲利與產業資訊。'], risks:['實際表現與原始預期出現落差。'], originalNote:'我並沒有完全否定長期成長的邏輯，但目前想先保留觀察，等待更多資訊確認原本的投資假設。', sourceLabel:'原始決策紀錄' },
]
export const stanceText: Record<Stance,string> = { bullish:'看好', neutral:'中性', bearish:'看空', watch:'觀望' }
