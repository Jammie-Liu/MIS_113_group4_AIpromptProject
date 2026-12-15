import { useState } from 'react';
import { containsBannedWord, stageName, DEMO_RANKING, DEMO_CLASS_ANSWERS, DEMO_MY_4D } from '../data.js';
import My4DCard from '../components/My4DCard.jsx';
// 全班答案跟賽場裡「全班的答案」長得一樣（同一個元件）：中間基本答案圓圈、四周各隊搶答的答案，
// 上面切換原因／解方兩個階段。資料用賽場最後一次同步到的內容（arenaState），沒有的話用示範資料
import ClassAnswersMap from '../components/ClassAnswersMap.jsx';
import { isSubmitEnter } from '../keys.js';

const RES_TABS = [
  { id: 'kmap-s', label: '全班答案' },
  { id: 'peer-s', label: '各組互評' },
  { id: 'score-s', label: '我的成績單' },
];

const PEER_CARDS_INIT = [
  {
    team: '第 1 組', title: '第 1 組的完整解方', coverage: '覆蓋率 83%',
    solution: '建議一：立即終止與現供應商的合約，改與通過我們稽核標準的新供應商簽約。\n預估影響：前三個月因交接與磨合，物流成本上升約 15%，但可避免持續的勞動爭議聲量擴大。\n建議二：要求新供應商簽署附帶罰則的勞動條件承諾書，並由第三方每季稽核一次。\n風險：更換供應商本身需要 4-6 週的過渡期，這段期間可能出現交貨延遲。\n（本組尚未評估員工與現有供應商窗口的關係維護，這部分後續需要 HR 與採購共同討論。）',
    comments: [{ author: '第 2 組', text: '稽核機制的想法很扎實，但沒看到員工端的溝通配套。' }],
  },
  {
    team: '第 4 組', title: '第 4 組的完整解方', coverage: '覆蓋率 71%（含 1 項幻覺紀錄）',
    solution: '建議：維持現供應商，但要求對方在 30 天內提出改善計畫，並加派稽核人力。\n根據我們查到的資料，該產業平均違規率達 42%，顯示這類問題相當普遍，貿然更換供應商不見得能徹底解決問題。\n若供應商未能在期限內改善，才考慮啟動備援供應商評估。\n（註：此段引用的「產業平均違規率 42%」經後台查核為無法找到原始來源，屬幻覺內容，已列入本組本輪扣分紀錄。）',
    comments: [],
  },
];

// 接後端（2026-12-09）：「我的成績單」用 results（useResults.js）的排名；沒有的話（示範）用 DEMO_RANKING。
// 「各組互評」的規格還沒定（留言對象待定），目前還是示範資料
export default function Results({ showToast, arenaState, results }) {
  const RANKING = results?.published ? results.ranking : DEMO_RANKING;
  // 成績單下方的個人 4D 和評語（2026-12-10）：有後端結果用後端的，沒有（示範）用 DEMO_MY_4D
  const MY_4D = results?.published ? results.my4D : DEMO_MY_4D;
  const teacherComment = results?.published ? results.teacherComment : null;
  const fourDMine = RANKING.fourD.mine;
  const classAnswers = arenaState
    ? [1, 2].map((n) => ({ basicList: arenaState.basicLists[n] ?? [], revealed: arenaState.stages[n]?.revealed ?? [], buzzList: arenaState.publicBuzz[n] ?? [] }))
    : DEMO_CLASS_ANSWERS;
  const [answerStage, setAnswerStage] = useState(1);
  const shownAnswers = classAnswers[answerStage - 1];
  const [activeTab, setActiveTab] = useState('kmap-s');
  // 成績單：解方排名、4D 排名切換（跟排名揭曉畫面一樣）
  const [rankKind, setRankKind] = useState('solution');
  const ranking = RANKING[rankKind];
  const [peerCards, setPeerCards] = useState(PEER_CARDS_INIT);
  const [peerInputs, setPeerInputs] = useState({});
  // 各組互評沿用教師端評分作業的折疊區塊（rs-acc）和留言樣式；預設展開第一隊
  const [openPeer, setOpenPeer] = useState(() => [PEER_CARDS_INIT[0].team]);

  function togglePeer(team) {
    setOpenPeer((prev) => (prev.includes(team) ? prev.filter((t) => t !== team) : [...prev, team]));
  }

  function handleAddComment(team) {
    const val = (peerInputs[team] || '').trim();
    if (!val) return;
    if (containsBannedWord(val)) { showToast('內容包含不適當字詞，請修改後再送出。'); return; }
    setPeerCards((prev) => prev.map((c) => (c.team === team ? { ...c, comments: [...c.comments, { author: '第 3 組（你們）', text: val }] } : c)));
    setPeerInputs((prev) => ({ ...prev, [team]: '' }));
  }

  return (
    <>
      <div className="stu-res-tabs">
        {RES_TABS.map((t) => (
          <button
            type="button"
            key={t.id}
            className={`stu-res-tab${activeTab === t.id ? ' stu-res-tab-active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'kmap-s' && (
        <>
          <div className="stu-res-tabs stu-rank-tabs" role="tablist" aria-label="切換階段" style={{ margin: '0 auto 16px' }}>
            {[1, 2].map((n) => (
              <button
                type="button"
                role="tab"
                aria-selected={answerStage === n}
                className={`stu-res-tab${answerStage === n ? ' stu-res-tab-active' : ''}`}
                key={n}
                onClick={() => setAnswerStage(n)}
              >
                {stageName(n)}
              </button>
            ))}
          </div>
          <div className="panel stu-res-classmap">
            <ClassAnswersMap key={answerStage} basicList={shownAnswers.basicList} revealed={shownAnswers.revealed} buzzList={shownAnswers.buzzList} emptyText="這個階段沒有人搶答。" />
          </div>
        </>
      )}

      {activeTab === 'peer-s' && (
        <div className="stu-peer-list">
          {peerCards.map((c) => {
            const open = openPeer.includes(c.team);
            return (
              <section className={`rs-acc${open ? ' open' : ''}`} key={c.team}>
                <button type="button" className="rs-acc-head" aria-expanded={open} aria-controls={`stu-peer-${c.team.replace(/\s/g, "")}`} onClick={() => togglePeer(c.team)}>
                  <span className="rs-acc-title">{c.title}</span>
                  <span className="rs-acc-summary">{c.coverage}・{c.comments.length} 則留言</span>
                  <svg className="rs-acc-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                {open && (
                  <div className="rs-acc-body" id={`stu-peer-${c.team.replace(/\s/g, "")}`}>
                    <div className="stu-peer-solution">{c.solution}</div>
                    {c.comments.length > 0 && (
                      <ul className="rs-comments">
                        {c.comments.map((cm, i) => (
                          <li key={i}>
                            <span className="rs-peer-from">{cm.author}</span>
                            <p>{cm.text}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="stu-peer-input">
                      <input
                        type="text"
                        placeholder={`留言給${c.team}……`}
                        value={peerInputs[c.team] || ''}
                        onChange={(e) => setPeerInputs((prev) => ({ ...prev, [c.team]: e.target.value }))}
                        onKeyDown={(e) => { if (isSubmitEnter(e)) handleAddComment(c.team); }}
                      />
                      <button type="button" className="stu-btn stu-btn-sm" onClick={() => handleAddComment(c.team)}>送出</button>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {activeTab === 'score-s' && (
        <>
          <div className="stu-res-tabs stu-rank-tabs" role="tablist" aria-label="切換排名" style={{ margin: '0 auto 16px' }}>
            {['solution', 'fourD'].map((k) => (
              <button
                type="button"
                role="tab"
                aria-selected={rankKind === k}
                className={`stu-res-tab${rankKind === k ? ' stu-res-tab-active' : ''}`}
                key={k}
                onClick={() => setRankKind(k)}
              >
                {RANKING[k].label}
              </button>
            ))}
          </div>
          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="stu-podium-wrap">
              {/* 跟排名揭曉畫面共用 DEMO_RANKING；左中右排成二、一、三 */}
              {[2, 1, 3].map((place) => {
                const t = ranking.top3.find((x) => x.place === place);
                const look = { 1: ['🥇', 'gold'], 2: ['🥈', 'silver'], 3: ['🥉', 'bronze'] }[place];
                return (
                  <div className="stu-podium-slot" key={place}>
                    <div className="stu-medal">{look[0]}</div><div className="stu-pteam">{t.team}</div><div className="stu-pscore">{t.score == null ? '—' : t.score.toFixed(1)}</div>
                    <div className={`stu-podium-block stu-podium-${look[1]}`}>{place}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="stu-score-summary">
            <div className="panel">
              <div className="eyebrow">{ranking.mine.team}（你們這組）{ranking.label}分數組成</div>
              {ranking.breakdown.map(([name, value]) => (
                <div className="stu-score-line" key={name}><span className="stu-n">{name}</span><span className="stu-v">{value}</span></div>
              ))}
            </div>
            <div className="stu-total-card">
              <div className="stu-num">{ranking.mine.score == null ? '—' : ranking.mine.score.toFixed(1)}</div>
              <div className="stu-rank">{ranking.mine.score == null ? '你這場沒有分組' : `${ranking.label}全班第 ${ranking.mine.place} 名 / 共 ${ranking.mine.teamCount} 組`}</div>
            </div>
          </div>
          {/* 4D 排名＋個人 4D 評語＋老師評語（2026-12-10）：不管上面切到哪個排名都顯示 */}
          <div className="stu-res-4d">
            <div className="panel">
              <div className="eyebrow">4D 排名</div>
              <div className="stu-res-4d-rank">
                {fourDMine.score == null
                  ? '你這場沒有分組'
                  : <>{fourDMine.team}（你們這組）全班第 <b>{fourDMine.place}</b> 名 / 共 {fourDMine.teamCount} 組・{fourDMine.score.toFixed(1)} 分</>}
              </div>
              <div className="eyebrow" style={{ marginTop: 16 }}>老師給你們這組的評語</div>
              <p className="stu-res-teacher-comment">{teacherComment || '老師還沒有寫評語。'}</p>
            </div>
            <My4DCard my4D={MY_4D} title="你的 4D 能力與評語" emptyText="這場沒有你的 4D 評分（沒有跟 AI 對話過）。" />
          </div>
        </>
      )}
    </>
  );
}
