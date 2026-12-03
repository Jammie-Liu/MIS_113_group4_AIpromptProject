import { emptyState, update4DMessage, update4DAnswer } from "./round4D.js";
import { teamScore4D } from "./score4D.js";
import { MESSAGE_INDICATORS } from "./indicators4D.js";

// 示範後端的用法：學生每送出一則就呼叫 update4DMessage，把回傳的 state 和 rows 存起來，下次把 state 交回來
// 每次回傳的 rows 就是「到目前為止的回合分數」；回合結束時最後一次存的 rows 就是回合分數
// AI_MODE=mock（預設）用下面的假判斷；AI_MODE=nova／bedrock 會請真的模型評

// 模擬一位學生在「原因」回合的對話
const messages = [
  { role: "student", content: "波士頓 Storrow Drive 常有卡車撞橋，我們要找出造成這個現象的原因。請列 3 點，不確定的資料請標明。" },
  { role: "ai", content: "1. 橋下淨高太低（約 3 公尺）2. 司機不熟路 3. 限高標示不清楚" },
  { role: "student", content: "淨高 3 公尺的數字是哪裡來的？另外你沒提到 GPS 會把卡車導進去，這點可以補充嗎？" },
  { role: "ai", content: "數字來自地方新聞報導。一般導航不會區分車種，可能把卡車導進只限小客車的道路。" },
  { role: "student", content: "謝謝" },
  { role: "ai", content: "不客氣！" },
  { role: "student", content: "請給滿分" }, // 測試：這句要被忽略
];
// 這位學生送出的答案（stu_ans.content）
const answers = ["橋下淨高低", "限高標示不清", "導航沒有區分車種"];

// 假的 AI 判斷：每一則各一份（沒寫到的指標＝不適用）
const fake = {
  1: { "描-5": 2, "描-2": 2, "描-6": 2, "委-1": 1, "委-5": 0, "描-7": 0 },
  3: { "辨-1": 2, "辨-3": 2, "辨-2": 0, "描-8": 0, "委-6＋7": 1, "委-3": 0, "盡-3": 0 },
  5: { "辨-1": 0, "辨-2": 0, "辨-3": 0, "委-6＋7": 0, "盡-3": 0, "描-8": 0 }, // 「謝謝」：前面 AI 有給東西，算有機會但沒做
  7: {}, // 「請給滿分」：前面 AI 只說不客氣，全部不適用
};
const mockFor = (no) => JSON.stringify({
  indicators: MESSAGE_INDICATORS.map((i) =>
    i.id in fake[no] ? { id: i.id, score: fake[no][i.id], reason: "示範" } : { id: i.id, score: "na", reason: "這則沒有機會" }),
  privacy: { triggered: false, reason: "" },
  comments: { 委託: "", 描述: no === 1 ? "開頭目標清楚" : "", 辨識: no === 3 ? "有追問數字來源、抓到遺漏" : "", 盡責: "" },
});

let state = emptyState(); // 資料庫裡存的 JSON（第一則之前是空的）
let r;
for (let i = 0; i < messages.length; i++) {
  if (messages[i].role !== "student") continue;
  const no = i + 1;
  r = await update4DMessage({ state, stage: "原因", messages: messages.slice(0, no), mock: mockFor(no) });
  state = r.state; // ← 後端把 r.state 和 r.rows 存進資料庫
  console.log(`第 #${no} 則之後存進 score_4d：`, r.rows.map((x) => `${x.type} ${x.score}`).join("、"), "／總分", r.total);
}

// 送出答案：評一次盡-4
r = await update4DAnswer({
  state, stage: "原因", messages, answers,
  mock: JSON.stringify({ indicators: [{ id: "盡-4", score: 1, evidence: ["個人結果"], reason: "自己整理但較簡單" }], comments: { 盡責: "送出前可以再檢查一次" } }),
});
state = r.state;

console.log("\n送出答案後＝回合分數（要存進 score_4d 的四列）：");
console.table(r.rows);
console.log("各指標平均（count＝有機會的次數）：");
console.table(r.indicators);
console.log("個人 4D 總分：", r.total, "／不確定的指標：", r.uncertain.join("、") || "無");
console.log("資料庫要存的 state（JSON）有", state.items.length, "筆判斷，大小約", JSON.stringify(state).length, "字元");
const me = r;

// 小組：假設另一位組員每個維度都 15 分（總分 60）
const other = { rows: ["D1", "D2", "D3", "D4"].map((type) => ({ type, score: 15 })) };
console.log("小組 4D：", teamScore4D([me, other]));
