import { useEffect, useState } from 'react'
import Modal from './Modal.jsx'
import { getHints, sendHint } from '../../../api/teacher.js'
import LiveHints from './LiveHints.jsx'
import LiveClassMap from './LiveClassMap.jsx'
import { DIMS, DimBars, groupName, weakestDim } from './LiveFourD.jsx'

/*
  監控台新版面的「各組」區塊（2026-12-09）：把原本的「各組平均 4D 能力」和「各組即時狀況」合成一塊。
  - 每組一張卡片：組名、答題總分、4D 組平均（圓環，滿分 100）、四個維度的小長條（最弱的標出來）、
    兩個階段答出幾格基本答案（星星）、組員（圓點頭像；整場都還沒問過 AI 的會變成虛線）
  - 點卡片 → 打開這組的詳細視窗（GroupDetailModal）：把合併前兩塊的資訊都放回來——
    組員（名字、問 AI 幾次、送答案幾個＋個人 4D，可以切整體／階段一／階段二）、
    這組在兩個階段答出／還沒答出的基本答案、這組搶到的公開搶答
  - 右邊一條「公開搶答區」，最新的在最上面
  - 組數 2～12 不一定：依組數算出幾欄幾列，讓所有卡片一次放得下、不用捲動（卡片內容會跟著縮）
  資料：monitor（GET /monitor，每 2 秒）＋ fourd（GET /fourd，每 5 秒），用 groupId 對起來。
*/
const STAGE_NAMES = { 1: '原因', 2: '解方' }
// 各組的代表色：依組號輪流用，12 組以內不重複
const GROUP_COLORS = ['#00F0FF', '#FF8FB1', '#FFC93C', '#5CFFB1', '#B79BFF', '#FF9F5B', '#5BB8FF', '#E6FF6B', '#FF6B9A', '#7DF9C8', '#C59BFF', '#FFD9A0']

export function groupColor(groupId) {
  return GROUP_COLORS[(groupId - 1) % GROUP_COLORS.length]
}

// 依組數決定欄、列：盡量接近「寬 > 高」的比例，所有卡片一次塞進一個畫面
function gridShape(count) {
  if (count <= 1) return { cols: 1, rows: 1 }
  if (count <= 3) return { cols: count, rows: 1 }
  if (count === 4) return { cols: 2, rows: 2 }
  if (count <= 6) return { cols: 3, rows: 2 }
  if (count <= 8) return { cols: 4, rows: 2 }
  if (count <= 9) return { cols: 3, rows: 3 }
  return { cols: 4, rows: Math.ceil(count / 4) }
}

function Donut({ value, color }) {
  const r = 22
  const c = 2 * Math.PI * r
  const pct = value == null ? 0 : Math.max(0, Math.min(1, value / 100))
  return (
    <svg className="mg-donut" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r={r} className="mg-donut-track" />
      <circle cx="28" cy="28" r={r} className="mg-donut-fill" style={{ stroke: color, strokeDasharray: `${c * pct} ${c}` }} />
      <text x="28" y="31" textAnchor="middle">{value == null ? '—' : Math.round(value)}</text>
    </svg>
  )
}

export default function LiveGroupsBoard({ monitor, fourd, error, onToast, competitionId, groupCount }) {
  const [openGroup, setOpenGroup] = useState(null)
  const [buzzView, setBuzzView] = useState('map') // 公開搶答區：'map' 地圖／'list' 列表

  if (!monitor) {
    return (
      <section className="mon-groups" aria-label="各組狀況">
        <p className="mon-note">{error || '讀取各組狀況…'}</p>
      </section>
    )
  }

  const { competition, groups, ungrouped, publicAnswers, basicAnswers } = monitor
  const stage = Math.max(1, competition.currentStage)
  const shownStages = [1, 2].filter((n) => n <= stage)
  const fourdByGroup = Object.fromEntries((fourd?.groups ?? []).map((g) => [g.groupId, g]))
  const { cols, rows } = gridShape(groups.length)
  const buzz = shownStages.flatMap((n) => publicAnswers[n].map((a) => ({ ...a, stage: n })))
    .sort((a, b) => String(b.time).localeCompare(String(a.time)))
  const joined = groups.reduce((n, g) => n + g.members.length, 0) + ungrouped.length
  const classAvg = fourd?.class?.overall?.total

  return (
    <section className="mon-groups" aria-labelledby="mon-groups-title">
      <header className="mon-groups-head">
        <h3 id="mon-groups-title">各組狀況</h3>
        <span className="mon-chip">已加入 <b>{joined}</b> / {competition.stuNum} 人</span>
        {/* 推播提示：2026-12-09 從上方控制列移到這裡，只能送全班；送給某一組要點進那組的卡片 */}
        {competitionId && <LiveHints competitionId={competitionId} groupCount={groupCount} onToast={onToast} allOnly />}
        {classAvg != null && <span className="mon-chip">全班 4D 平均 <b>{classAvg.toFixed(1)}</b></span>}
        {ungrouped.length > 0 && <span className="mon-chip warn" title={ungrouped.map((s) => s.name).join('、')}>{ungrouped.length} 人還沒選組</span>}
        <span className="mon-legend"><i className="dim" />還沒問過 AI</span>
      </header>

      <div className="mon-groups-body">
        <div className="mon-grid" style={{ '--cols': cols, '--rows': rows }}>
          {groups.map((g) => {
            const color = groupColor(g.groupId)
            const fd = fourdByGroup[g.groupId]?.overall ?? null
            const weak = weakestDim(fd)
            return (
              <button key={g.groupId} type="button" className="mg-card" style={{ '--g': color }} onClick={() => setOpenGroup(g.groupId)} aria-label={`${groupName(g.groupId)}：看組員的 4D 能力`}>
                <div className="mg-top">
                  <span className="mg-name"><i />{groupName(g.groupId)}</span>
                  <span className="mg-score" title="答題分數（基本答案＋公開搶答）"><b>{g.score}</b> 分</span>
                </div>
                <div className="mg-mid">
                  <Donut value={fd?.total ?? null} color={color} />
                  <div className="mg-dims" title="4D 組平均（各維度滿分 25）">
                    {DIMS.map((d) => {
                      const v = fd?.[d.key]
                      return (
                        <div key={d.key} className={`mg-dim${weak?.key === d.key ? ' weak' : ''}`}>
                          <span>{d.label}</span>
                          <span className="mg-dim-track"><span style={{ width: v == null ? 0 : `${(v / 25) * 100}%` }} /></span>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="mg-boards">
                  {shownStages.map((n) => {
                    const size = basicAnswers[n]?.length ?? 0
                    const lit = g.revealed[n].length
                    return (
                      <div key={n} className="mg-board" title={`${STAGE_NAMES[n]}：答出 ${lit} / ${size} 格基本答案`}>
                        <span>{STAGE_NAMES[n]}</span>
                        <span className="mg-stars" aria-hidden="true">
                          {Array.from({ length: size }, (_, i) => <i key={i} className={g.revealed[n].includes(i) ? 'on' : ''} />)}
                        </span>
                        <small>{lit}/{size}</small>
                      </div>
                    )
                  })}
                </div>
                <div className="mg-members">
                  {g.members.length === 0 ? <small>還沒有人</small> : g.members.map((m) => (
                    <span key={m.studentId} className={`mg-member${m.messageCount === 0 && competition.status === 'running' ? ' idle' : ''}`} title={`${m.name}：問 AI ${m.messageCount} 次、送答案 ${m.answerCount} 個`}>
                      {m.name.slice(0, 1)}
                    </span>
                  ))}
                </div>
              </button>
            )
          })}
          {groups.length === 0 && <p className="mon-note">還沒有組別資料。</p>}
        </div>

        <aside className="mon-buzz" aria-label="公開搶答區">
          <div className="mon-buzz-head">
            <h4>公開搶答區 <small>{buzz.length}</small></h4>
            {/* 2026-12-09：預設顯示跟學生端一樣的全班答案地圖（可以縮放、拖曳），也可以切回條列 */}
            <div className="mon-buzz-views" role="tablist" aria-label="顯示方式">
              <button type="button" role="tab" aria-selected={buzzView === 'map'} className={buzzView === 'map' ? 'on' : ''} onClick={() => setBuzzView('map')}>地圖</button>
              <button type="button" role="tab" aria-selected={buzzView === 'list'} className={buzzView === 'list' ? 'on' : ''} onClick={() => setBuzzView('list')}>列表</button>
            </div>
          </div>
          {buzzView === 'map' ? (
            <LiveClassMap monitor={monitor} size="panel" />
          ) : buzz.length === 0 ? <p className="mon-note">還沒有人搶答</p> : (
            <ol>
              {buzz.map((a) => (
                <li key={a.answerId} style={{ '--g': groupColor(a.groupId) }}>
                  <div className="mon-buzz-who"><i />{groupName(a.groupId)}・{a.studentName}<span>{STAGE_NAMES[a.stage]}</span></div>
                  <p>{a.content}</p>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

      <GroupDetailModal
        group={groups.find((g) => g.groupId === openGroup) ?? null}
        monitor={monitor}
        fourd={fourd}
        onToast={onToast}
        onClose={() => setOpenGroup(null)}
      />
    </section>
  )
}

const STAGE_TABS = [
  { key: 'overall', label: '整體' },
  { key: '1', label: '階段一（原因）' },
  { key: '2', label: '階段二（解方）' },
]

/*
  點一組之後的詳細視窗（2026-12-09）：合併前「各組即時狀況」卡片上的資訊＋「各組平均 4D」點進去的組員 4D，全部放在這裡。
  0. 送提示給這組（跟上方「推播提示」同一個後端 API，只是直接鎖定這組）＋這組收過的提示（含送給全班的）
  1. 組員：名字、問 AI 幾次、送答案幾個（整場都還沒問過 AI 的標出來）＋個人 4D（可以切整體／階段一／階段二）
  2. 基本答案：兩個階段的答案板，這組答出的打勾、還沒答出的變淡（老師看得到全部內容）
  3. 公開搶答：這組搶到的答案
*/
function GroupDetailModal({ group, monitor, fourd, onToast, onClose }) {
  const [stageKey, setStageKey] = useState('overall')
  useEffect(() => { setStageKey('overall') }, [group?.groupId])
  if (!group) return <Modal show={false} onClose={onClose}>{null}</Modal>

  const { competition, basicAnswers, publicAnswers } = monitor
  const stage = Math.max(1, competition.currentStage)
  const shownStages = [1, 2].filter((n) => n <= stage)
  const studentsById = Object.fromEntries((fourd?.students ?? []).map((st) => [st.studentId, st]))
  const groupFourD = (fourd?.groups ?? []).find((g) => g.groupId === group.groupId)?.overall ?? null
  const myBuzz = shownStages.flatMap((n) => publicAnswers[n].filter((a) => a.groupId === group.groupId).map((a) => ({ ...a, stage: n })))
  const color = groupColor(group.groupId)

  return (
    <Modal show onClose={onClose} boxClassName="lf-modal gd-modal" labelledBy="gd-title">
      <div className="gd-head" style={{ '--g': color }}>
        <h3 id="gd-title"><i />{groupName(group.groupId)}</h3>
        <span className="gd-stat">答題分數 <b>{group.score}</b></span>
        <span className="gd-stat">4D 組平均 <b>{groupFourD ? groupFourD.total.toFixed(1) : '—'}</b></span>
      </div>

      <GroupHintBox competitionId={competition.competitionId} groupId={group.groupId} onToast={onToast} />

      <section className="gd-section" aria-labelledby="gd-members">
        <div className="gd-section-head">
          <h4 id="gd-members">組員 <small>{group.members.length} 人</small></h4>
          <div className="lf-stage-tabs" role="tablist" aria-label="切換 4D 的階段">
            {STAGE_TABS.map((t) => (
              <button key={t.key} type="button" role="tab" aria-selected={stageKey === t.key} className={stageKey === t.key ? 'on' : ''} onClick={() => setStageKey(t.key)}>{t.label}</button>
            ))}
          </div>
        </div>
        {group.members.length === 0 ? <p className="lf-empty">這組還沒有組員。</p> : (
          <div className="lf-members">
            {group.members.map((m) => {
              const st = studentsById[m.studentId]
              const scores = st ? (stageKey === 'overall' ? st.overall : st.stages?.[stageKey] ?? null) : null
              const weak = weakestDim(scores)
              const idle = m.messageCount === 0 && competition.status === 'running'
              return (
                <div className={`lf-member${idle ? ' gd-idle' : ''}`} key={m.studentId}>
                  <div className="lf-member-top">
                    <span className="lf-member-name">{m.name}</span>
                    <span className="lf-member-count">問 AI {m.messageCount} 次・送答案 {m.answerCount} 個{idle ? '・還沒問過 AI' : ''}</span>
                    <span className="lf-card-total">{scores ? <>{scores.total.toFixed(1)}<small> / 100</small></> : <small>還沒有 4D 評分</small>}</span>
                  </div>
                  <DimBars scores={scores} weakKey={weak?.key} />
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="gd-section" aria-labelledby="gd-board">
        <h4 id="gd-board">基本答案</h4>
        <div className="gd-boards">
          {shownStages.map((n) => {
            const cells = basicAnswers[n] ?? []
            const lit = group.revealed[n]
            return (
              <div key={n} className="gd-board">
                <b>{STAGE_NAMES[n]} <small>答出 {lit.length} / {cells.length}</small></b>
                <ol>
                  {cells.map((c) => (
                    <li key={c.basicAnswerId} className={lit.includes(c.index) ? 'on' : ''}>
                      <span aria-hidden="true">{lit.includes(c.index) ? '★' : '☆'}</span>{c.content}
                    </li>
                  ))}
                </ol>
              </div>
            )
          })}
        </div>
      </section>

      <section className="gd-section" aria-labelledby="gd-buzz">
        <h4 id="gd-buzz">搶到的公開搶答 <small>{myBuzz.length}</small></h4>
        {myBuzz.length === 0 ? <p className="lf-empty">這組還沒有搶到公開搶答。</p> : (
          <ul className="gd-buzz">
            {myBuzz.map((a) => (
              <li key={a.answerId}><span>{STAGE_NAMES[a.stage]}・{a.studentName}</span>{a.content}</li>
            ))}
          </ul>
        )}
      </section>
    </Modal>
  )
}

/*
  在組別視窗裡直接送提示給這組（2026-12-09，補回「點進一組就能送提示」）。
  用後端的推播提示 API（docs/api-teacher-competition.md 3.7），送出後學生端會跳「老師傳來提示」的視窗。
  下面列出這組收過的提示：送給這組的＋送給全班的（全班的也會出現在這組學生的畫面上）。
*/
function GroupHintBox({ competitionId, groupId, onToast }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [hints, setHints] = useState([])

  useEffect(() => {
    setText('')
    let alive = true
    getHints(competitionId).then((d) => { if (alive) setHints(d.hints ?? []) }).catch(() => {})
    return () => { alive = false }
  }, [competitionId, groupId])

  async function submit(e) {
    e.preventDefault()
    const content = text.trim()
    if (!content || busy) return
    setBusy(true)
    try {
      const hint = await sendHint(competitionId, content, groupId)
      setHints((list) => [...list, hint])
      setText('')
      onToast?.(`已送出提示給第 ${groupId} 組`)
    } catch (err) {
      onToast?.(err.message || '送出失敗')
    } finally {
      setBusy(false)
    }
  }

  const mine = hints.filter((h) => h.groupId === groupId || h.groupId == null)

  return (
    <section className="gd-section gd-hint" aria-labelledby="gd-hint-title">
      <h4 id="gd-hint-title">送提示給{groupName(groupId)}</h4>
      <form onSubmit={submit} className="gd-hint-form">
        <textarea value={text} maxLength={500} rows={2} placeholder="例：試試看從外送員的角度再問 AI 一次" onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit(e) }} />
        <button type="submit" className="hint-btn sm" disabled={!text.trim() || busy}>{busy ? '送出中…' : '送出'}</button>
      </form>
      {mine.length > 0 && (
        <ol className="gd-hint-list" aria-label="這組收過的提示">
          {mine.map((h) => (
            <li key={h.hintId}><b>{h.groupId == null ? '全班' : '這組'}</b>{h.content}</li>
          ))}
        </ol>
      )}
    </section>
  )
}
