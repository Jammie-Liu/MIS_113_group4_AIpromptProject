import { judge4DMessage, judge4DAnswer } from "./fourD.js";
import { scoreRound } from "./score4D.js";
import { debug } from "./debug.js";

// 給後端用的入口：AI 層算好「到目前為止的回合分數」，資料庫只負責存（見 docs/scoring-design.md 第四節）
//
// 流程（一位學生、一個階段）：
//   1. 第一則之前：state = emptyState()
//   2. 學生每送出一則：const r = await update4DMessage({ state, stage, messages })
//      每次送出答案：  const r = await update4DAnswer({ state, stage, messages, answers })
//   3. 把 r.state（JSON，原封不動）和 r.rows（score_4d 的 D1～D4 四列）存起來；下次把存的 state 交回來
//   4. 回合結束不用另外算：這個階段最後一次存的 rows 就是回合分數
//      （練習題用「要提示」提早結束時，改用 finish4D(state, { missingAs: null })，見 score4D.js）
//
// state 裡記了每一次評分的每個指標判斷與理由，老師要看細節時可以直接讀；資料庫不用懂內容。

export function emptyState() {
  return { version: 1, items: [] };
}

// 把新的判斷放進 state，依在對話中的位置排序（學生快速連續送出時，評分完成順序可能會亂）
function addItem(state, item) {
  const items = [...(state?.items ?? []), item].sort((a, b) => a.at - b.at || (a.kind === "answer") - (b.kind === "answer"));
  return { version: 1, items };
}

function result(state, judgement, only) {
  const s = scoreRound(state.items, { only });
  const name = { D1: "委託", D2: "描述", D3: "辨識", D4: "盡責" };
  debug("4D", `⑤ 到目前為止的分數（共評了 ${state.items.length} 次）`,
    `${s.rows.map((r) => `${name[r.type]} ${r.score ?? "—"}`).join("　")}　／總分 ${s.total}`);
  return { state, rows: s.rows, total: s.total, indicators: s.indicators, uncertain: s.uncertain, judgement };
}

// 學生送出一則訊息後呼叫
// messages：到「這一則」為止的對話（最後一則是學生）；only：練習題的適用指標編號（競賽不傳）
export async function update4DMessage({ state, stage, messages, only, mock }) {
  const judgement = await judge4DMessage({ stage, messages, only, mock });
  const next = addItem(state, { ...judgement, at: messages.length });
  return result(next, judgement, only);
}

// 學生送出答案後呼叫（評盡-4）
// messages：到目前為止的對話；answers：到目前為止送出的答案（stu_ans.content 陣列）
export async function update4DAnswer({ state, stage, messages, answers, only, mock }) {
  if (only && !only.includes("盡-4")) return result(state ?? emptyState(), null, only); // 練習題沒有盡-4 就不評
  const judgement = await judge4DAnswer({ stage, messages, answers, mock });
  const next = addItem(state, { ...judgement, at: messages.length });
  return result(next, judgement, only);
}

// 不呼叫 AI，直接用存的 state 重算（例如練習「要提示」提早結束：missingAs: null＝未觀察到）
export function finish4D(state, options = {}) {
  const s = scoreRound(state?.items ?? [], options);
  return { rows: s.rows, total: s.total, indicators: s.indicators, uncertain: s.uncertain };
}
