import { test } from "node:test";
import assert from "node:assert/strict";
import { applyFacets, groupIntoFacets, generateBaseline } from "./baseline.js";

const details = [
  "大部分路段限高只有約 10 英尺",
  "一般手機導航不會考慮車輛高度",
  "Storrow Drive 原本設計成只給小客車走的景觀大道",
  "駕駛專心看導航而忽略警告標誌",
];

test("applyFacets：照 AI 的分組組成「面向名稱：」＋每個細項一行「● 」", () => {
  const out = applyFacets(details, { facets: [
    { name: "道路結構", items: [3, 1] },
    { name: "導航", items: [2] },
    { name: "駕駛人", items: [4] },
  ] });
  assert.deepEqual(out, [
    "道路結構：\n● Storrow Drive 原本設計成只給小客車走的景觀大道\n● 大部分路段限高只有約 10 英尺",
    "導航：\n● 一般手機導航不會考慮車輛高度",
    "駕駛人：\n● 駕駛專心看導航而忽略警告標誌",
  ]);
});

test("applyFacets：編號不存在或重複的忽略，沒分到的細項各自一格（不會漏掉）", () => {
  const out = applyFacets(details, { facets: [{ name: "道路結構", items: [1, 3, 9] }, { name: "重複", items: [3] }] });
  assert.deepEqual(out, [
    "道路結構：\n● 大部分路段限高只有約 10 英尺\n● Storrow Drive 原本設計成只給小客車走的景觀大道",
    "● 一般手機導航不會考慮車輛高度",
    "● 駕駛專心看導航而忽略警告標誌",
  ]);
});

test("groupIntoFacets：AI 回傳看不懂就每個細項各自一格", async () => {
  assert.deepEqual(await groupIntoFacets("原因", details, () => "不是 JSON"), details.map((d) => `● ${d}`));
});

test("generateBaseline：② 回答 → ③ 列出細項 → ④ 分成面向", async () => {
  const mock = ({ system }) => {
    if (system.includes("細項清單，每項有編號")) return JSON.stringify({ facets: [{ name: "道路結構", items: [1, 2] }] });
    if (system.includes("各列成一項")) return JSON.stringify({ 原因: ["橋很低", "道路是景觀大道"], 解方: [] });
    return "回答內容";
  };
  const { rows } = await generateBaseline({
    issue: { topic: "題目", content: "內容" },
    questions: [{ q_id: 1, type: "原因" }, { q_id: 2, type: "解方" }],
    mock,
  });
  assert.deepEqual(rows, [{ q_id: 1, content: "道路結構：\n● 橋很低\n● 道路是景觀大道" }]);
});

test("generateBaseline：第一次整理不出細項就重問一次；兩次都沒有才失敗", async () => {
  let calls = 0;
  const mock = ({ system }) => {
    if (system.includes("細項清單，每項有編號")) return JSON.stringify({ facets: [{ name: "原因", items: [1] }] });
    if (system.includes("各列成一項")) return ++calls === 1 ? '{"原因":[],"解方":[]}' : '{"原因":["原因甲"],"解方":[]}';
    return "回答";
  };
  const issue = { topic: "題目", content: "內容" };
  const questions = [{ q_id: 1, type: "原因" }, { q_id: 2, type: "解方" }];
  const { rows } = await generateBaseline({ issue, questions, mock });
  assert.equal(calls, 2);
  assert.deepEqual(rows, [{ q_id: 1, content: "原因：\n● 原因甲" }]);

  await assert.rejects(
    generateBaseline({ issue, questions, mock: ({ system }) => (system.includes("各列成一項") ? '{"原因":[],"解方":[]}' : "回答") }),
    /沒有整理出任何面向/,
  );
});
