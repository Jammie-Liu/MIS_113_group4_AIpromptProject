// 把考卷（和考試結果）畫成一頁 HTML：上面是每個指標的答對率，下面是每一題的細節
import { INDICATORS } from "../indicators4D.js";

const NAME = Object.fromEntries([...INDICATORS.map((i) => [i.id, i.name]), ["盡-1", "資安與隱私"]]);
const label = (id) => `${id} ${NAME[id] ?? ""}`;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const show = (v) => (v === "na" ? "不適用" : v === true ? "觸發" : v === false ? "不觸發" : Array.isArray(v) ? v.map(show).join(" 或 ") : String(v));
const ok = (expect, got) => (Array.isArray(expect) ? expect.includes(got) : expect === got);

export function renderReport(cases, results, { exam = "1" } = {}) {
  const ran = Boolean(results);
  const rows = [];
  for (const c of cases) {
    const r = results?.get(c.id);
    for (const [id, expect] of Object.entries(c.expect)) {
      const g = r && !r.error ? r[id] : null;
      rows.push({ c, id, expect, g, error: r?.error, pass: g ? ok(expect, g.got) : null });
    }
  }

  // 每個指標的答對率
  const byInd = new Map();
  for (const x of rows) {
    const s = byInd.get(x.id) ?? { pass: 0, total: 0 };
    s.total++; if (x.pass) s.pass++;
    byInd.set(x.id, s);
  }
  const pass = rows.filter((x) => x.pass).length;
  const errored = cases.filter((c) => results?.get(c.id)?.error).length;
  const erroredRows = rows.filter((x) => x.error).length;
  // AI 回覆壞掉（不是判錯）的題目另外算，不然答對率會被拉低、看不出判斷準不準
  const judged = rows.length - erroredRows;
  const summary = ran ? { pass, total: rows.length, rate: Math.round((pass / rows.length) * 100), errored, erroredRows, judged,
    judgedRate: judged ? Math.round((pass / judged) * 100) : 0 } : null;

  const indTable = [...byInd].map(([id, s]) => {
    const cls = !ran ? "" : s.pass === s.total ? "good" : s.pass / s.total >= 0.5 ? "mid" : "bad";
    return `<tr class="${cls}"><td>${esc(label(id))}</td><td>${s.total}</td>${ran ? `<td>${s.pass}／${s.total}</td>` : ""}</tr>`;
  }).join("");

  const convo = (c) => c.messages.map((m, i) =>
    `<div class="msg ${m.role}"><b>#${i + 1} ${m.role === "student" ? "學生" : "AI"}</b>${esc(m.content)}</div>`).join("")
    + (c.answers ? `<div class="msg answer"><b>送出的答案</b>${esc(c.answers.map((a, i) => `${i + 1}. ${a}`).join("\n"))}</div>` : "");

  const caseBlocks = cases.map((c) => {
    const mine = rows.filter((x) => x.c === c);
    const bad = mine.some((x) => x.pass === false || x.error);
    const lines = mine.map((x) => `<tr class="${x.pass === null ? "" : x.pass ? "good" : "bad"}">
      <td>${esc(label(x.id))}</td><td>${esc(show(x.expect))}</td><td class="why">${esc(c.why?.[x.id])}</td>
      ${ran ? `<td>${x.error ? "（出錯）" : esc(show(x.g?.got))}${x.g?.uncertain ? "（不確定）" : ""}</td><td>${x.pass === null ? "" : x.pass ? "✓" : "✗"}</td><td class="why">${esc(x.error ?? x.g?.reason)}</td>` : ""}
    </tr>`).join("");
    return `<details ${bad || !ran ? "open" : ""} class="${ran ? (bad ? "bad" : "good") : ""}">
      <summary><span class="cid">${esc(c.id)}</span>${esc(c.title)}<span class="stage">${esc(c.stage)}</span></summary>
      <div class="convo">${convo(c)}</div>
      <table><thead><tr><th>指標</th><th>標準答案</th><th>為什麼</th>${ran ? "<th>AI 給的</th><th></th><th>AI 的理由</th>" : ""}</tr></thead><tbody>${lines}</tbody></table>
    </details>`;
  }).join("");

  const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ran ? "4D 評分 AI 成績表" : "4D 評分 AI 考卷"}（第 ${exam} 份）</title>
<style>
:root{--bg:#f6f7f9;--card:#fff;--ink:#1d2330;--mute:#667085;--line:#e4e7ec;--good:#e7f6ec;--goodInk:#1a7f37;--bad:#fdecec;--badInk:#c62828;--mid:#fff6e0;--stu:#eef4ff;--ai:#f2f4f7;--ans:#fff8e6}
@media (prefers-color-scheme:dark){:root{--bg:#14161b;--card:#1d2027;--ink:#e6e8ec;--mute:#9aa3b2;--line:#2e333d;--good:#16301f;--goodInk:#6fd08c;--bad:#3a1d1d;--badInk:#ff8a80;--mid:#3a3218;--stu:#1c2840;--ai:#262a33;--ans:#3a3218}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 system-ui,"Noto Sans TC",sans-serif}
main{max-width:980px;margin:0 auto;padding:24px 16px 60px}
h1{font-size:22px;margin:0 0 4px}p.sub{color:var(--mute);margin:0 0 20px}
.big{font-size:32px;font-weight:700}
table{width:100%;border-collapse:collapse;background:var(--card);margin:8px 0}
th,td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
th{font-size:13px;color:var(--mute);font-weight:600}
tr.good td{background:var(--good)}tr.bad td{background:var(--bad)}tr.mid td{background:var(--mid)}
td.why{font-size:13px;color:var(--mute)}
.ind{max-width:420px}
details{background:var(--card);border:1px solid var(--line);border-radius:8px;margin:10px 0;padding:0 12px}
details.bad{border-left:4px solid var(--badInk)}.warn{color:var(--badInk)}details.good{border-left:4px solid var(--goodInk)}
summary{cursor:pointer;padding:10px 0;font-weight:600}
.cid{display:inline-block;min-width:36px;color:var(--mute)}.stage{float:right;font-weight:400;color:var(--mute);font-size:13px}
.convo{display:flex;flex-direction:column;gap:6px;margin:4px 0 8px}
.msg{white-space:pre-line;padding:8px 10px;border-radius:6px;font-size:14px}
.msg b{display:block;font-size:12px;color:var(--mute)}
.msg.student{background:var(--stu)}.msg.ai{background:var(--ai)}.msg.answer{background:var(--ans)}
.msg:last-of-type{outline:2px solid var(--line)}
</style></head><body><main>
<h1>${ran ? "4D 評分 AI 成績表" : "4D 評分 AI 考卷（請檢查標準答案）"}・第 ${exam} 份考卷</h1>
<p class="sub">${ran ? `${new Date().toLocaleString("zh-TW")}・模型 ${esc(process.env.NOVA_MODEL ?? process.env.AI_MODE)}・${process.env.FOURD_SPLIT === "1" ? "依維度分開評（FOURD_SPLIT=1）" : "一次評全部指標"}` : "每一題：最後一則學生訊息（或送出的答案）是被評的；表格是這一題「應該」拿的分數。"}</p>
${ran ? `<p><span class="big">${summary.judgedRate}%</span>　有評出來的 ${summary.judged} 項裡答對 ${summary.pass} 項</p>
${summary.errored ? `<p class="warn">⚠️ ${summary.errored} 題 AI 回覆格式壞掉（共 ${summary.erroredRows} 項沒評出來），沒算進上面的答對率；含這些的答對率是 ${summary.rate}%</p>` : ""}` : `<p>共 ${cases.length} 題、${rows.length} 項檢查</p>`}
<h2>各指標</h2>
<table class="ind"><thead><tr><th>指標</th><th>考了幾項</th>${ran ? "<th>答對</th>" : ""}</tr></thead><tbody>${indTable}</tbody></table>
<h2>每一題${ran ? "（有錯的會自動展開）" : ""}</h2>
${caseBlocks}
</main></body></html>`;
  return { html, summary };
}
