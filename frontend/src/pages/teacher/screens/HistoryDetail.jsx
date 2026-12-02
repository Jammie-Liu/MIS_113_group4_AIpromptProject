import { useEffect, useState } from 'react'
import { getMonitor } from '../../../api/teacher.js'
import { competitionDate, formatDuration } from '../apiAdapters.js'
import { fmtScore } from './History.jsx'
import CuteLoader from '../components/CuteLoader.jsx'

/*
  單場歷史競賽的詳細資訊（2026-12-02）：從「歷史競賽紀錄」點一列進來。
  內容先自己定（之後可以再調）：
  1. 標題列：題目、競賽日期、「看題庫」（2026-12-02 拿掉賽場代碼）
  2. 數字卡：作答平均分數、平均 4D 分數、比賽時長、參賽人數（已加入／應到）、組數、每階段時間
  3. 各組成績：依總分排名，列出成員、兩個階段各答出幾格基本答案、總分
  4. 基本答案：每個階段的答案板，每一格有幾組答出
  5. 公開搶答區：每個階段搶到的答案（哪一組、誰、內容、得分）
  資料來自後端監控台 API（GET /teacher/competitions/:id/monitor），競賽結束後一樣拿得到，所以不用另外開 API。
  作答平均分數、平均 4D 分數、比賽時長後端還沒提供，先顯示「—」（見 apiAdapters.js toCompetition）。
*/
const STAGES = [
  { id: 1, name: '原因' },
  { id: 2, name: '解方' },
]

export default function HistoryDetail({ competition, bank, onBack, onOpenBank }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setData(null)
    setError('')
    getMonitor(competition.competitionId ?? competition.id)
      .then((res) => { if (alive) setData(res) })
      .catch((e) => { if (alive) setError(e.message || '讀取失敗') })
    return () => { alive = false }
  }, [competition])

  const c = competition
  const groups = data ? [...data.groups].sort((a, b) => b.score - a.score || a.groupId - b.groupId) : []
  const boardSize = data ? { 1: data.basicAnswers[1].length, 2: data.basicAnswers[2].length } : { 1: 0, 2: 0 }
  const joined = data ? data.groups.reduce((n, g) => n + g.members.length, 0) + data.ungrouped.length : c.joinedCount

  return (
    <>
      <button type="button" className="hint-btn ghost sm back-home-btn" onClick={onBack}>← 回歷史競賽紀錄</button>

      <section className="home-section" aria-labelledby="hdTitle">
        <div className="home-section-heading">
          <div>
            <p className="home-section-kicker">COMPETITION</p>
            <h2 id="hdTitle">{c.title}</h2>
            <div className="hd-meta">
              <span>競賽日期 <b className="mono">{competitionDate(c)}</b></span>
              {bank && <button type="button" className="lib-link" onClick={() => onOpenBank(bank)}>看題庫</button>}
            </div>
          </div>
        </div>

        <div className="hd-stats">
          <Stat label="作答平均分數" value={fmtScore(c.avgAnswerScore)} />
          <Stat label="平均 4D 分數" value={fmtScore(c.avg4dScore ?? c.avgScore)} />
          <Stat label="比賽時長" value={formatDuration(c.durationMin)} />
          <Stat label="參賽人數" value={joined ?? '—'} unit={c.stuNum ? `/ 應到 ${c.stuNum}` : ''} />
          <Stat label="組數" value={c.groupCount ?? '—'} />
          <Stat label="每階段時間" value={c.stageMinutes ?? '—'} unit={c.stageMinutes ? '分鐘' : ''} />
        </div>
      </section>

      {error && <div className="nh-empty" role="alert">讀不到這場的詳細資料：{error}</div>}
      {!error && !data && <CuteLoader messages={['正在整理各組的成績', '把搶答區的答案一張張撿回來', '快好了，再等一下下']} />}

      {data && (
        <>
          <section className="home-section" aria-labelledby="hdGroupsTitle">
            <div className="home-section-heading"><div><h2 id="hdGroupsTitle">各組成績</h2></div></div>
            {groups.length === 0 ? <div className="nh-empty">這場沒有分組資料。</div> : (
              <div className="acc-history" role="table" aria-label="各組成績">
                <div className="acc-row hd-group-row head" role="row">
                  <span role="columnheader">名次</span>
                  <span role="columnheader">組別</span>
                  <span role="columnheader">成員</span>
                  {STAGES.map((s) => <span key={s.id} role="columnheader">{s.name}答出</span>)}
                  <span role="columnheader">總分</span>
                </div>
                {groups.map((g, i) => (
                  <div key={g.groupId} className="acc-row hd-group-row" role="row">
                    <span role="cell" className={`hd-rank${i < 3 && g.score > 0 ? ` top${i + 1}` : ''}`}>{i + 1}</span>
                    <span role="cell"><b>第 {g.groupId} 組</b></span>
                    <span role="cell" className="hd-members">
                      {g.members.length === 0 ? <small>沒有人</small> : g.members.map((m) => (
                        <span key={m.studentId} className="lib-tag" title={`送出 ${m.answerCount} 次答案、${m.messageCount} 則對話`}>{m.name}</span>
                      ))}
                    </span>
                    {STAGES.map((s) => <span key={s.id} role="cell" className="hist-num">{g.revealed[s.id].length} / {boardSize[s.id]}</span>)}
                    <span role="cell" className="hist-num hd-score">{fmtScore(g.score)}</span>
                  </div>
                ))}
              </div>
            )}
            {data.ungrouped.length > 0 && <p className="hd-note">沒有分到組：{data.ungrouped.map((s) => s.name).join('、')}</p>}
          </section>

          <section className="home-section" aria-labelledby="hdBoardTitle">
            <div className="home-section-heading"><div><h2 id="hdBoardTitle">基本答案</h2></div></div>
            <div className="hd-two">
              {STAGES.map((s) => (
                <div key={s.id} className="hd-panel">
                  <h3>{s.name}</h3>
                  {data.basicAnswers[s.id].length === 0 ? <small className="hd-empty">沒有基本答案</small> : (
                    <ol className="hd-board">
                      {data.basicAnswers[s.id].map((b) => {
                        const hit = data.groups.filter((g) => g.revealed[s.id].includes(b.index)).length
                        return (
                          <li key={b.basicAnswerId}>
                            <span>{b.content}</span>
                            <span className={`hd-hit${hit ? '' : ' none'}`}>{hit} 組答出</span>
                          </li>
                        )
                      })}
                    </ol>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="home-section" aria-labelledby="hdPublicTitle">
            <div className="home-section-heading"><div><h2 id="hdPublicTitle">公開搶答區</h2></div></div>
            <div className="hd-two">
              {STAGES.map((s) => (
                <div key={s.id} className="hd-panel">
                  <h3>{s.name}</h3>
                  {data.publicAnswers[s.id].length === 0 ? <small className="hd-empty">沒有人搶到</small> : (
                    <ul className="hd-public">
                      {data.publicAnswers[s.id].map((a) => (
                        <li key={a.answerId}>
                          <div className="hd-public-who"><b>第 {a.groupId} 組</b>・{a.studentName}<span className="hd-public-score">+{fmtScore(a.score)}</span></div>
                          <p>{a.content}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  )
}

function Stat({ label, value, unit }) {
  return (
    <div className="hd-stat">
      <div className="hd-stat-k">{label}</div>
      <div className="hd-stat-v">{value}{unit && <small>{unit}</small>}</div>
    </div>
  )
}
