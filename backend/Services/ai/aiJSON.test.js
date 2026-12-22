import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAIJSON } from "./aiJSON.js";

// 亭慧 2026-12-22 實測抓到的兩種 Nova 回覆（4D 描述那組）
const REAL_1 = '{"indicators":[{"id":"描-5","quote":"我們決定先處理「遊客行為的源頭」，請只針對這個角度，列出 3 項可能的對策。","score":2,"reason":"有目標和要求","uncertain":false},{"id":"描-6","quote":"","score":"na","reason":"這則沒有設定任何邊界或限制","uncertain":false},{"id":"描-7","quote":"","score":"na","reason":"這則沒有設定AI的互動模式","uncertain":false}}';
const REAL_2 = '{"indicators":[{"id":"描-5","quote":"我們決定先處理「遊客行為的源頭」","score":2,"reason":"有目的","uncertain":false},{"id":"描-7","quote":"","score":"na","reason":"這則沒有設定任何互動模式","uncertain":false},"comments":{"描述":"學生明確說明了問題。"}}';

test("正確的 JSON：照原樣讀，前後的說明文字和 ``` 不影響", () => {
  assert.deepEqual(parseAIJSON('好的，結果如下：\n```json\n{"a":[1,{"b":"x}]"}]}\n```\n以上'), { a: [1, { b: "x}]" }] });
});

test("實測 1：陣列最後少了 ]（...false}}）", () => {
  assert.throws(() => JSON.parse(REAL_1));
  assert.deepEqual(parseAIJSON(REAL_1).indicators.map((x) => x.score), [2, "na", "na"]);
});

test("實測 2：陣列沒關就接下一個欄位（...false},\"comments\":{...}}）", () => {
  assert.throws(() => JSON.parse(REAL_2));
  const r = parseAIJSON(REAL_2);
  assert.deepEqual(r.indicators.map((x) => x.score), [2, "na"]);
  assert.equal(r.comments["描述"], "學生明確說明了問題。");
});

test("字串裡沒跳脫的英文雙引號", () => {
  const r = parseAIJSON('{"indicators":[{"quote":"市政府推出"Stay Away"廣告","score":2},{"quote":"說"不要", 我們決定","score":1}]}');
  assert.equal(r.indicators[0].quote, '市政府推出"Stay Away"廣告');
  assert.equal(r.indicators[1].quote, '說"不要", 我們決定');
});

test("不合法的反斜線、多的逗號、少的逗號", () => {
  assert.deepEqual(parseAIJSON('{"a":"C:\\path\\u12","b":[1,2,],}'), { a: "C:\\path\\u12", b: [1, 2] });
  assert.deepEqual(parseAIJSON('{"原因":["一""二"] "解方":["三"]}'), { 原因: ["一", "二"], 解方: ["三"] });
});

test("回覆被截斷：已經完整的部分留下來", () => {
  const r = parseAIJSON('{"indicators":[{"id":"描-5","score":2,"reason":"完整"},{"id":"描-2","score":1,"reason":"寫到一半');
  assert.equal(r.indicators[0].reason, "完整");
  assert.equal(r.indicators[1].score, 1);
});

test("真的不是 JSON：錯誤訊息說是哪個 AI", () => {
  assert.throws(() => parseAIJSON("我不知道", "評分 AI"), /評分 AI沒有回傳 JSON/);
  assert.throws(() => parseAIJSON("{ 這不是 JSON }", "評分 AI"), /JSON 修過還是壞掉（評分 AI）/);
});

// 模擬測試：每種 AI 的回覆格式，把每個括號「刪掉／多一個／寫錯」、每個逗號「刪掉／多一個」、截斷最後，
// 一次一個錯，看能不能讀回完全一樣的內容。少數情況本身有兩種讀法（例如 1,2 少了逗號變成 12），所以不要求 100%
const SAMPLES = {
  "4D 評分": { indicators: [1, 2, 3].map((n) => ({ id: `辨-${n}`, quote: n === 2 ? "原話" : "", score: n === 2 ? 2 : "na", reason: "理由", uncertain: false })), privacy: { triggered: false, reason: "" }, comments: { 辨識: "評語" } },
  "4D 盡-4": { indicators: [{ id: "盡-4", evidence: ["個人結果", "具體指示"], score: 1, reason: "理由" }], comments: { 盡責: "評語" } },
  "答案評分": { items: [1, 2, 3].map((n) => ({ index: n, match: n === 1 ? "basic" : "none", basic_ans_id: n === 1 ? 12 : null, reason: "理由" })) },
  "基本答案": { 原因: ["原因一", "原因二", "原因三"], 解方: ["解方一", "解方二"] },
  "分面向": { facets: [{ name: "政府", items: [1, 2] }, { name: "居民", items: [3] }] },
};
function variants(good) {
  const out = [];
  for (let i = 0; i < good.length; i++) {
    const c = good[i];
    if ("{}[]".includes(c)) {
      out.push(good.slice(0, i) + good.slice(i + 1));
      out.push(good.slice(0, i) + c + good.slice(i));
      if ("}]".includes(c)) out.push(good.slice(0, i) + (c === "}" ? "]" : "}") + good.slice(i + 1));
    }
    if (c === ",") {
      out.push(good.slice(0, i) + good.slice(i + 1));
      out.push(good.slice(0, i) + ",," + good.slice(i + 1));
    }
  }
  out.push(good.slice(0, -1), good.slice(0, -2));
  return out;
}
for (const [name, obj] of Object.entries(SAMPLES)) {
  test(`模擬測試：${name}的回覆錯一個括號或逗號，90% 以上讀回完全一樣`, () => {
    const want = JSON.stringify(obj);
    const all = variants(want);
    const ok = all.filter((v) => { try { return JSON.stringify(parseAIJSON(v)) === want; } catch { return false; } }).length;
    assert.ok(ok / all.length >= 0.9, `${ok}/${all.length}`);
  });
}
