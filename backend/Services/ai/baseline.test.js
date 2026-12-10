import { test } from "node:test";
import assert from "node:assert/strict";
import { applyMerge, mergeSimilar, generateBaseline } from "./baseline.js";

const items = ["員工超時工作", "供應商壓成本", "員工被迫長時間加班", "平台沒有稽核"];

test("applyMerge：意思相近的合成一項，用代表說法", () => {
  const out = applyMerge(items, { groups: [
    { content: "員工被迫長時間超時工作", members: [1, 3] },
    { content: "供應商壓成本", members: [2] },
    { content: "平台沒有稽核", members: [4] },
  ] });
  assert.deepEqual(out, ["員工被迫長時間超時工作", "供應商壓成本", "平台沒有稽核"]);
});

test("applyMerge：編號不存在或重複的忽略，漏掉的項目保留原樣", () => {
  const out = applyMerge(items, { groups: [{ content: "員工超時", members: [1, 3, 9] }, { content: "重複", members: [3] }] });
  assert.deepEqual(out, ["員工超時", "供應商壓成本", "平台沒有稽核"]);
});

test("mergeSimilar：AI 回傳看不懂就維持原清單", async () => {
  assert.deepEqual(await mergeSimilar("原因", items, "不是 JSON"), items);
});

test("generateBaseline：整理後每個階段再合併一次，14 項變 11 項", async () => {
  const reasons = Array.from({ length: 14 }, (_, i) => `原因 ${i + 1}`);
  const mock = ({ system }) => system.includes("面向清單，每項有編號")
    ? JSON.stringify({ groups: [
        { content: "原因 1（合併）", members: [1, 2] },
        { content: "原因 3（合併）", members: [3, 4] },
        { content: "原因 5（合併）", members: [5, 6] },
        ...Array.from({ length: 8 }, (_, i) => ({ content: `原因 ${i + 7}`, members: [i + 7] })),
      ] })
    : JSON.stringify({ 原因: reasons, 解方: ["解方一"] });
  const { rows } = await generateBaseline({
    issue: { topic: "題目", content: "內容" },
    questions: [{ q_id: 1, type: "原因" }, { q_id: 2, type: "解方" }],
    mock,
  });
  assert.equal(rows.filter((r) => r.q_id === 1).length, 11);
  assert.equal(rows.filter((r) => r.q_id === 2).length, 1);
});

test("generateBaseline：第一次整理不出面向就重問一次；兩次都沒有才失敗", async () => {
  let extractCalls = 0;
  const mock = ({ system }) => {
    if (system.includes("一定要直接回答") || system.includes("直接回答")) return "回答內容";
    if (system.includes("面向清單，每項有編號")) return JSON.stringify({ groups: [{ content: "原因甲", members: [1] }] });
    extractCalls++;
    return extractCalls === 1 ? JSON.stringify({ 原因: [], 解方: [] }) : JSON.stringify({ 原因: ["原因甲"], 解方: [] });
  };
  const issue = { topic: "題目", content: "內容" };
  const questions = [{ q_id: 1, type: "原因" }, { q_id: 2, type: "解方" }];
  const { rows } = await generateBaseline({ issue, questions, mock });
  assert.equal(extractCalls, 2);
  assert.deepEqual(rows, [{ q_id: 1, content: "原因甲" }]);

  await assert.rejects(
    generateBaseline({ issue, questions, mock: ({ system }) => (system.includes("面向清單") && !system.includes("每項有編號") ? '{"原因":[],"解方":[]}' : "回答") }),
    /沒有整理出任何面向/,
  );
});
