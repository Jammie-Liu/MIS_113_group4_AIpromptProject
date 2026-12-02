import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeBullets, toIntroAndPoints, askAnswerAI } from "./answerAI.js";

test("各種列點符號、粗體都統一成「- 」開頭", () => {
  const text = "可以從這幾點思考：\n1. **淨高**太低\n2) 司機不熟路\n* 導航沒有區分車種\n• 標示不清楚\n（5）罰則太輕";
  assert.equal(normalizeBullets(text), "可以從這幾點思考：\n- 淨高太低\n- 司機不熟路\n- 導航沒有區分車種\n- 標示不清楚\n- 罰則太輕");
});

test("拆成 { intro, points }：開場一句、列點一項一項", () => {
  const r = toIntroAndPoints("可以從這幾點思考：\n\n- 供應商壓成本\n- 平台沒有稽核\n");
  assert.equal(r.intro, "可以從這幾點思考：");
  assert.deepEqual(r.points, ["供應商壓成本", "平台沒有稽核"]);
});

test("askAnswerAI 存進對話的是整理過的列點", async () => {
  const history = await askAnswerAI([], "為什麼卡車會撞橋？");
  const last = history.at(-1);
  assert.equal(last.role, "ai");
  assert.ok(toIntroAndPoints(last.content).points.length >= 1);
});
