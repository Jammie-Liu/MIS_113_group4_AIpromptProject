import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeBullets, splitReply, joinReply, askAnswerAI, POINTS_MARK } from "./answerAI.js";

test("各種列點符號、粗體都統一成「- 」開頭", () => {
  const text = "1. **淨高**太低\n2) 司機不熟路\n* 導航沒有區分車種\n• 標示不清楚\n（5）罰則太輕";
  assert.equal(normalizeBullets(text), "- 淨高太低\n- 司機不熟路\n- 導航沒有區分車種\n- 標示不清楚\n- 罰則太輕");
});

test("splitReply：「【候選答案】」前面是聊天區的回答，後面是勾選區的列點", () => {
  const content = `這件事主要跟成本有關，\n也跟監督不足有關。\n\n${POINTS_MARK}\n- 供應商壓成本\n* 平台沒有稽核`;
  const r = splitReply(content);
  assert.equal(r.reply, "這件事主要跟成本有關，\n也跟監督不足有關。");
  assert.deepEqual(r.points, ["供應商壓成本", "平台沒有稽核"]);
});

test("splitReply：沒有原因／解方（例如回應道謝）→ 沒有列點；舊格式（整則列點）也拆得出來", () => {
  assert.deepEqual(splitReply("不客氣！"), { reply: "不客氣！", points: [] });
  assert.deepEqual(splitReply("可以從這幾點思考：\n- 甲\n- 乙").points, ["甲", "乙"]);
});

test("joinReply 跟 splitReply 互相還原", () => {
  const content = joinReply("回答一段話。", ["原因一", "原因二"]);
  assert.deepEqual(splitReply(content), { reply: "回答一段話。", points: ["原因一", "原因二"] });
  assert.equal(joinReply("不客氣！", []), "不客氣！");
});

test("askAnswerAI 存進對話的是「回答＋【候選答案】列點」", async () => {
  const history = await askAnswerAI([], "為什麼卡車會撞橋？");
  const { reply, points } = splitReply(history.at(-1).content);
  assert.ok(reply.length > 0 && !reply.includes("- "));
  assert.ok(points.length >= 1);
});
