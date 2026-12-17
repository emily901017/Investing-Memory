import { useMemo, useState, type FormEvent } from 'react'
import { Activity, ArrowDownRight, ArrowUpRight, BookOpen, Check, ChevronDown, CircleHelp, Clock3, FileText, LayoutDashboard, Lightbulb, Menu, MessageCircle, Plus, Search, Send, ShieldCheck, Sparkles, TrendingUp, X } from 'lucide-react'
import { initialRecords, stanceText, type DecisionRecord, type Stance } from './data'

type Tab = 'dashboard'|'thesis'|'ask'|'creator'
type Message = { role:'assistant'|'user'; text:string; sources?:string[] }
const suggestions = ['為什麼你從看好台積電轉為觀望？','你過去最重視哪些投資風險？','哪些原始投資假設還沒有被驗證？']

function formatDate(date:string) { return date.split('-').join('/') }
function answerQuestion(q:string, records:DecisionRecord[]) {
  const lower=q.toLowerCase()
  if (/為什麼|轉為|轉變|變化|觀點|看好.*觀望|意見/.test(q)) return {
    text:'從目前的紀錄來看，觀點轉變主要來自估值與原始投資假設的重新評估，而不是完全否定長期 AI 需求。\n\n2026/06，KOL 看好先進製程的長期需求與技術競爭力。\n\n2026/09，開始認為市場可能已提前反映部分成長預期，因此重新檢視估值。\n\n2026/12，仍保留長期成長觀點，但選擇等待更多資訊確認原始假設。\n\n因此，這次變化比較接近從積極看好轉為審慎觀望，而不是完全轉為看空。', sources:records.slice(0,3).map(r=>r.id) }
  if (/風險|擔心|挑戰/.test(q)) {
    const selected=records.filter(r=>r.risks.length)
    return {text:`紀錄中提到的風險包括：${[...new Set(selected.flatMap(r=>r.risks))].join('、')}。這些是原始紀錄列出的考量，資料沒有提供風險發生機率或實際影響的量化評估。`,sources:selected.map(r=>r.id)}
  }
  if (/假設|驗證|確認|資訊/.test(q)) {
    return {text:'目前紀錄指出，仍需重新檢視原始成長假設，並等待更多獲利與產業資訊；紀錄沒有說明哪些假設已經獲得驗證。',sources:records.slice(-1).map(r=>r.id)}
  }
  if (/估值|成長|ai|需求|技術|先進製程/i.test(lower)) {
    const selected=records.filter(r=>/估值|成長|AI|技術/.test(r.thesis+r.originalNote))
    return {text:`相關紀錄提到：${selected.map(r=>`${formatDate(r.date)}，${r.thesis}`).join('；')}。紀錄未提供實際財務數字或估值水準。`,sources:selected.map(r=>r.id)}
  }
  return {text:'目前的歷史決策紀錄沒有足夠資料回答這個問題。你可以詢問投資觀點的變化、紀錄中提及的風險，或尚待確認的假設。',sources:[]}
}

export default function App() {
  const [records,setRecords]=useState(initialRecords)
  const [tab,setTab]=useState<Tab>('dashboard')
  const [selected,setSelected]=useState<DecisionRecord>(initialRecords[2])
  const [showDetail,setShowDetail]=useState(true)
  const [mobileMenu,setMobileMenu]=useState(false)
  const [question,setQuestion]=useState('')
  const [messages,setMessages]=useState<Message[]>([])
  const [note,setNote]=useState('')
  const [preview,setPreview]=useState<DecisionRecord|null>(null)
  const [saved,setSaved]=useState(false)
  const recordMap=useMemo(()=>Object.fromEntries(records.map(r=>[r.id,r])),[records])

  function submitQuestion(raw=question) {
    const q=raw.trim(); if(!q)return
    const result=answerQuestion(q,records)
    setMessages(m=>[...m,{role:'user',text:q},{role:'assistant',text:result.text,sources:result.sources}])
    setQuestion(''); setTab('ask')
  }
  function handleSubmit(e:FormEvent) { e.preventDefault(); submitQuestion() }
  function selectSource(id:string) { const r=recordMap[id]; if(r){setSelected(r);setShowDetail(true);setTab('thesis')} }
  function makePreview() {
    if(!note.trim())return
    const bearish=/風險|疑慮|下修|看空|減碼|不確定/.test(note)
    const bullish=/看好|成長|增加|優勢|正面|買進/.test(note)
    const stance:Stance=bearish?'watch':bullish?'bullish':'neutral'
    const reasons=note.split(/[，。；\n]/).map(s=>s.trim()).filter(s=>s.length>3).slice(0,3)
    const risks=/風險|疑慮|不確定|成本/.test(note)?[note.match(/[^，。；\n]*(?:風險|疑慮|不確定|成本)[^，。；\n]*/)?.[0]||'需持續追蹤相關風險。']:['請補充此觀點可能面臨的風險。']
    setPreview({id:`decision_${Date.now()}`,stock:'2330',company:'台積電',date:new Date().toISOString().slice(0,10),stance,confidence:60,thesis:note.trim().slice(0,100),reasons:reasons.length?reasons:['需補充投資理由。'],risks,originalNote:note.trim(),sourceLabel:'創作者新增紀錄'})
    setSaved(false)
  }
  function savePreview(){ if(!preview)return; setRecords(r=>[...r,preview].sort((a,b)=>a.date.localeCompare(b.date)));setSelected(preview);setShowDetail(true);setPreview(null);setNote('');setSaved(true) }

  const nav: {id:Tab;label:string;icon:typeof LayoutDashboard}[]=[{id:'dashboard',label:'總覽儀表板',icon:LayoutDashboard},{id:'thesis',label:'投資觀點',icon:TrendingUp},{id:'ask',label:'詢問投資人',icon:MessageCircle},{id:'creator',label:'創作者工作區',icon:FileText}]
  const currentTitle={dashboard:'投資人總覽',thesis:'投資觀點時間軸',ask:'詢問投資人',creator:'創作者工作區'}[tab]

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu?'open':''}`}>
      <div className="brand"><span className="brand-mark"><Activity size={21}/></span><span>Investing<span className="brand-light"> Memory</span></span><button className="mobile-close icon-button" onClick={()=>setMobileMenu(false)} aria-label="關閉選單"><X size={18}/></button></div>
      <div className="workspace-label">工作空間</div>
      <nav>{nav.map(item=><button key={item.id} className={`nav-item ${tab===item.id?'active':''}`} onClick={()=>{setTab(item.id);setMobileMenu(false)}}><item.icon size={18}/><span>{item.label}</span>{item.id==='ask'&&<span className="nav-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-card"><span className="tiny-icon"><ShieldCheck size={16}/></span><div><b>知識，值得被記住</b><p>每個觀點都有跡可循。</p></div></div><button className="profile-mini"><span className="avatar">價</span><span><b>價值投資研究室</b><small>創作者帳號</small></span><ChevronDown size={16}/></button></div>
    </aside>
    {mobileMenu&&<button className="scrim" onClick={()=>setMobileMenu(false)} aria-label="關閉選單"/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="icon-button mobile-menu" onClick={()=>setMobileMenu(true)} aria-label="開啟選單"><Menu size={20}/></button><div className="breadcrumb">工作空間 <span>/</span> <b>{currentTitle}</b></div></div><div className="top-actions"><span className="demo-chip"><span/>示範資料</span><span className="top-divider"/><div className="creator-profile"><div className="creator-avatar">價</div><span><b>價值投資研究室</b><small><i/> 已訂閱</small></span><ChevronDown size={16}/></div></div></header>
      <div className="content">
        <section className="page-heading"><div><div className="eyebrow">INVESTING MEMORY <span>·</span> 投資決策知識庫</div><h1>{currentTitle}</h1><p>追蹤觀點如何形成、演進，以及每次判斷背後的理由。</p></div><div className="heading-actions"><button className="outline-button" onClick={()=>setTab('thesis')}><Clock3 size={16}/> 查看完整時間軸</button><button className="primary-button" onClick={()=>setTab('ask')}><Sparkles size={16}/> 詢問投資人</button></div></section>
        <div className="disclaimer"><Lightbulb size={15}/><span>本頁為產品示範，所有投資紀錄皆為虛構範例，非實際 KOL 發言、財務事實或投資建議。</span></div>
        {tab==='dashboard'&&<Dashboard records={records} selected={selected} setSelected={r=>{setSelected(r);setShowDetail(true)}} setTab={setTab} />}
        {tab==='thesis'&&<ThesisPage records={records} selected={selected} setSelected={r=>{setSelected(r);setShowDetail(true)}} />}
        {tab==='ask'&&<AskPage messages={messages} question={question} setQuestion={setQuestion} submit={handleSubmit} suggestion={submitQuestion} selectSource={selectSource} />}
        {tab==='creator'&&<CreatorPage note={note} setNote={setNote} makePreview={makePreview} preview={preview} setPreview={setPreview} savePreview={savePreview} saved={saved} />}
      </div>
      <footer className="footer"><span>Investing Memory <span className="footer-sep">·</span> 讓每個投資決策都能被理解</span><span>資料更新於 {formatDate(records[records.length-1].date)}</span></footer>
    </main>
    {tab!=='creator'&&tab!=='ask'&&<aside className={`detail-panel ${showDetail?'visible':''}`}>
      <div className="detail-top"><div><span className="panel-kicker">DECISION RECORD</span><h3>決策紀錄</h3></div><button className="icon-button" onClick={()=>setShowDetail(false)} aria-label="收起決策紀錄"><X size={18}/></button></div>
      <div className="detail-scroll"><div className="detail-date"><span className="date-icon"><Clock3 size={15}/></span><span>{formatDate(selected.date)}</span><span className="source-id">{selected.id}</span></div>
        <div className="detail-stock"><span className="stock-square">台</span><div><b>{selected.company}</b><small>台灣證券交易所 · {selected.stock}</small></div><span className={`stance-badge ${selected.stance}`}>{stanceText[selected.stance]}</span></div>
        <div className="detail-section"><label>投資觀點</label><h4>{selected.thesis}</h4></div>
        <div className="confidence-box"><div><span>信心程度</span><b>{selected.confidence}<small>/100</small></b></div><div className="progress-track"><span style={{width:`${selected.confidence}%`}}/></div><small>決策當下的主觀信心評估</small></div>
        <div className="detail-section"><label>判斷理由</label><ul className="reason-list">{selected.reasons.map((x,i)=><li key={i}>{x}</li>)}</ul></div>
        <div className="detail-section"><label>風險因素</label><div className="risk-list">{selected.risks.map((x,i)=><span key={i}><span className="risk-dot"/>{x}</span>)}</div></div>
        <div className="original-note"><div className="note-label"><BookOpen size={14}/>{selected.sourceLabel}<span>原文</span></div><p>「{selected.originalNote}」</p><small>原始內容 · {selected.id}</small></div>
        <div className="ai-note"><Sparkles size={14}/><span>摘要與整理欄位為示範呈現；原文區塊保留來源內容。</span></div>
      </div>
    </aside>}
  </div>
}

function Dashboard({records,selected,setSelected,setTab}:{records:DecisionRecord[];selected:DecisionRecord;setSelected:(r:DecisionRecord)=>void;setTab:(t:Tab)=>void}) {
  const latest=records[records.length-1]
  return <>
    <div className="stats-grid">
      <div className="stat-card company-card"><div className="stat-top"><span>追蹤標的</span><span className="stat-icon navy"><Activity size={16}/></span></div><div className="company-main"><div className="company-logo">台</div><div><h2>台積電 <small>2330</small></h2><span>Taiwan Semiconductor</span></div></div><div className="stat-meta"><span className="stock-tag">台灣大型權值股</span><span className="meta-muted">半導體 · 晶圓代工</span></div></div>
      <div className="stat-card"><div className="stat-top"><span>目前觀點</span><span className="stat-icon amber"><Activity size={16}/></span></div><div className="stance-large watch-text">觀望</div><p className="stat-description">保留成長觀點，等待更多資訊</p><div className="stat-bottom"><span className="trend-neutral"><ArrowDownRight size={14}/> 由看好轉為審慎</span><span>2026/12/10</span></div></div>
      <div className="stat-card"><div className="stat-top"><span>初始觀點</span><span className="stat-icon green"><TrendingUp size={16}/></span></div><div className="stance-large bullish-text">看好</div><p className="stat-description">AI 需求與技術競爭力</p><div className="stat-bottom"><span className="trend-up"><ArrowUpRight size={14}/> 長期成長潛力</span><span>2026/06/15</span></div></div>
      <div className="stat-card"><div className="stat-top"><span>決策紀錄</span><span className="stat-icon blue"><FileText size={16}/></span></div><div className="count-large">{records.length}<small> 筆</small></div><p className="stat-description">涵蓋近六個月觀點演進</p><div className="stat-bottom"><span className="meta-muted">最近更新</span><span>{formatDate(latest.date)}</span></div></div>
    </div>
    <div className="dashboard-grid"><section className="card timeline-card"><div className="card-heading"><div><div className="section-eyebrow">THESIS EVOLUTION</div><h2>投資觀點演進</h2></div><button className="text-button" onClick={()=>setTab('thesis')}>完整時間軸 <span>→</span></button></div><p className="summary-line">從長期成長看好，逐步轉向重新評估估值與基本面假設。</p><Timeline records={records} selected={selected} setSelected={setSelected}/></section>
      <section className="card ai-card"><div className="card-heading"><div className="ai-title"><span className="ai-orb"><Sparkles size={17}/></span><div><div className="section-eyebrow">GROUNDED AI ASSISTANT</div><h2>詢問投資人</h2></div></div><span className="grounded-tag"><span/>依據歷史紀錄</span></div><div className="ai-welcome"><div className="assistant-avatar"><Sparkles size={16}/></div><div className="welcome-bubble"><b>嗨，我可以協助你理解投資觀點的演進。</b><p>回答只會根據已保存的決策紀錄，並附上原始來源。</p></div></div><div className="suggestion-list">{suggestions.map(s=><button key={s} onClick={()=>setTab('ask')}>{s}<span>↗</span></button>)}</div><div className="chat-preview-input" onClick={()=>setTab('ask')}><span>輸入你想了解的問題…</span><span className="send-mini"><Send size={14}/></span></div><div className="ai-card-foot"><ShieldCheck size={13}/> 回答附有可追溯的原始決策引用</div></section></div>
    <section className="card recent-card"><div className="card-heading"><div><div className="section-eyebrow">RECENT DECISIONS</div><h2>近期決策紀錄</h2></div><button className="text-button" onClick={()=>setTab('thesis')}>查看全部 <span>→</span></button></div><div className="recent-list">{records.slice(-3).reverse().map(r=><button key={r.id} className="recent-row" onClick={()=>setSelected(r)}><span className="recent-date">{formatDate(r.date)}</span><span className={`stance-badge ${r.stance}`}>{stanceText[r.stance]}</span><span className="recent-thesis">{r.thesis}</span><span className="confidence-mini">信心 <b>{r.confidence}</b></span><span className="row-arrow">→</span></button>)}</div></section>
  </>
}

function Timeline({records,selected,setSelected}:{records:DecisionRecord[];selected:DecisionRecord;setSelected:(r:DecisionRecord)=>void}) {
  return <div className="timeline">{records.map((r,i)=><button key={r.id} className={`timeline-item ${selected.id===r.id?'selected':''}`} onClick={()=>setSelected(r)}><div className="timeline-track"><span className={`timeline-dot ${r.stance} ${selected.id===r.id?'current':''}`}/>{i<records.length-1&&<span className="timeline-line"/>}</div><div className="timeline-content"><div className="timeline-meta"><time>{formatDate(r.date)}</time><span className={`stance-badge ${r.stance}`}>{stanceText[r.stance]}</span></div><h3>{r.thesis}</h3><div className="timeline-confidence"><span>信心程度</span><div className="mini-progress"><i style={{width:`${r.confidence}%`}}/></div><b>{r.confidence}%</b></div></div><span className="timeline-arrow">→</span></button>)}</div>
}

function ThesisPage({records,selected,setSelected}:{records:DecisionRecord[];selected:DecisionRecord;setSelected:(r:DecisionRecord)=>void}) {
  return <div className="page-two-col"><section className="card full-timeline"><div className="card-heading"><div><div className="section-eyebrow">DECISION HISTORY</div><h2>台積電投資觀點時間軸</h2></div><span className="record-count">{records.length} 筆紀錄</span></div><p className="summary-line">每一筆決策都保留了當下的觀點與原始來源，點選紀錄查看完整內容。</p><Timeline records={records} selected={selected} setSelected={setSelected}/></section><aside className="evolution-note"><span className="stat-icon amber"><Lightbulb size={17}/></span><div className="section-eyebrow">觀點摘要</div><h3>審慎觀望中</h3><p>從長期成長看好，逐步轉向重新評估估值與基本面假設。</p><div className="evolution-stats"><div><small>初始觀點</small><b className="bullish-text">看好</b></div><span>→</span><div><small>目前觀點</small><b className="watch-text">觀望</b></div></div><div className="evolution-foot"><span>信心程度</span><b>{records[records.length-1].confidence}/100</b></div></aside></div>
}

function AskPage({messages,question,setQuestion,submit,suggestion,selectSource}:{messages:Message[];question:string;setQuestion:(s:string)=>void;submit:(e:FormEvent)=>void;suggestion:(s:string)=>void;selectSource:(s:string)=>void}) {
  return <div className="ask-layout"><section className="card chat-card"><div className="chat-header"><div className="assistant-avatar"><Sparkles size={17}/></div><div><h2>投資人 AI 助理</h2><p><span className="online-dot"/> 僅根據歷史決策紀錄回答</p></div><span className="grounded-tag"><ShieldCheck size={13}/> 可追溯來源</span></div><div className="chat-body">{messages.length===0?<div className="chat-empty"><div className="big-sparkle"><Sparkles size={22}/></div><h3>想了解這位投資人的思考脈絡嗎？</h3><p>試著從一段觀點變化或歷史判斷開始提問。</p><div className="chat-suggestions">{suggestions.map(s=><button key={s} onClick={()=>suggestion(s)}>{s}<span>↗</span></button>)}</div></div>:messages.map((m,i)=><div key={i} className={`message-row ${m.role}`}>{m.role==='assistant'&&<div className="assistant-avatar small"><Sparkles size={14}/></div>}<div className="message-content"><div className={`message-bubble ${m.role}`}>{m.text.split('\n').map((line,j)=><p key={j}>{line||<br/>}</p>)}</div>{m.role==='assistant'&&<>{m.sources?.length?<div className="source-citations"><span>引用來源</span>{m.sources.map(id=>{const d=initialRecords.find(r=>r.id===id)||null; return <button key={id} onClick={()=>selectSource(id)}><FileText size={12}/>{d?formatDate(d.date):id}<span>· {id}</span><span>↗</span></button>})}</div>:<div className="insufficient"><CircleHelp size={13}/>回答範圍受限於目前的歷史紀錄</div>}</>}</div></div>)}</div><form className="chat-input" onSubmit={submit}><textarea value={question} onChange={e=>setQuestion(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();(e.currentTarget.form as HTMLFormElement).requestSubmit()}}} placeholder="輸入你想了解的問題…" rows={1}/><button type="submit" disabled={!question.trim()} aria-label="送出問題"><Send size={17}/></button><small>Enter 送出 · Shift + Enter 換行</small></form></section><aside className="ask-side"><div className="card ask-context"><div className="section-eyebrow">目前知識範圍</div><h3>台積電 · 2330</h3><p>AI 助理會根據下列決策紀錄檢索回答。</p><div className="context-records">{initialRecords.map(r=><div key={r.id}><span className={`context-dot ${r.stance}`}/><span>{formatDate(r.date)}</span><span className={`stance-badge ${r.stance}`}>{stanceText[r.stance]}</span></div>)}</div><div className="context-foot"><ShieldCheck size={14}/> 不會推測紀錄中不存在的事實</div></div><div className="grounding-hint"><Sparkles size={16}/><b>回答有根據</b><p>每個回答會附上可點選的來源引用，讓你回到原始決策紀錄核對脈絡。</p></div></aside></div>
}

function CreatorPage({note,setNote,makePreview,preview,setPreview,savePreview,saved}:{note:string;setNote:(s:string)=>void;makePreview:()=>void;preview:DecisionRecord|null;setPreview:(r:DecisionRecord|null)=>void;savePreview:()=>void;saved:boolean}) {
  return <div className="creator-layout"><section className="card creator-input-card"><div className="card-heading"><div><div className="section-eyebrow">CREATOR WORKSPACE</div><h2>記錄一個新的投資觀點</h2></div><span className="local-badge"><span/>本機示範</span></div><p className="creator-intro">把你的研究筆記整理成有跡可循的決策紀錄。</p><label className="field-label" htmlFor="note">原始筆記</label><textarea id="note" className="note-input" value={note} onChange={e=>{setNote(e.target.value);setPreview(null)}} placeholder="輸入你的投資觀點或研究筆記……&#10;&#10;例如：我認為 AI 長期需求仍在，但目前需要關注估值與資本支出風險。"/><div className="form-hint"><span>建議包含你的觀點、理由與需要留意的風險。</span><span>{note.length} 字</span></div><button className="primary-button generate-button" onClick={makePreview} disabled={!note.trim()}><Sparkles size={16}/> AI 整理投資觀點</button>{saved&&<div className="saved-banner"><Check size={15}/> 已新增至本機決策時間軸。</div>}<div className="local-note"><ShieldCheck size={14}/> 整理流程在本機運作，不會呼叫外部 AI 服務。</div></section><section className="card preview-card"><div className="card-heading"><div><div className="section-eyebrow">STRUCTURED PREVIEW</div><h2>結構化預覽</h2></div><span className={`preview-status ${preview?'ready':''}`}><i/>{preview?'待確認':'等待輸入'}</span></div>{!preview?<div className="preview-empty"><div><FileText size={22}/></div><b>你的觀點預覽會顯示在這裡</b><p>輸入筆記後點選「AI 整理投資觀點」開始整理。</p></div>:<div className="preview-fields"><div className="preview-meta"><span>台積電 · 2330</span><span>{formatDate(preview.date)}</span></div><label>投資觀點</label><textarea value={preview.thesis} onChange={e=>setPreview({...preview,thesis:e.target.value})}/><div className="preview-selects"><div><label>投資立場</label><select value={preview.stance} onChange={e=>setPreview({...preview,stance:e.target.value as Stance})}>{Object.entries(stanceText).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div><div><label>信心程度</label><div className="confidence-edit"><input type="number" min="0" max="100" value={preview.confidence} onChange={e=>setPreview({...preview,confidence:Number(e.target.value)})}/><span>/ 100</span></div></div></div><label>判斷理由 <small>每行一項</small></label><textarea className="list-edit" value={preview.reasons.join('\n')} onChange={e=>setPreview({...preview,reasons:e.target.value.split('\n').filter(Boolean)})}/><label>風險因素 <small>每行一項</small></label><textarea className="list-edit" value={preview.risks.join('\n')} onChange={e=>setPreview({...preview,risks:e.target.value.split('\n').filter(Boolean)})}/><div className="preview-actions"><button className="outline-button" onClick={()=>setPreview(null)}>重新整理</button><button className="primary-button" onClick={savePreview}><Plus size={15}/> 儲存決策紀錄</button></div></div>}</section><div className="creator-notice"><Lightbulb size={15}/><span>本地示範整理僅供介面展示，請在儲存前確認立場、理由與風險符合原始筆記。</span></div></div>
}
