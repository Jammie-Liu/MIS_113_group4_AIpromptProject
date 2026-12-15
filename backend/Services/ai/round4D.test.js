import { test } from "node:test";
import assert from "node:assert/strict";
import { MESSAGE_INDICATORS } from "./indicators4D.js";
import { emptyState, update4DMessage, update4DAnswer, finish4D } from "./round4D.js";

// mock：這一則的 AI 判斷（沒寫到的指標＝不適用）
const mockMsg = (scores, privacy = false) => JSON.stringify({
  indicators: MESSAGE_INDICATORS.map((i) =>
    i.id in scores ? { id: i.id, quote: "測試原話", score: scores[i.id], reason: "測試" } : { id: i.id, score: "na", reason: "沒機會" }),
  privacy: { triggered: privacy, reason: "" },
  comments: {},
});
const convo = (n) => Array.from({ length: n }, (_, i) => ({ role: i % 2 === 0 ? "student" : "ai", content: `第 ${i + 1} 則` }));
const dim = (r, type) => r.rows.find((x) => x.type === type).score;

test("每則更新：回傳的就是到目前為止的回合分數（辨-1 2、0 → 平均 1 → 辨識 1/6×25）", async () => {
  let r = await update4DMessage({ state: emptyState(), stage: "原因", messages: convo(3), mock: mockMsg({ "辨-1": 2 }) });
  assert.equal(dim(r, "D3"), 8.33); // 辨-1 2，辨-2、辨-3 整回合不適用 → 0：2/6×25
  r = await update4DMessage({ state: r.state, stage: "原因", messages: convo(5), mock: mockMsg({ "辨-1": 0, "辨-2": 0, "辨-3": 0 }) });
  assert.equal(dim(r, "D3"), 4.17); // (1+0+0)/6×25
});

test("state 是純 JSON：存進資料庫再讀出來，繼續算的結果一樣", async () => {
  const a = await update4DMessage({ state: emptyState(), stage: "原因", messages: convo(1), mock: mockMsg({ "描-5": 2 }) });
  const saved = JSON.parse(JSON.stringify(a.state));
  const b = await update4DMessage({ state: saved, stage: "原因", messages: convo(3), mock: mockMsg({ "描-5": 0 }) });
  assert.equal(b.indicators.find((x) => x.id === "描-5").avg, 1);
  assert.equal(b.state.items.length, 2);
});

test("送出答案評盡-4；完成順序亂掉也會依對話位置排好", async () => {
  const late = await update4DMessage({ state: emptyState(), stage: "原因", messages: convo(5), mock: mockMsg({ "盡-3": 2 }) });
  const r = await update4DMessage({ state: late.state, stage: "原因", messages: convo(3), mock: mockMsg({ "盡-3": 0 }) });
  assert.deepEqual(r.state.items.map((x) => x.at), [3, 5]);
  const withAns = await update4DAnswer({
    state: r.state, stage: "原因", messages: convo(5), answers: ["答案"],
    mock: JSON.stringify({ indicators: [{ id: "盡-4", score: 2, evidence: ["個人結果"] }] }),
  });
  assert.equal(dim(withAns, "D4"), 18.75); // 盡-4 2、盡-3 平均 1 → 3/4×25
});

test("程式判斷觸發條件：第一則的辨識類一律不適用；第二則以後委-6＋7 不能不適用", async () => {
  const first = await update4DMessage({ state: emptyState(), stage: "原因", messages: convo(1), mock: mockMsg({ "辨-1": 2 }) });
  assert.equal(first.judgement.indicators.find((x) => x.id === "辨-1").na, true);
  const later = await update4DMessage({ state: emptyState(), stage: "原因", messages: convo(3), mock: mockMsg({}) });
  const x = later.judgement.indicators.find((i) => i.id === "委-6＋7");
  assert.equal(x.na, false);
  assert.equal(x.score, 0);
});

test("finish4D：練習「要提示」提早結束，整回合沒機會的指標不列入（missingAs: null）", async () => {
  const only = ["辨-1", "辨-3"];
  const r = await update4DMessage({ state: emptyState(), stage: "練習", messages: convo(3), only, mock: mockMsg({ "辨-1": 2 }) });
  assert.equal(dim(r, "D3"), 12.5); // 辨-3 算 0：2/4×25
  assert.equal(dim(finish4D(r.state, { only, missingAs: null }), "D3"), 25); // 辨-3 未觀察到：2/2×25
});
