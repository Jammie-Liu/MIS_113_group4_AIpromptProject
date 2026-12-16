import { test } from "node:test";
import assert from "node:assert/strict";
import { splitReply, askAnswerAI, POINTS_MARK } from "./answerAI.js";

test("askAnswerAI：只存一般的回答，不再附候選答案", async () => {
  const history = await askAnswerAI([], "為什麼卡車會撞橋？");
  const last = history.at(-1);
  assert.equal(last.role, "ai");
  assert.ok(!last.content.includes(POINTS_MARK));
  assert.ok(last.content.includes("\n\n")); // 有分段
});

test("splitReply：舊訊息後面的「【候選答案】」拿掉，points 一律空", () => {
  assert.deepEqual(splitReply(`回答一段話。\n\n${POINTS_MARK}\n- 原因甲`), { reply: "回答一段話。", points: [] });
  assert.deepEqual(splitReply("主要有兩個原因：\n1. 甲\n2. 乙"), { reply: "主要有兩個原因：\n1. 甲\n2. 乙", points: [] });
});
