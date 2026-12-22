import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAIJSON, repairJSON } from "./aiJSON.js";

// 亭慧 2026-12-22 實測抓到的 Nova 回覆（4D 描述那組）：indicators 陣列最後少了 ]
const REAL = '{"indicators":[{"id":"描-5","quote":"我們決定先處理「遊客行為的源頭」，請只針對這個角度，列出 3 項可能的對策。","score":2,"reason":"有目標和要求","uncertain":false},{"id":"描-6","quote":"","score":"na","reason":"這則沒有設定任何邊界或限制","uncertain":false},{"id":"描-7","quote":"","score":"na","reason":"這則沒有設定AI的互動模式","uncertain":false}}';

test("正確的 JSON：照原樣讀，前後的說明文字和 ``` 不影響", () => {
  assert.deepEqual(parseAIJSON('好的，結果如下：\n```json\n{"a":[1,{"b":"x}]"}]}\n```\n以上'), { a: [1, { b: "x}]" }] });
  const ok = JSON.stringify({ x: 'a "b" c', y: ["1", { z: "\\n" }], n: null });
  assert.equal(repairJSON(ok), ok);
});

test("實測：陣列最後少了 ]", () => {
  assert.throws(() => JSON.parse(REAL));
  const r = parseAIJSON(REAL);
  assert.deepEqual(r.indicators.map((x) => x.score), [2, "na", "na"]);
});

test("少了 ] 而且後面還有 privacy、comments（盡責那組）", () => {
  const r = parseAIJSON('{"indicators":[{"id":"盡-3","score":"na"},{"id":"盡-1","score":0}},"privacy":{"triggered":false,"reason":""},"comments":{"盡責":"x"}}');
  assert.equal(r.indicators.length, 2);
  assert.equal(r.privacy.triggered, false);
  assert.equal(r.comments["盡責"], "x");
});

test("少了 }：陣列直接關掉", () => {
  assert.deepEqual(parseAIJSON('{"items":[{"a":1},{"a":2]}'), { items: [{ a: 1 }, { a: 2 }] });
});

test("字串裡沒跳脫的英文雙引號", () => {
  const r = parseAIJSON('{"indicators":[{"quote":"市政府推出"Stay Away"廣告","score":2},{"quote":"說"不要", 我們決定","score":1}]}');
  assert.equal(r.indicators[0].quote, '市政府推出"Stay Away"廣告');
  assert.equal(r.indicators[1].quote, '說"不要", 我們決定');
});

test("不合法的反斜線、最後多的逗號", () => {
  assert.deepEqual(parseAIJSON('{"a":"C:\\path\\u12","b":[1,2,],}'), { a: "C:\\path\\u12", b: [1, 2] });
});

test("回覆被截斷：已經完整的部分留下來", () => {
  const r = parseAIJSON('{"indicators":[{"id":"描-5","score":2,"reason":"完整"},{"id":"描-2","score":1,"reason":"寫到一半');
  assert.equal(r.indicators[0].reason, "完整"); // 寫到一半的那一筆不收（沒評到的指標，fourD.js 會給 0 並標「不確定」）
  assert.equal(r.indicators.length, 1);
  assert.deepEqual(parseAIJSON('{"a":1,"b":[1,2],"c'), { a: 1, b: [1, 2] });
});

test("真的不是 JSON：錯誤訊息說是哪個 AI", () => {
  assert.throws(() => parseAIJSON("我不知道", "評分 AI"), /評分 AI沒有回傳 JSON/);
  assert.throws(() => parseAIJSON('{"a": 1 2 3}', "評分 AI"), /JSON 修過還是壞掉（評分 AI）/);
});
