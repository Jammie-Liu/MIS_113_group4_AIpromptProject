/*
  判斷答案「像不像」的簡單文字比對：把標點、空白拿掉後，算兩段文字共同字元的比例，不是真的語意判斷。
  現在只當「備用」：AI_MODE 是 mock（假 AI），或評分 AI 暫時失敗時才用（Services/answerJudge.js）。
  分數不在這裡算，一律由 AI 層的 scoreAnswers（Services/ai/scoring.js）算。
*/

export const BASIC_MATCH_THRESHOLD = 0.5
export const PUBLIC_DUPLICATE_THRESHOLD = 0.65

function normalize(text) {
  return text.replace(/[\s，。、！？「」『』（）()[\]{}：:；;,.!?~]/g, '').toLowerCase()
}

export function similarity(a, b) {
  const na = normalize(a)
  const nb = normalize(b)
  if (!na || !nb) return 0
  if (na === nb) return 1
  if (na.includes(nb) || nb.includes(na)) return 0.85
  const setA = new Set(na)
  const setB = new Set(nb)
  let overlap = 0
  setA.forEach((ch) => { if (setB.has(ch)) overlap++ })
  return overlap / Math.max(setA.size, setB.size)
}

// 跟「還沒亮的」基本答案比，回傳最像的那一格（不夠像回 null）
export function bestBasicMatch(text, basicAnswers, revealedIds) {
  let best = null
  for (const b of basicAnswers) {
    if (revealedIds.has(b.basic_ans_id)) continue
    const sim = similarity(text, b.content)
    if (sim >= BASIC_MATCH_THRESHOLD && (!best || sim > best.sim)) best = { ...b, sim }
  }
  return best
}

export function isDuplicate(text, publicTexts) {
  return publicTexts.some((t) => similarity(text, t) >= PUBLIC_DUPLICATE_THRESHOLD)
}

