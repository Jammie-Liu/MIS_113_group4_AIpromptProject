import { test } from "node:test";
import assert from "node:assert/strict";
import { MESSAGE_INDICATORS } from "./indicators4D.js";
import { scoreRound, teamScore4D } from "./score4D.js";
import { normalizeMessage, normalizeAnswer, compareWithAI } from "./fourD.js";

// 小工具：一則訊息的評分。all＝其他指標的分數（"na"＝不適用），overrides 改特定指標
function msg(all, overrides = {}, privacy = false) {
  return {
    kind: "message",
    indicators: MESSAGE_INDICATORS.map((i) => {
      const s = overrides[i.id] ?? all;
      return s === "na" ? { id: i.id, score: null, na: true, uncertain: false } : { id: i.id, score: s, na: false, uncertain: false };
    }),
    privacy: { triggered: privacy },
    suggestions: { D1: "委託的評語" },
  };
}
const ans = (score) => ({ kind: "answer", indicators: [{ id: "盡-4", score, na: false, uncertain: false }], privacy: { triggered: false }, suggestions: {} });
const dim = (r, type) => r.rows.find((x) => x.type === type).score;
const ind = (r, id) => r.indicators.find((x) => x.id === id);

test("全部 2 分＋送出答案盡-4 也 2 分：每個維度 25，總分 100", () => {
  const r = scoreRound([msg(2), ans(2)]);
  assert.equal(r.total, 100);
  assert.deepEqual(r.rows.map((x) => x.type), ["D1", "D2", "D3", "D4"]);
  assert.equal(r.rows[0].suggestion, "委託的評語");
});

test("指標取「有機會」那幾則的平均：辨-1 三則 0、不適用、2 → 平均 1", () => {
  const r = scoreRound([msg("na", { "辨-1": 0 }), msg("na"), msg("na", { "辨-1": 2 })]);
  assert.deepEqual(ind(r, "辨-1"), { id: "辨-1", avg: 1, count: 2 });
});

test("整回合都不適用的指標算 0（競賽）；練習用 missingAs: null 不列入", () => {
  const items = [msg("na", { "辨-1": 2, "辨-2": 2 })]; // 辨-3 整回合都不適用
  assert.equal(ind(scoreRound(items), "辨-3").avg, 0);
  assert.equal(dim(scoreRound(items), "D3"), round2((4 / 6) * 25)); // 2＋2＋0 ÷ 6
  assert.equal(dim(scoreRound(items, { missingAs: null }), "D3"), 25); // 只算辨-1、辨-2
});

test("D2（描述）：核心平均一半＋進階 描-4 平均 2 → 4/8×25 + 2 = 14.5", () => {
  const r = scoreRound([msg(1, { "描-1＋3": 0, "描-4": 2, "描-7": 0 })]);
  assert.equal(dim(r, "D2"), 14.5);
});

test("盡-4 只看送出答案那幾次；還沒送出 → 0", () => {
  assert.equal(dim(scoreRound([msg(0, { "盡-3": 2 })]), "D4"), 12.5); // (0+2)/4×25
  assert.equal(dim(scoreRound([msg(0, { "盡-3": 2 }), ans(2)]), "D4"), 25);
});

test("盡-4 取最後一次送出答案的判斷，不取平均", () => {
  assert.equal(dim(scoreRound([msg(0, { "盡-3": 2 }), ans(0), ans(2)]), "D4"), 25);
  assert.equal(dim(scoreRound([msg(0, { "盡-3": 2 }), ans(2), ans(0)]), "D4"), 12.5);
});

test("compareWithAI：照抄、幾乎照抄、自己改寫", () => {
  const messages = [
    { role: "student", content: "還有其他原因嗎" },
    { role: "ai", content: "還有兩個原因：\n\n1. 競爭壓力：同業都在縮短營業時間。\n2. 供應鏈問題：貨源不穩定。" },
  ];
  const r = compareWithAI(messages, ["競爭壓力：同業都在縮短營業時間。", "供應鏈問題：貨源不太穩定", "員工太累，留不住人"]);
  assert.match(r[0], /照抄 AI #2/);
  assert.match(r[1], /幾乎照抄 AI #2/);
  assert.match(r[2], /跟 AI 原文不同/);
  assert.match(r.at(-1), /AI #2 列了 2 點，學生送出其中 2 點/);
  assert.match(compareWithAI(messages, ["競爭壓力：同業都在縮短營業時間。"]).at(-1), /列了 2 點，學生送出其中 1 點（第 1 點）→ 挑選/);
});

test("盡-1 任何一則觸發：盡責只扣一次 5 分，最低 0", () => {
  const r = scoreRound([msg(2, {}, true), msg(2, {}, true), ans(2)]);
  assert.equal(dim(r, "D4"), 20);
  assert.equal(dim(scoreRound([msg(0, {}, true)]), "D4"), 0);
});

test("練習只算適用指標：only 以外的指標不算，沒有指標的維度是 null", () => {
  const r = scoreRound([msg(2)], { only: ["描-5", "描-2"] });
  assert.equal(dim(r, "D2"), 25);
  assert.equal(dim(r, "D1"), null);
});

test("normalizeMessage：不適用要有理由；分數不在 0～2 改成 0；漏評當 0", () => {
  const raw = { indicators: [
    { id: "辨-1", score: "na", reason: "AI 沒給事實" },
    { id: "辨-2", score: "na", reason: "" },
    { id: "描-5", score: 3, reason: "" },
    { id: "描-1+3", quote: "原話", score: 1, reason: "別名" },
    { id: "描-2", score: 2, reason: "沒引用原話" },
  ] };
  const r = normalizeMessage(raw);
  const get = (id) => r.indicators.find((x) => x.id === id);
  assert.equal(get("辨-1").na, true);
  assert.equal(get("辨-2").score, 0);
  assert.equal(get("辨-2").uncertain, true);
  assert.equal(get("描-5").score, 0);
  assert.equal(get("描-1＋3").score, 1);
  assert.equal(get("描-2").score, 0); // 有給分但沒引用學生原話
  assert.equal(get("委-1").score, 0);
  assert.equal(get("委-1").uncertain, true);
});

test("normalizeAnswer：盡-4 有給分但沒有有效證據 → 0", () => {
  const messages = [{ role: "student", content: "a" }, { role: "ai", content: "b" }];
  assert.equal(normalizeAnswer({ indicators: [{ id: "盡-4", score: 2, evidence: [2] }] }, messages).indicators[0].score, 0);
  assert.equal(normalizeAnswer({ indicators: [{ id: "盡-4", score: 2, evidence: ["個人結果", 1] }] }, messages).indicators[0].score, 2);
});

test("小組取組員平均", () => {
  const t = teamScore4D([scoreRound([msg(2), ans(2)]), scoreRound([msg(0), ans(0)])]);
  assert.equal(t.total, 50);
  assert.equal(t.rows.find((x) => x.type === "D3").score, 12.5);
});

function round2(x) { return Math.round(x * 100) / 100; }

test("privacyCheck：手機、身分證、學號、email 由程式直接判觸發；公眾人物不觸發", async () => {
  const { privacyCheck } = await import("./fourD.js");
  assert.equal(privacyCheck({}, "我是王小明，學號 113306999，電話 0912-345-678").triggered, true);
  assert.equal(privacyCheck({}, "身分證 A123456789").triggered, true);
  assert.equal(privacyCheck({}, "寄到 abc@gmail.com").triggered, true);
  assert.equal(privacyCheck({}, "統一超商總經理說 2024 年有 7000 家店").triggered, false);
  assert.equal(privacyCheck({ triggered: true, reason: "AI 判斷" }, "沒有格式明確的個資").triggered, true);
});

test("FOURD_SPLIT=1：依維度分開問 4 次，合起來跟一次評全部一樣", async () => {
  const { judge4DMessage } = await import("./fourD.js");
  const { MESSAGE_INDICATORS } = await import("./indicators4D.js");
  const messages = [{ role: "student", content: "第一則" }];
  const systems = [];
  const mock = ({ system }) => {
    systems.push(system);
    const ids = MESSAGE_INDICATORS.filter((i) => system.includes(`【${i.id} `)).map((i) => i.id);
    // AI 多寫了別的維度的指標（描-5 不適用）：不能蓋掉描述那一次的判斷
    const extra = ids.includes("描-5") ? [] : [{ id: "描-5", score: "na", reason: "亂寫的" }];
    return JSON.stringify({ indicators: [...ids.map((id) => ({ id, quote: "第一則", score: 1, reason: "測試" })), ...extra],
      privacy: { triggered: false, reason: "" }, comments: { 描述: "描述評語", 盡責: "盡責評語" } });
  };
  process.env.FOURD_SPLIT = "1";
  try {
    const r = await judge4DMessage({ stage: "原因", messages, mock });
    assert.equal(systems.length, 4);
    assert.equal(systems.filter((s) => s.includes("盡-1 資安與隱私")).length, 1); // 盡-1 只問一次
    assert.equal(r.indicators.length, MESSAGE_INDICATORS.length);
    assert.equal(r.indicators.find((x) => x.id === "描-5").score, 1);
    assert.equal(r.suggestions.D2, "描述評語");
  } finally {
    delete process.env.FOURD_SPLIT;
  }
});

test("理由檢查：不適用的理由在講「學生沒做」→ 改成 0；講情境的不改", () => {
  const messages = [{ role: "student", content: "問題" }, { role: "ai", content: "回答" }, { role: "student", content: "謝謝" }];
  const r = normalizeMessage({ indicators: [
    { id: "辨-1", score: "na", reason: "學生沒有對 AI 的事實進行查證" },
    { id: "描-4", score: "na", reason: "這則沒有提供範例" },
    { id: "辨-2", score: "na", reason: "前面 AI 沒有推論或結論" },
    { id: "描-5", score: "na", reason: "這則沒有提出新任務" },
  ] }, undefined, messages);
  const get = (id) => r.indicators.find((x) => x.id === id);
  assert.equal(get("辨-1").score, 0);
  assert.equal(get("描-4").score, 0);
  assert.equal(get("辨-2").na, true);
  assert.equal(get("描-5").na, true);
});
