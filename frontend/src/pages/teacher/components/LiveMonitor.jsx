import { useCallback, useEffect, useRef, useState } from 'react'
import { getMonitor } from '../../../api/teacher.js'

/*
  監控台接後端（docs/api-teacher-competition.md 3.5）：只在真的競賽（有 competitionId）時用。
  - useMonitorSync：每 2 秒拿一次 GET /teacher/competitions/:id/monitor（競賽狀態、各組成員、答案板、搶答區）
  - LiveGroupsPanel：各組即時狀況＋還沒選組的學生＋公開搶答區，取代示範版的知識地圖（那是假資料）
  screens/Arena.jsx 的倒數、暫停、階段也是用這份資料同步。
*/

const POLL_MS = 2000
const STAGE_NAMES = { 1: '原因', 2: '解方' }

export function useMonitorSync(competitionId) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [receivedAt, setReceivedAt] = useState(0)
  const timerRef = useRef(null)
  const stoppedRef = useRef(false)

  const load = useCallback(async () => {
    if (!competitionId) return
    clearTimeout(timerRef.current)
    try {
      const d = await getMonitor(competitionId)
      if (stoppedRef.current) return
      setData(d)
      setReceivedAt(Date.now())
      setError('')
    } catch (err) {
      if (!stoppedRef.current) setError(err.message || '讀取監控資料失敗')
    }
    if (!stoppedRef.current) timerRef.current = setTimeout(load, POLL_MS)
  }, [competitionId])

  useEffect(() => {
    if (!competitionId) return undefined
    stoppedRef.current = false
    load()
    return () => { stoppedRef.current = true; clearTimeout(timerRef.current) }
  }, [competitionId, load])

  // 老師按了開始／暫停等按鈕後馬上再拿一次，不用等下一輪
  return { data, error, receivedAt, refresh: load }
}

export function LiveGroupsPanel({ data, error }) {
  if (!data) return <section className="arena-panel live-groups"><p className="live-note">{error || '載入中…'}</p></section>
  const { competition, groups, ungrouped, publicAnswers, basicAnswers } = data
  const stage = Math.max(1, competition.currentStage)
  const boardSize = (n) => basicAnswers[n]?.length ?? 0

  return (
    <section className="arena-panel live-groups" aria-labelledby="live-groups-heading">
      <div className="arena-section-heading">
        <div>
          <h3 id="live-groups-heading">各組即時狀況</h3>
          <p>每 2 秒更新；已加入 {competition.joinedCount}／應到 {competition.stuNum} 人</p>
        </div>
      </div>

      <div className="live-group-grid">
        {groups.map((g) => (
          <article className="live-group-card" key={g.groupId}>
            <header>
              <b>第 {g.groupId} 組</b>
              <span className="live-group-score">{g.score} 分</span>
            </header>
            <div className="live-group-boards">
              {[1, 2].filter((n) => n <= stage).map((n) => (
                <span key={n}>{STAGE_NAMES[n]}：亮 {g.revealed[n].length}／{boardSize(n)} 格</span>
              ))}
            </div>
            {g.members.length === 0 ? <p className="live-note">還沒有人</p> : (
              <ul>
                {g.members.map((m) => (
                  <li key={m.studentId} className={m.messageCount === 0 && competition.status === 'running' ? 'idle' : ''}>
                    <span>{m.name}</span>
                    <small>問 AI {m.messageCount} 次・送答案 {m.answerCount} 個</small>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      {ungrouped.length > 0 && (
        <p className="live-note">還沒選組：{ungrouped.map((s) => s.name).join('、')}</p>
      )}

      <div className="live-public">
        <h4>公開搶答區</h4>
        {[1, 2].filter((n) => n <= stage).map((n) => (
          <div key={n}>
            <b>{STAGE_NAMES[n]}</b>
            {publicAnswers[n].length === 0 ? <p className="live-note">還沒有人搶答</p> : (
              <ol>
                {publicAnswers[n].map((a) => (
                  <li key={a.answerId}><span className="live-public-who">第 {a.groupId} 組 {a.studentName}</span>{a.content}</li>
                ))}
              </ol>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
