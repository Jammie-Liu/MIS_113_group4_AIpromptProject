import { INDICATORS, DIMENSIONS } from "./indicators4D.js";

const round = (x) => Math.round(x * 100) / 100;

// 一位學生一個階段（回合）的 4D 分數（AI 只給 0/1/2/不適用，分數全部由這裡算）
// 見 docs/scoring-design.md 第四節「計分方式」
//
// items：這位學生這個階段每一次評分的結果，依時間排序
//   - judge4DMessage 的結果（每則學生訊息一筆）
//   - judge4DAnswer 的結果（每次送出答案一筆，只有盡-4）
//   回合進行中傳「到目前為止」的 items，就是即時分數；回合結束時傳全部，就是回合分數
// options.only：練習題只算該題的適用指標（指標編號陣列）；競賽不傳＝全部
// options.missingAs：某指標整回合都「不適用」時怎麼算
//   0（預設，競賽）＝學生從來沒有創造出機會，算 0
//   null（練習用「要提示」提早結束時）＝未觀察到，不列入計算
//
// 回傳 { rows, total, indicators, uncertain }
//   rows：要寫進 score_4d 的四列 { type: "D1"～"D4", score, suggestion }
//   indicators：每個指標的 { id, avg, count }（count＝有機會的次數）
export function scoreRound(items, { only, missingAs = 0 } = {}) {
  const inScope = INDICATORS.filter((i) => !only || only.includes(i.id));

  // 1. 每個指標：只平均「有機會」的那幾次（不適用的不列入）
  //    盡-4（answerOnly）取最後一次：每次送出答案都看「到目前為止的全部答案」，最後一次最完整
  const indicators = inScope.map((ind) => {
    const scores = items
      .flatMap((it) => it.indicators.filter((x) => x.id === ind.id && !x.na && x.score !== null))
      .map((x) => x.score);
    const avg = !scores.length ? missingAs
      : ind.answerOnly ? scores.at(-1)
      : scores.reduce((s, x) => s + x, 0) / scores.length;
    return { id: ind.id, avg: avg === null ? null : round(avg), count: scores.length };
  });
  const avgOf = new Map(indicators.map((x) => [x.id, x.avg]));

  // 2. 盡-1：回合中任何一則觸發，就從盡責扣一次 5 分（不被平均稀釋）
  const privacyHit = items.some((it) => it.privacy?.triggered);

  // 3. 每個維度：核心得分 ÷ 核心滿分 × 25 ＋ 進階得分（最高 25）
  const rows = DIMENSIONS.map(({ type, label }) => {
    const inDim = inScope.filter((i) => i.dim === label && avgOf.get(i.id) !== null);
    const core = inDim.filter((i) => i.type === "核心");
    const adv = inDim.filter((i) => i.type === "進階");
    if (core.length === 0 && adv.length === 0) return { type, score: null, suggestion: lastSuggestion(items, type) };

    const coreGot = core.reduce((s, i) => s + avgOf.get(i.id), 0);
    const advGot = adv.reduce((s, i) => s + avgOf.get(i.id), 0);
    let score = Math.min(25, (core.length ? (coreGot / (core.length * 2)) * 25 : 0) + advGot);
    if (label === "盡責" && privacyHit) score = Math.max(0, score - 5);
    return { type, score: round(score), suggestion: lastSuggestion(items, type) };
  });

  const total = round(rows.reduce((s, r) => s + (r.score ?? 0), 0));
  const uncertain = [...new Set(items.flatMap((it) => it.indicators.filter((x) => x.uncertain).map((x) => x.id)))];
  return { rows, total, indicators, uncertain, privacyHit };
}

// 評語：取這個維度最近一次有寫的評語
function lastSuggestion(items, type) {
  for (let i = items.length - 1; i >= 0; i--) {
    const s = items[i].suggestions?.[type];
    if (s) return s;
  }
  return "";
}

// 小組分數：組員個人回合分數的平均（四個維度各自平均，總分也是平均）
// memberScores：每位組員 scoreRound 的結果，或從資料庫讀出來的 { rows: [{ type, score }] }
export function teamScore4D(memberScores) {
  const avg = (list) => round(list.reduce((s, x) => s + x, 0) / list.length);
  const scoreOf = (m, type) => Number(m.rows.find((r) => r.type === type)?.score ?? 0);
  const rows = DIMENSIONS.map(({ type }) => ({ type, score: avg(memberScores.map((m) => scoreOf(m, type))) }));
  const total = avg(memberScores.map((m) => DIMENSIONS.reduce((s, { type }) => s + scoreOf(m, type), 0)));
  return { rows, total };
}
