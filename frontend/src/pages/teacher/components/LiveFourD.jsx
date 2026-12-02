import { useEffect, useState } from 'react'
import Modal from './Modal.jsx'
import { getFourD } from '../../../api/teacher.js'
import { DEMO_FOURD } from '../data.js'

/*
  監控台「各組 4D 能力（即時）」（2026-12-02，取代原本的「隊伍戰況」）：
  - 主畫面每一組一張卡片，大方向是秀出「各組的平均 4D 能力」：組平均＝組員個人 4D 的平均（只算已經有分數的組員，
    後端算好給 groups[].overall），顯示總分（滿分 100）＋委託、描述、辨識、盡責四條長條（各滿分 25），
    並標出這組目前最需要加強的維度（平均分數最低的那個）。
  - 點一組 → 彈出視窗列出這組每位同學的 4D，可以切換「整體／階段一／階段二」。
  資料：接後端的競賽（有 competitionId）每 5 秒問一次 GET /teacher/competitions/:id/fourd
  （docs/api-teacher-competition.md 3.6，學生每問 AI 一次就評一次，後端整理成個人、小組的平均）；
  沒有 competitionId 的示範競賽用 data.js 的 DEMO_FOURD。還沒被評過的組、同學分數是 null，顯示「還沒有評分」。
*/
export const DIMS = [
  { key: 'D1', label: '委託' },
  { key: 'D2', label: '描述' },
  { key: 'D3', label: '辨識' },
  { key: 'D4', label: '盡責' },
]
const POLL_MS = 5000
const STAGE_TABS = [
  { key: 'overall', label: '整體' },
  { key: '1', label: '階段一（原因）' },
  { key: '2', label: '階段二（解方）' },
]

function groupName(groupId) {
  return `第 ${groupId} 組`
}

// 分數最低的維度＝最需要加強的；全部都沒分數就回 null
function weakestDim(scores) {
  if (!scores) return null
  return DIMS.reduce((low, d) => (low === null || scores[d.key] < scores[low.key] ? d : low), null)
}

// 四條長條（委託、描述、辨識、盡責），每條滿分 25；weak 那條用警示色
function DimBars({ scores, weakKey }) {
  return (
    <div className="lf-bars">
      {DIMS.map((d) => {
        const v = scores?.[d.key]
        return (
          <div className={`lf-bar-row${d.key === weakKey ? ' weak' : ''}`} key={d.key}>
            <span className="lf-bar-label">{d.label}</span>
            <span className="lf-bar-track"><span style={{ width: v == null ? 0 : `${(v / 25) * 100}%` }} /></span>
            <span className="lf-bar-value">{v == null ? '—' : v.toFixed(1)}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function LiveFourD({ competitionId }) {
  const [data, setData] = useState(competitionId ? null : DEMO_FOURD)
  const [error, setError] = useState('')
  const [openGroup, setOpenGroup] = useState(null) // 點開的是哪一組（groupId）
  const [stageKey, setStageKey] = useState('overall')

  // 接後端：一進來先抓一次，之後每 5 秒更新；離開監控台就停
  useEffect(() => {
    if (!competitionId) return undefined
    let stopped = false
    async function load() {
      try {
        const res = await getFourD(competitionId)
        if (!stopped) { setData(res); setError('') }
      } catch (err) {
        if (!stopped) setError(err.message || '讀取 4D 分數失敗')
      }
    }
    load()
    const timer = setInterval(load, POLL_MS)
    return () => { stopped = true; clearInterval(timer) }
  }, [competitionId])

  const groups = data?.groups ?? []
  const students = data?.students ?? []
  const scoredGroups = groups.filter((g) => g.overall).length
  const members = openGroup == null ? [] : students.filter((s) => s.groupId === openGroup)
  // 每組有幾位組員已經有分數（組平均只算這些人）
  const scoredCount = (groupId) => students.filter((s) => s.groupId === groupId && s.overall).length

  return (
    <section className="arena-panel arena-teams-panel" aria-labelledby="teams-heading">
      <div className="arena-section-heading">
        <div>
          <h3 id="teams-heading">各組平均 4D 能力（即時）</h3>
          <p>{data ? `${scoredGroups} / ${groups.length} 組已有評分・點任一組看組員` : '讀取中…'}{error && <span className="lf-error">（{error}）</span>}</p>
        </div>
        {data?.class?.overall && (
          <div className="lf-class-avg" title="全班有分數的學生平均">全班平均 <b>{data.class.overall.total.toFixed(1)}</b></div>
        )}
      </div>

      <div className="arena-team-grid lf-grid">
        {groups.map((g, idx) => {
          const weak = weakestDim(g.overall)
          return (
            <button
              key={g.groupId}
              type="button"
              className="lf-card pop-in"
              style={{ animationDelay: `${idx * 0.05}s` }}
              onClick={() => { setOpenGroup(g.groupId); setStageKey('overall') }}
              aria-label={`查看${groupName(g.groupId)}組員的 4D 能力`}
            >
              <div className="lf-card-top">
                <span className="lf-card-name">{groupName(g.groupId)}</span>
                <span className="lf-card-members">{g.memberCount} 人・{scoredCount(g.groupId)} 人有分數</span>
                <span className="lf-card-total">{g.overall ? <><small className="lf-avg-label">組平均 </small>{g.overall.total.toFixed(1)}<small> / 100</small></> : <small>還沒有評分</small>}</span>
              </div>
              <DimBars scores={g.overall} weakKey={weak?.key} />
              {weak && <div className="lf-weak-tag">待加強：{weak.label}</div>}
            </button>
          )
        })}
        {data && groups.length === 0 && <div className="lf-empty">還沒有組別資料。</div>}
      </div>

      <Modal show={openGroup != null} onClose={() => setOpenGroup(null)} boxClassName="lf-modal" labelledBy="lf-modal-title">
        {openGroup != null && (
          <>
            <h3 id="lf-modal-title">{groupName(openGroup)}・組員 4D 能力（即時）</h3>
            <div className="lf-stage-tabs" role="tablist" aria-label="切換階段">
              {STAGE_TABS.map((t) => (
                <button key={t.key} type="button" role="tab" aria-selected={stageKey === t.key} className={stageKey === t.key ? 'on' : ''} onClick={() => setStageKey(t.key)}>{t.label}</button>
              ))}
            </div>
            {members.length === 0 ? (
              <p className="lf-empty">這組還沒有組員。</p>
            ) : (
              <div className="lf-members">
                {members.map((s) => {
                  const scores = stageKey === 'overall' ? s.overall : s.stages?.[stageKey] ?? null
                  const weak = weakestDim(scores)
                  return (
                    <div className="lf-member" key={s.studentId}>
                      <div className="lf-member-top">
                        <span className="lf-member-name">{s.name}</span>
                        <span className="lf-member-count">已評 {s.scoredMessages} 則訊息</span>
                        <span className="lf-card-total">{scores ? <>{scores.total.toFixed(1)}<small> / 100</small></> : <small>還沒有評分</small>}</span>
                      </div>
                      <DimBars scores={scores} weakKey={weak?.key} />
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </Modal>
    </section>
  )
}
