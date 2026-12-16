import { useEffect, useState } from 'react';
import { getResults } from '../../api/student.js';

/*
  結果頁接後端（docs/api-student.md 8.6）：排名揭曉（RankingReveal）和結果頁（Results）共用。
  後端的資料轉成畫面原本用的格式（data.js 的 DEMO_RANKING、DEMO_MY_4D），畫面幾乎不用改。
  - 還沒公布（published: false）每 5 秒再問一次
  - 照規格，老師按「確認評分」之後後端才公布（backend 的 PUBLISH_BEFORE_GRADING = false）；在那之前排名揭曉顯示「等待老師公布結果」
  - ⚠️ 老師調整、評語要等 migration 007，目前成績單上的老師調整都是 0
*/

const LABELS = { solution: '解方排名', fourD: '4D 排名' };
const DIM_LABELS = { D1: '委託', D2: '描述', D3: '辨識', D4: '盡責' };
const teamName = (groupId) => `第 ${groupId} 組`;

// 一個排名 → { label, top3: [{ place, rank, team, score }], mine, breakdown }
// 頒獎台固定三個位置：同分時依序放進第 1～3 個位置（rank 是真正的名次），不足三組的位置放「—」
function toRanking(kind, r) {
  const ranked = [...r.top3].sort((a, b) => a.rank - b.rank).slice(0, 3);
  const top3 = [1, 2, 3].map((place) => {
    const t = ranked[place - 1];
    return t ? { place, rank: t.rank, team: teamName(t.groupId), score: t.score } : { place, rank: null, team: '—', score: null };
  });
  const teamCount = Math.max(r.top3.length, r.mine?.rank ?? 0);
  const mine = r.mine
    ? { team: teamName(r.mine.groupId), place: r.mine.rank, score: r.mine.score, teamCount, groupId: r.mine.groupId }
    : { team: '（你沒有分組）', place: '—', score: null, teamCount, groupId: null };
  const breakdown = kind === 'solution'
    ? [['作答得分（AI 判斷）', mine.score == null ? '—' : String(mine.score)], ['老師調整', '0（尚未開放）']]
    : [['組 4D（兩個階段平均）', mine.score == null ? '—' : String(mine.score)], ['老師調整', '0（尚未開放）']];
  return { label: LABELS[kind], top3, mine, breakdown };
}

// 後端的 4D（8.6 的 my4D、8.7 的每個階段）→ 4D 卡、賽場長條用的格式
export function toMy4D(m) {
  if (!m) return null;
  return {
    max: 25,
    dims: ['D1', 'D2', 'D3', 'D4'].map((key) => ({
      key, label: DIM_LABELS[key], score: m[key] ?? 0, comment: m.suggestions?.[key] || '（還沒有評語）',
    })),
  };
}

// active：在排名揭曉或結果頁時才去拿
export function useResults(active) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!active) return undefined;
    let stopped = false;
    let timer = null;
    const load = async () => {
      try {
        const r = await getResults();
        if (stopped) return;
        setData(r);
        setError('');
        if (!r.published) timer = setTimeout(load, 5000);
      } catch (err) {
        if (!stopped) { setError(err.message || '讀取結果失敗'); timer = setTimeout(load, 5000); }
      }
    };
    load();
    return () => { stopped = true; clearTimeout(timer); };
  }, [active]);

  if (!data) return { loading: true, error };
  if (!data.published) return { loading: false, published: false };
  return {
    loading: false,
    published: true,
    confirmed: data.confirmed,
    teacherComment: data.teacherComment,
    ranking: { solution: toRanking('solution', data.rankings.solution), fourD: toRanking('fourD', data.rankings.fourd) },
    my4D: toMy4D(data.my4D),
  };
}
