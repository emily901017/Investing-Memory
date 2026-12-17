# PRD: Investing Memory

## 1. Product Overview

Build a functional desktop-first web application called "Investing Memory".

Product concept:
An AI-powered decision intelligence platform for value-investing KOLs. It transforms their historical investment decisions into a traceable knowledge asset, allowing paid subscribers to understand how an investor thinks, how their investment thesis evolves, and why their opinions change over time.

Core value proposition:
"Don't just follow what an investor says. Understand how they think."

Target KOL:
Value-investing creators.

Primary user:
Paid subscribers who follow a specific investment KOL.

Secondary user:
Investment KOL who creates and maintains investment decision records.

## 2. Product Problem

Today, investment KOLs publish articles, videos, and investment commentary across multiple platforms. Their reasoning and decision history are scattered across content.

Subscribers can read the latest opinions but struggle to:
- Understand how the KOL's investment thesis evolved.
- Compare historical opinions with current opinions.
- Understand why the KOL changed their mind.
- Search and retrieve the KOL's previous reasoning efficiently.

AI can already summarize financial information and generate investment analysis. The differentiated value is the KOL's actual historical reasoning, personal judgment, and decision evolution.

## 3. Core Product Hypothesis

If historical investment decisions are transformed into a traceable and searchable knowledge base, subscribers will find decision transparency valuable enough to increase engagement and willingness to pay for ongoing access.

## 4. Scope and Priorities

Build the following features in priority order.

P0 - Must work:
1. Subscriber investment dashboard.
2. Investment thesis timeline.
3. Historical decision detail panel.
4. AI Q&A grounded in historical decision records.
5. Source citations linked to original records.

P1 - Nice to have:
6. KOL decision input panel.
7. AI structured extraction preview.
8. Add and save a new decision record in local state.

Do not build:
- User authentication.
- Payment processing.
- Real-time stock prices.
- Brokerage integration.
- Real financial data APIs.
- Complex backend or database.
- Full social networking features.

## 5. Application Layout

Create a desktop-first application with:
- Fixed left sidebar.
- Main content area.
- Optional right-side detail panel or AI assistant panel.

Sidebar:
- Logo: Investing Memory
- Dashboard
- Investment Thesis
- Ask the Investor
- Creator Workspace (secondary feature)

Main page header:
- Page title.
- Creator profile.
- Subscription status.

Visual style:
- Professional fintech SaaS.
- Clean, minimal, trustworthy.
- Light gray/off-white background.
- Dark navy primary color.
- Green for bullish.
- Amber for neutral/watch.
- Red for bearish.
- Clear typography and readable financial data.
- Avoid excessive gradients, glassmorphism, and decorative animations.

All user-facing text must be in Traditional Chinese (Taiwan).

## 6. Demo User and Mock Data

Creator:
Name: 價值投資研究室
Description: 專注長期價值投資、企業基本面與合理估值。
Tag: 價值投資
Subscription status: 已訂閱

Demo stock:
Name: 台積電
Ticker: 2330
All demo investment records are fictional examples. Clearly label them as hypothetical data, not actual KOL statements, financial facts, or investment advice.

Create these three decision records:

Record 1:
ID: decision_001
Date: 2026-06-15
Stance: bullish
Confidence: 80
Thesis: AI 長期需求可能支持先進製程的持續成長。
Reasons:
- 技術競爭力。
- 長期 AI 晶片需求。
Risks:
- 資本支出。
- 產業景氣循環。
Original note:
我認為 AI 長期需求值得持續追蹤，先進製程的競爭力是重要優勢，但仍需注意資本支出與產業循環。

Record 2:
ID: decision_002
Date: 2026-09-15
Stance: neutral
Confidence: 65
Thesis: 長期成長邏輯仍在，但估值需要重新評估。
Reasons:
- 市場對未來成長的預期可能已提前反映。
- 需要重新檢視估值與獲利成長的關係。
Risks:
- 估值修正。
- 市場預期落差。
Original note:
長期產業趨勢沒有完全改變，但我認為市場已經反映部分成長預期，因此現階段應該重新檢視估值。

Record 3:
ID: decision_003
Date: 2026-12-10
Stance: watch
Confidence: 55
Thesis: 保留長期成長觀點，但等待更多資訊確認原始假設。
Reasons:
- 需要重新檢視原始成長假設。
- 等待更多獲利與產業資訊。
Risks:
- 實際表現與原始預期出現落差。
Original note:
我並沒有完全否定長期成長的邏輯，但目前想先保留觀察，等待更多資訊確認原本的投資假設。

## 7. Feature Specification

### Feature A: Investment Thesis Overview (P0)

Display:
- Stock name and ticker.
- Current stance.
- Initial stance.
- Latest stance.
- Number of historical decisions.
- Latest update date.

For the demo:
Initial stance = 看好
Latest stance = 觀望

Add a concise summary:
「從長期成長看好，逐步轉向重新評估估值與基本面假設。」

Do not present fictional data as real investment performance.

### Feature B: Decision Timeline (P0)

Display three historical decision nodes in chronological order.

Each node must show:
- Date.
- Stance badge.
- Short thesis.
- Confidence level.

Interaction:
When clicking a timeline node, open a detail panel showing:
- Full investment thesis.
- Reasons.
- Risks.
- Confidence.
- Original note.
- Date and source ID.

Selected node must have a visually distinct state.

The timeline must be connected visually to communicate the evolution of the investor's opinions.

### Feature C: Historical Decision Detail (P0)

Show a detail panel or modal.

Required fields:
- Decision date.
- Investment stance.
- Investment thesis.
- Reasoning.
- Risk factors.
- Confidence level.
- Original source note.

Add a source label:
「原始決策紀錄」

Clearly distinguish original KOL content from AI-generated summaries.

### Feature D: Ask the Investor AI Assistant (P0)

Build an interactive Q&A interface.

Suggested questions:
1. 為什麼你從看好台積電轉為觀望？
2. 你過去最重視哪些投資風險？
3. 哪些原始投資假設還沒有被驗證？

User can:
- Click suggested questions.
- Type a custom question.
- Submit using Enter or a send button.
- See an answer.
- Click source citations to open the corresponding historical decision.

Implement a local mock retrieval and answer engine. No external API is required.

Answer behavior:
- Match the question to relevant decision records.
- Compare different dates when asked about opinion changes.
- Explain the reasoning based only on available records.
- Include clickable source references.
- Clearly indicate when the available records do not contain sufficient evidence.

Example answer for question 1:

「從目前三筆紀錄來看，觀點轉變主要來自估值與原始投資假設的重新評估，而不是完全否定長期 AI 需求。

2026/06，KOL 看好先進製程的長期需求與技術競爭力。

2026/09，開始認為市場可能已提前反映部分成長預期，因此重新檢視估值。

2026/12，仍保留長期成長觀點，但選擇等待更多資訊確認原始假設。

因此，這次變化比較接近從積極看好轉為審慎觀望，而不是完全轉為看空。」

Sources:
- [2026/06/15] decision_001
- [2026/09/15] decision_002
- [2026/12/10] decision_003

Important:
AI must not invent trades, returns, reasons, financial figures, or statements that do not exist in the source records.

### Feature E: KOL Decision Capture (P1)

Add a secondary creator workspace.

Provide a textarea:
「輸入你的投資觀點或研究筆記……」

Provide an action button:
「AI 整理投資觀點」

On click:
- Parse the text locally or with a simple mock function.
- Generate a structured preview.
- Display:
  - Investment thesis.
  - Stance.
  - Reasons.
  - Risks.
- Allow the user to edit the result.
- Allow the user to save it into the local decision list.

Do not require actual speech recognition or external LLM APIs.

### Feature F: Responsive Behavior

Prioritize desktop at 1440px width.
Ensure basic usability on tablet and mobile.
Avoid horizontal overflow.

## 8. Data Structure

Use TypeScript interfaces.

interface DecisionRecord {
  id: string;
  stock: string;
  company: string;
  date: string;
  stance: "bullish" | "neutral" | "bearish" | "watch";
  thesis: string;
  reasons: string[];
  risks: string[];
  confidence: number;
  originalNote: string;
  sourceLabel: string;
}

Store the initial three records in a local mock data file.

Use React state to manage:
- Selected timeline record.
- Chat messages.
- Input question.
- Newly created decision records.
- Active navigation tab.

## 9. Interaction Requirements

All visible interactive elements must work.

Acceptance tests:

1. Application opens successfully.
2. Subscriber can see the creator profile and TSMC overview.
3. Three decision timeline records are displayed.
4. Clicking a timeline record opens its full details.
5. Suggested question buttons populate and submit questions.
6. Custom questions can be submitted.
7. Different questions return relevant answers.
8. AI answers include clickable source references.
9. Clicking a source opens the corresponding decision detail.
10. Unsupported questions produce a clear insufficient-evidence response.
11. Creator can enter a new note and preview its structured result.
12. Creator can save a new decision record in local state.
13. No page refresh is required during the demo.

## 10. Demo Script

Prepare the application for this demonstration:

Step 1:
Open the creator's investment page.

Step 2:
Show TSMC's initial bullish stance and current watch stance.

Step 3:
Click the June decision record and explain the original thesis.

Step 4:
Click the September record and show how the valuation perspective changed.

Step 5:
Click the December record and show why the investor became more cautious.

Step 6:
Ask AI:
「為什麼你從看好台積電轉為觀望？」

Step 7:
Show the answer and click the historical source citations.

Step 8:
Optionally switch to Creator Workspace and demonstrate adding a new decision record.

## 11. Final Development Instructions

Priority:
1. Functional Decision Timeline.
2. Historical Decision Detail.
3. Grounded AI Q&A with source citations.
4. Polished, consistent UI.
5. Optional KOL input workflow.

Build the application immediately.

Do not spend time writing a separate design document.
Do not ask unnecessary clarification questions.
Do not add features beyond this PRD.
Use realistic interactions and stable mock data.
Ensure all core interactions work before adding visual polish.

The result must be a usable interactive prototype, not a static mockup.