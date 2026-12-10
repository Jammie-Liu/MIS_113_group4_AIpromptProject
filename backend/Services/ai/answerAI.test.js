import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeBullets, splitReply, joinReply, askAnswerAI, pickCandidates, candidatesOf, POINTS_MARK } from "./answerAI.js";

test("各種列點符號、粗體都統一成「- 」開頭", () => {
  const text = "1. **淨高**太低\n2) 司機不熟路\n* 導航沒有區分車種\n• 標示不清楚\n（5）罰則太輕";
  assert.equal(normalizeBullets(text), "- 淨高太低\n- 司機不熟路\n- 導航沒有區分車種\n- 標示不清楚\n- 罰則太輕");
});

test("splitReply：回答裡的編號清單留在聊天區，「【候選答案】」後面才是勾選區", () => {
  const content = `主要有兩個原因：\n\n1. 成本壓力\n2. 監督不足\n\n${POINTS_MARK}\n- 供應商壓成本讓員工超時`;
  const r = splitReply(content);
  assert.equal(r.reply, "主要有兩個原因：\n\n1. 成本壓力\n2. 監督不足");
  assert.deepEqual(r.points, ["供應商壓成本讓員工超時"]);
});

test("沒有候選答案時也帶「【候選答案】」，回答裡的編號不會被當成候選答案", () => {
  const content = joinReply("名詞解釋：\n1. 稽核＝檢查", []);
  assert.deepEqual(splitReply(content), { reply: "名詞解釋：\n1. 稽核＝檢查", points: [] });
});

test("舊格式（整則列點、沒有標記）也拆得出來", () => {
  assert.deepEqual(splitReply("可以從這幾點思考：\n- 甲\n- 乙").points, ["甲", "乙"]);
});

test("askAnswerAI：有階段才挑候選答案；沒有階段（產生基本答案）就只有回答", async () => {
  const withStage = splitReply((await askAnswerAI([], "為什麼會這樣？", { stage: "原因", topic: "題目" })).at(-1).content);
  assert.ok(withStage.reply.includes("\n\n")); // 有分段
  assert.ok(withStage.points.length >= 1);
  const noStage = splitReply((await askAnswerAI([], "題目")).at(-1).content);
  assert.deepEqual(noStage.points, []);
});

test("pickCandidates：AI 回傳的列點整理好；回傳空的就沒有候選答案", async () => {
  assert.deepEqual(await pickCandidates({ reply: "…", stage: "原因", mock: "1. 原因甲\n2. 原因乙" }), ["原因甲", "原因乙"]);
  assert.deepEqual(await pickCandidates({ reply: "…", stage: "原因", mock: "" }), []);
});

test("pickCandidates：沒給題目時，指示裡不會要求「跟題目有關」", async () => {
  let seen = "";
  await pickCandidates({ reply: "1. 甲\n2. 乙", stage: "原因", topic: "", mock: ({ system, messages }) => { seen = system + messages[0].content; return '{"items":["甲","乙"]}'; } });
  assert.ok(!seen.includes("<題目>") && !seen.includes("跟題目有關"));
  await pickCandidates({ reply: "1. 甲", stage: "原因", topic: "舊金山自駕車", mock: ({ system, messages }) => { seen = system + messages[0].content; return '{"items":["甲"]}'; } });
  assert.ok(seen.includes("<題目>") && seen.includes("不確定就列"));
});

test("candidatesOf：讀 JSON；空陣列＝沒有候選答案；「沒有可列出的原因」這類說明句擋掉", () => {
  assert.deepEqual(candidatesOf('{"items":["平台壓低進貨價", "**監督不足**"]}'), ["平台壓低進貨價", "監督不足"]);
  assert.deepEqual(candidatesOf('{"items":[]}'), []);
  assert.deepEqual(candidatesOf("- 目前沒有可列出的原因，因為回答並沒有提供任何具體的原因。"), []);
  assert.deepEqual(candidatesOf('{"items":["回答沒有提到原因"]}'), []);
  assert.deepEqual(candidatesOf("- 原因甲\n- 原因乙"), ["原因甲", "原因乙"]); // 不是 JSON 時退回讀列點
  // 一般答案裡的「沒有」「不清楚」不能被擋掉
  assert.deepEqual(candidatesOf('{"items":["平台沒有提供員工勞健保", "限高標示不清楚，司機看不到"]}'), ["平台沒有提供員工勞健保", "限高標示不清楚，司機看不到"]);
});

test("pickCandidates：把學生這次的問題一起給挑候選答案的 AI（追問來源時才能判斷不是原因）", async () => {
  let seen = "";
  await pickCandidates({ reply: "可以查新聞報導", stage: "原因", topic: "題目", question: "資料來源是哪裡？",
    mock: ({ system, messages }) => { seen = system + messages[0].content; return '{"items":[]}'; } });
  assert.ok(seen.includes("<學生的問題>\n資料來源是哪裡？") && seen.includes("資料來源、出處"));
});
