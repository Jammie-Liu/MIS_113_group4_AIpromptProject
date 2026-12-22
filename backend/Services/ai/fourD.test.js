import { test } from "node:test";
import assert from "node:assert/strict";
import { repairQuotes, repairBrackets } from "./fourD.js";

test("修 JSON：原話裡沒跳脫的英文雙引號", () => {
  const bad = '{"indicators":[{"id":"描-5","quote":"市政府推出"Stay Away"廣告","score":2,"reason":"有背景"},{"id":"辨-1","quote":"","score":"na","reason":"沒有"}]}';
  assert.throws(() => JSON.parse(bad));
  const r = JSON.parse(repairQuotes(bad));
  assert.equal(r.indicators[0].quote, '市政府推出"Stay Away"廣告');
  assert.equal(r.indicators[1].score, "na");
});

test("修 JSON：引號在字串結尾前、後面接逗號的情況", () => {
  const bad = '{"a":"他說"好"","b":[1,2],"c":"說"不要", 我們決定","d":true}';
  const r = JSON.parse(repairQuotes(bad));
  assert.equal(r.a, '他說"好"');
  assert.equal(r.c, '說"不要", 我們決定');
  assert.equal(r.d, true);
});

test("修 JSON：本來就正確的 JSON 不會被改壞", () => {
  const ok = JSON.stringify({ x: 'a "b" c', y: ["1", { z: "\\n" }], n: null });
  assert.equal(repairQuotes(ok), ok);
});

test("修 JSON：陣列最後少了 ]（Nova 實際回覆：...false}}）", () => {
  const bad = '{"indicators":[{"id":"描-5","quote":"列出 3 項對策","score":2},{"id":"描-6","quote":"","score":"na","reason":"沒有"}}';
  assert.throws(() => JSON.parse(bad));
  const r = JSON.parse(repairBrackets(repairQuotes(bad)));
  assert.equal(r.indicators.length, 2);
  assert.equal(r.indicators[1].score, "na");
});

test("修 JSON：字串裡的括號不會被當成括號；最後沒關的會補上", () => {
  assert.deepEqual(JSON.parse(repairBrackets('{"a":"x}]{","b":[1,{"c":2}')), { a: "x}]{", b: [1, { c: 2 }] });
  const ok = JSON.stringify({ a: [{ b: "]}" }], c: {} });
  assert.equal(repairBrackets(ok), ok);
});

test("修 JSON：少了 ] 而且後面還有 privacy、comments", () => {
  const bad = '{"indicators":[{"id":"盡-3","score":"na"},{"id":"盡-1","score":0}},"privacy":{"triggered":false,"reason":""},"comments":{"盡責":"x"}}';
  const r = JSON.parse(repairBrackets(repairQuotes(bad)));
  assert.equal(r.indicators.length, 2);
  assert.equal(r.privacy.triggered, false);
  assert.equal(r.comments["盡責"], "x");
});
