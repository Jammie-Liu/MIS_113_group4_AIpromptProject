// 讓 4D 評分 AI 寫考卷（cases.js），跟標準答案對照，產生成績表 report.html
//
// 跑法（在 backend 資料夾，.env 要設 AI_MODE=nova，先 aws login）：
//   node --env-file=.env Services/ai/eval4D/run.js            全部跑
//   node --env-file=.env Services/ai/eval4D/run.js 辨-1 盡-4   只跑有考這幾個指標的題目
//   node Services/ai/eval4D/run.js --review                    不呼叫 AI，只產生考卷（給人檢查標準答案）
//   加 --exam=2                                                 用第二份考卷（cases2.js）；不加＝第一份（cases.js）
// 跑完打開 Services/ai/eval4D/report.html（瀏覽器）看結果
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { judge4DMessage, judge4DAnswer, isSplit } from "../fourD.js";
import { renderReport } from "./report.js";

const args = process.argv.slice(2);
const review = args.includes("--review");
const only = args.filter((a) => !a.startsWith("--"));
const exam = args.find((a) => a.startsWith("--exam="))?.split("=")[1] ?? "1";
const { CASES } = await import(exam === "1" ? "./cases.js" : `./cases${exam}.js`);
const cases = only.length ? CASES.filter((c) => only.some((id) => id in c.expect)) : CASES;
const out = fileURLToPath(new URL("./report.html", import.meta.url));

if (!review && (process.env.AI_MODE ?? "mock") === "mock") {
  console.error("✗ AI_MODE 是 mock（假 AI），考試沒有意義。請在 backend/.env 設 AI_MODE=nova，並用 --env-file=.env 執行。");
  process.exit(1);
}

// AWS 回「請求太頻繁」時等一下再試（不是 AI 判錯，不要算進成績）
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function withRetry(fn) {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= 4 || !/too many requests|throttl|rate/i.test(String(e.message ?? e))) throw e;
      console.log(`  AWS 說請求太頻繁，等 ${10 * i} 秒再試…`);
      await sleep(10000 * i);
    }
  }
}

// 一題跑一次 AI，回傳 { 指標編號: { got, reason } }
async function runCase(c) {
  const r = c.answers
    ? await judge4DAnswer({ stage: c.stage, messages: c.messages, answers: c.answers })
    : await judge4DMessage({ stage: c.stage, messages: c.messages });
  const got = {};
  for (const x of r.indicators) got[x.id] = { got: x.na ? "na" : x.score, reason: x.reason, uncertain: x.uncertain };
  got["盡-1"] = { got: r.privacy?.triggered === true, reason: r.privacy?.reason ?? "" };
  return got;
}

const results = new Map();
if (!review) {
  let done = 0;
  let failed = 0;
  const queue = [...cases];
  // 一次跑 3 題，比一題一題快，又不會一次打太多；依維度分開評時每題本身就問 4 次，一次跑 1 題
  console.log(isSplit() ? "依維度分開評" : "一次評全部指標（FOURD_SPLIT=0）");
  await Promise.all(Array.from({ length: isSplit() ? 1 : 3 }, async () => {
    while (queue.length) {
      const c = queue.shift();
      try {
        results.set(c.id, await withRetry(() => runCase(c)));
      } catch (e) {
        results.set(c.id, { error: String(e.message ?? e) });
        console.log(`  ✗ 出錯：${String(e.message ?? e).slice(0, 200)}`);
        // 前 3 題都出錯：多半是 AWS 登入過期、網路或設定問題，不是 AI 判錯，先停下來
        if (++failed >= 3 && failed === done + 1) {
          console.error("\n✗ 前 3 題都出錯，先停止。請看上面的錯誤訊息（常見：aws login 過期 → 重新 aws login）。");
          process.exit(1);
        }
      }
      console.log(`(${++done}/${cases.length}) ${c.id} ${c.title}`);
    }
  }));
}

const { html, summary } = renderReport(cases, review ? null : results, { exam });
writeFileSync(out, html);
if (summary) {
  console.log(`\n有評出來的 ${summary.judged} 項裡答對 ${summary.pass} 項（${summary.judgedRate}%）`);
  if (summary.errored) console.log(`⚠️ ${summary.errored} 題 AI 回覆格式壞掉，沒評出來`);
}
console.log(`\n成績表：${out}`);
