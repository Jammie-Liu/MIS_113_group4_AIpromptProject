import { useEffect, useState } from 'react'
import { confirmGrading, getResults } from '../../../api/teacher.js'
import LiveFourD, { useFourD } from './LiveFourD.jsx'
import { playSuccess } from '../sound.js'

/*
  教師結果頁接後端（docs/api-teacher-competition.md 3.8）：只在真的競賽（有 competitionId）時用，
  示範用的結果頁（screens/Results.jsx 的 ResultsBody：加減分、幻覺標記、知識地圖…）照舊。
  - 各組的解方分數／名次、4D 分數／名次、每個階段答出幾格、搶答成功幾則、組員
  - 班級 4D（共用監控台的 LiveFourD）
  - 「確認評分」：記下 graded_at，之後顯示兩個排名的前三名
  ⚠️ 老師加減分、評語要等 migration 007（目前 adjust 都是 0）；
  ⚠️ 學生端目前是比賽一結束就看得到結果（暫時的做法，backend 的 PUBLISH_BEFORE_GRADING）
*/

const RANKS = [['solution', '解方排名'], ['fourd', '4D 排名']]
const fmt = (v) => (v === null || v === undefined ? '—' : Number(v).toFixed(1))

export default function LiveResults({ competitionId, caseName, onBackHome, onToast }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const fourd = useFourD(competitionId)

  useEffect(() => {
    getResults(competitionId).then(setData).catch((err) => setError(err.message || '讀取結果失敗'))
  }, [competitionId])

  async function confirm() {
    if (!window.confirm('確認評分？確認之後就是最終結果，不能再修改。')) return
    setConfirming(true)
    try {
      setData(await confirmGrading(competitionId))
      playSuccess()
      onToast?.('已確認評分，結果已公布')
    } catch (err) {
      onToast?.(err.message || '確認評分失敗')
    } finally {
      setConfirming(false)
    }
  }

  if (!data) return <div className="arena-screen"><section className="arena-panel"><p className="live-note">{error || '讀取結果中…'}</p></section></div>

  const groups = data.groups.filter((g) => g.members.length > 0)
  const top3 = (key) => groups.filter((g) => g[key]?.rank && g[key].rank <= 3).sort((a, b) => a[key].rank - b[key].rank)

  return (
    <div className="arena-screen">
      <button type="button" className="hint-btn ghost sm arena-back" onClick={onBackHome}>← 回首頁</button>
      <section className="arena-panel live-results">
        <div className="arena-section-heading">
          <div>
            <h3>{caseName}｜競賽結果</h3>
            <p>{data.published ? '已確認評分，結果已公布' : '比賽已結束，還沒確認評分'}・參賽 {data.competition.joinedCount}／應到 {data.competition.stuNum} 人</p>
          </div>
          {!data.published && (
            <button type="button" className="hint-btn sm" disabled={confirming} onClick={confirm}>{confirming ? '確認中…' : '確認評分'}</button>
          )}
        </div>
        <p className="live-note">
          ⚠️ 老師加減分（±10）與評語還沒開放（等資料庫 007），目前分數就是 AI 分數；學生端目前比賽一結束就看得到結果（測試用的暫時做法）。
        </p>

        {data.published && (
          <div className="live-results-top">
            {RANKS.map(([key, label]) => (
              <div key={key}>
                <h4>{label}前三名</h4>
                <ol>{top3(key).map((g) => <li key={g.groupId}>第 {g[key].rank} 名・第 {g.groupId} 組・{fmt(g[key].final)} 分</li>)}</ol>
              </div>
            ))}
          </div>
        )}

        <div className="live-results-table" role="table" aria-label="各組成績">
          <div className="live-results-row head" role="row">
            <span>組別</span><span>組員</span><span>原因／解方答出</span><span>搶答成功</span><span>解方分數（名次）</span><span>4D 分數（名次）</span>
          </div>
          {groups.map((g) => (
            <div className="live-results-row" role="row" key={g.groupId}>
              <span><b>第 {g.groupId} 組</b></span>
              <span>{g.members.map((m) => m.name).join('、')}</span>
              <span>{g.revealed[1]}／{g.revealed[2]} 格</span>
              <span>{g.publicCount[1] + g.publicCount[2]} 則</span>
              <span>{fmt(g.solution?.final)}{g.solution?.rank ? `（第 ${g.solution.rank} 名）` : ''}</span>
              <span>{fmt(g.fourd?.final)}{g.fourd?.rank ? `（第 ${g.fourd.rank} 名）` : ''}</span>
            </div>
          ))}
          {groups.length === 0 && <p className="live-note">這場沒有學生分組作答。</p>}
        </div>

        <h4 style={{ marginTop: 18 }}>班級 4D</h4>
        <LiveFourD data={fourd.data} error={fourd.error} />
      </section>
    </div>
  )
}
