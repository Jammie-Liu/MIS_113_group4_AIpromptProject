import { test } from "node:test";
import assert from "node:assert/strict";
import { repairQuotes } from "./fourD.js";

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
