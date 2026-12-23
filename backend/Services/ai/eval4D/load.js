// 壓力測試：模擬全班同時跟 AI 對話，看 AWS 的額度夠不夠、回答學生要等多久、4D 評分多久補完
// 用真的 AI（跟正式比賽一樣：回答學生的 AI ＋ 4D 評分），但不碰資料庫
//
// 跑法（在 backend 資料夾，.env 要設 AI_MODE=nova，先 aws login）：
//   node --env-file=.env Services/ai/eval4D/load.js 5       5 位學生（先用少人試）
//   node --env-file=.env Services/ai/eval4D/load.js 30 3    30 位學生、每人送 3 則
//
// 每位學生：送一則 → 等 AI 回覆 → 再送下一則（跟真的學生一樣）；
// 每則送出後在背景評 4D（同一位學生依序評，跟後端 fourDService.js 一樣），不擋學生下一則
import { askAnswerAI } from "../answerAI.js";
import { emptyState, update4DMessage } from "../round4D.js";
import { isSplit } from "../fourD.js";

const students = Number(process.argv[2]) || 5;
const perStudent = Number(process.argv[3]) || 3;

if ((process.env.AI_MODE ?? "mock") === "mock") {
  console.error("✗ AI_MODE 是 mock（假 AI），壓力測試沒有意義。請在 backend/.env 設 AI_MODE=nova，並用 --env-file=.env 執行。");
  process.exit(1);
}

// 學生會問的話（每位學生從不同的地方開始輪流用）
const LINES = [
  "便利商店為什麼要取消 24 小時營業？請列出 3 個原因。",
  "你說的人力成本上升，有具體數字嗎？",
  "應該還有其他原因吧？例如消費者的需求有沒有改變？",
  "我覺得員工安全比較重要，因為夜班常遇到奧客。",
  "這些原因裡面哪一個最關鍵？為什麼？",
  "可以幫我整理成 3 點，每點一句話嗎？",
];

// 數「AWS 說請求太頻繁」的次數（aiClient.js 重試時會印這句）
let throttled = 0;
const warn = console.warn;
console.warn = (...a) => { if (String(a[0]).includes("請求太頻繁")) throttled++; else warn(...a); };

const sec = (ms) => (ms / 1000).toFixed(1);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stats = { replies: [], replyFail: 0, fourD: [], fourDFail: 0, errors: new Map() };
const noteError = (e) => {
  const key = String(e?.message ?? e).slice(0, 80);
  stats.errors.set(key, (stats.errors.get(key) ?? 0) + 1);
};

async function student(no) {
  await sleep(Math.random() * 3000); // 大家不會在同一毫秒送出
  let history = [];
  let state = emptyState();
  let queue = Promise.resolve(); // 同一位學生的 4D 依序評
  for (let k = 0; k < perStudent; k++) {
    const content = LINES[(no + k) % LINES.length];
    const t0 = Date.now();
    try {
      history = await askAnswerAI(history, content);
      stats.replies.push(Date.now() - t0);
    } catch (e) {
      stats.replyFail++; noteError(e);
      history = [...history, { role: "student", content }, { role: "ai", content: "（沒有回覆）" }];
    }
    const upToStudent = history.slice(0, -1); // 評到這則學生訊息為止
    queue = queue.then(async () => {
      try {
        state = (await update4DMessage({ state, stage: "原因", messages: upToStudent })).state;
        stats.fourD.push(Date.now() - t0);
      } catch (e) {
        stats.fourDFail++; noteError(e);
      }
    });
    process.stdout.write(".");
  }
  await queue;
}

const total = students * perStudent;
console.log(`模擬 ${students} 位學生、每人 ${perStudent} 則（共 ${total} 則）`);
console.log(`4D：${isSplit() ? "依維度分開評（每則問 4 次）" : "一次評全部（每則問 1 次）"}・同時最多送出 ${process.env.AI_MAX_CONCURRENCY || 4} 個請求`);
console.log(`預計呼叫 AI 約 ${total * (isSplit() ? 5 : 2)} 次，跑幾分鐘是正常的…\n`);

const start = Date.now();
await Promise.all(Array.from({ length: students }, (_, i) => student(i)));
const elapsed = Date.now() - start;
console.warn = warn;

const sorted = (a) => [...a].sort((x, y) => x - y);
const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const p90 = (a) => (a.length ? sorted(a)[Math.min(a.length - 1, Math.floor(a.length * 0.9))] : 0);
const max = (a) => (a.length ? Math.max(...a) : 0);

console.log(`\n\n===== 結果（全部跑完共 ${sec(elapsed)} 秒）=====`);
console.log(`學生等 AI 回覆：平均 ${sec(avg(stats.replies))} 秒、九成在 ${sec(p90(stats.replies))} 秒內、最慢 ${sec(max(stats.replies))} 秒；失敗 ${stats.replyFail}／${total} 則`);
console.log(`4D 從送出到評完：平均 ${sec(avg(stats.fourD))} 秒、九成在 ${sec(p90(stats.fourD))} 秒內、最慢 ${sec(max(stats.fourD))} 秒；失敗 ${stats.fourDFail}／${total} 則`);
console.log(`AWS 說請求太頻繁：${throttled} 次（會自動等一下再試，最後失敗的才算在上面的「失敗」）`);
if (stats.errors.size) {
  console.log("\n錯誤訊息：");
  for (const [msg, n] of stats.errors) console.log(`  ${n} 次：${msg}`);
}
console.log(`\n怎麼看：
- 學生等回覆最慢超過 20～30 秒，或有失敗 → 額度不夠，可以調高 AI_MAX_CONCURRENCY 試試，或到 AWS 申請提高 Nova 的請求上限
- 4D 有失敗 → 被擋超過約 1.5 分鐘才放棄，那幾則會沒有 4D 分數
- 4D 晚幾十秒評完是正常的（在背景排隊，學生不用等）`);
