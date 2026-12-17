import { test } from "node:test";
import assert from "node:assert/strict";
import { callAI, _setSenderForTest } from "./aiClient.js";

const tick = () => new Promise((r) => setTimeout(r, 5));

test("排隊：同時最多 AI_MAX_CONCURRENCY 個；回答學生（high）插隊排在 4D（low）前面", async () => {
  process.env.AI_MAX_CONCURRENCY = "2";
  let now = 0, peak = 0;
  const order = [];
  const gates = [];
  _setSenderForTest(async ({ system }) => {
    now++; peak = Math.max(peak, now);
    order.push(system);
    await new Promise((r) => gates.push(r));
    now--;
    return system;
  }, [0]);
  try {
    const calls = ["4D-1", "4D-2", "4D-3", "4D-4"].map((s) => callAI({ system: s, messages: [] }));
    await tick();
    calls.push(callAI({ system: "回答", messages: [], priority: "high" }));
    while (order.length < 5) { await tick(); gates.shift()?.(); }
    gates.forEach((g) => g());
    await Promise.all(calls);
    assert.equal(peak, 2);
    assert.deepEqual(order.slice(0, 3), ["4D-1", "4D-2", "回答"]); // 回答排在還沒送出的 4D-3、4D-4 前面
  } finally {
    _setSenderForTest(null);
    delete process.env.AI_MAX_CONCURRENCY;
  }
});

test("被 AWS 擋（Too many requests）會等一下再試；其他錯誤直接丟出", async () => {
  let n = 0;
  _setSenderForTest(async () => {
    if (++n < 3) throw Object.assign(new Error("Too many requests, please wait before trying again."), { name: "ThrottlingException" });
    return "ok";
  }, [0, 0, 0]);
  try {
    assert.equal(await callAI({ system: "", messages: [] }), "ok");
    assert.equal(n, 3);
    _setSenderForTest(async () => { throw new Error("AccessDenied"); }, [0]);
    await assert.rejects(callAI({ system: "", messages: [] }), /AccessDenied/);
    _setSenderForTest(async () => { throw new Error("Too many requests"); }, [0, 0]);
    await assert.rejects(callAI({ system: "", messages: [] }), /Too many requests/); // 重試用完就放棄
  } finally {
    _setSenderForTest(null);
  }
});
