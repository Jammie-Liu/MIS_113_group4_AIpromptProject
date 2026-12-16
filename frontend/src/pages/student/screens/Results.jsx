import { useState } from 'react';
import { stageName, DEMO_RANKING, DEMO_CLASS_ANSWERS, DEMO_MY_4D } from '../data.js';
import My4DCard from '../components/My4DCard.jsx';
// 全班答案跟賽場裡「全班的答案」長得一樣（同一個元件）：中間基本答案圓圈、四周各隊搶答的答案，
// 上面切換原因／解方兩個階段。資料用賽場最後一次同步到的內容（arenaState），沒有的話用示範資料
import ClassAnswersMap from '../components/ClassAnswersMap.jsx';

const RES_TABS = [
  { id: 'kmap-s', label: '全班答案' },
  { id: 'score-s', label: '我的成績單' },
];

// 接後端（2026-12-09）：「我的成績單」用 results（useResults.js）的排名；沒有的話（示範）用 DEMO_RANKING。
// 「各組互評」2026-12-16 整個拿掉（規格一直沒定，學生端先不做）
export default function Results({ arenaState, results }) {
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
