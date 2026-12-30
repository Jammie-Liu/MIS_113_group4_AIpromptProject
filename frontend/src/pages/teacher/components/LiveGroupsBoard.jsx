import { useEffect, useState } from 'react'
import Modal from './Modal.jsx'
import { getHints, sendHint } from '../../../api/teacher.js'
import LiveHints from './LiveHints.jsx'
import LiveClassMap from './LiveClassMap.jsx'
import { DIMS, DimBars, groupName, weakestDim } from './LiveFourD.jsx'
import { TEACHER_LIGHT } from '../tone.js'

/*
  監控台新版面的「各組」區塊（2026-12-09）：把原本的「各組平均 4D 能力」和「各組即時狀況」合成一塊。
  - 每組一張卡片：組名、答題總分、4D 組平均（圓環，滿分 100）、四個維度的小長條（最弱的標出來）、
    組員（圓點頭像；整場都還沒問過 AI 的會變成虛線）
  - 點卡片 → 打開這組的詳細視窗（GroupDetailModal）：查看組隊摘要、組員（問 AI 次數、送答案數、個人 4D）和這組搶到的公開搶答
  - 基本答案集中顯示在題目面板與題目投影，不在組別視窗重複列出
  - 右邊一條「公開搶答區」，最新的在最上面
  - 組數 2～12 不一定：依組數算出幾欄幾列，讓所有卡片一次放得下、不用捲動（卡片內容會跟著縮）
  資料：monitor（GET /monitor，每 2 秒）＋ fourd（GET /fourd，每 5 秒），用 groupId 對起來。
*/
const STAGE_NAMES = { 1: '原因', 2: '解方' }
// 各組的代表色：依組號輪流用，12 組以內不重複。
// 淺色版（tone.js）用同一組色相、但壓暗的版本，白底上才看得清楚
const GROUP_COLORS_DARK = ['#00F0FF', '#FF8FB1', '#FFC93C', '#5CFFB1', '#B79BFF', '#FF9F5B', '#5BB8FF', '#E6FF6B', '#FF6B9A', '#7DF9C8', '#C59BFF', '#FFD9A0']
const GROUP_COLORS_LIGHT = ['#14958C', '#D6457A', '#D99A0B', '#1F9E6A', '#7B5CD6', '#E07024', '#2F7FD0', '#8A9A12', '#D93A6E', '#149B86', '#9455D4', '#C2853A']
const GROUP_COLORS = TEACHER_LIGHT ? GROUP_COLORS_LIGHT : GROUP_COLORS_DARK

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

  const { competition, groups, ungrouped, publicAnswers } = monitor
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
        <div className="mon-groups-overview">
          <h3 id="mon-groups-title">各組狀況</h3>
          <div className="mon-groups-summary" aria-label="班級狀況摘要">
            <span>已加入 <b>{joined} / {competition.stuNum}</b> 人</span>
            {ungrouped.length > 0 && <>
              <span className="mon-summary-separator" aria-hidden="true">·</span>
              <span className="mon-summary-item warn" title={ungrouped.map((s) => s.name).join('、')}><b>{ungrouped.length}</b> 人尚未分組</span>
            </>}
            {classAvg != null && <>
              <span className="mon-summary-separator" aria-hidden="true">·</span>
              <span>全班平均 4D <b>{classAvg.toFixed(1)}</b></span>
            </>}
          </div>
        </div>
      </header>

      <div className="mon-groups-body">
        <div className="mon-grid" style={{ '--cols': cols, '--rows': rows }}>
          {groups.map((g) => {
            const color = groupColor(g.groupId)
            const fd = fourdByGroup[g.groupId]?.overall ?? null
            const hasFourd = fd?.total != null
            const weak = weakestDim(fd)
            return (
              <button key={g.groupId} type="button" className={`mg-card${!hasFourd ? ' empty' : ''}`} style={{ '--g': color }} onClick={() => setOpenGroup(g.groupId)} aria-label={`${groupName(g.groupId)}：${g.members.length} 位組員，答題分數 ${g.score}，查看組員狀況`}>
                <div className="mg-top">
                  <span className="mg-name"><i />{groupName(g.groupId)}</span>
                  <span className="mg-score" title="答題分數（基本答案＋公開搶答）"><b>{g.score}</b> 分</span>
                </div>
                {hasFourd ? (
                  <div className="mg-fourd" aria-label="4D 組平均">
                    <div className="mg-fourd-head"><span>4D 組平均</span><b>{fd.total.toFixed(1)}<small> / 100</small></b></div>
                    <div className="mg-dims">
                      {DIMS.map((d) => {
                        const v = fd[d.key]
                        return (
                          <div key={d.key} className={`mg-dim${weak?.key === d.key ? ' weak' : ''}`}>
                            <span>{d.label}</span>
                            <span className="mg-dim-track"><span style={{ width: v == null ? 0 : `${(v / 25) * 100}%` }} /></span>
                            <b>{v == null ? '—' : v.toFixed(1)}</b>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : <div className="mg-empty-state">{g.members.length === 0 ? <><b>0 人</b><span>等待學生加入</span></> : <><b>{g.members.length} 位組員</b><span>等待 4D 評分</span></>}</div>}
                {g.members.length > 0 && <div className="mg-members">
                  <div className="mg-members-head"><span>組員</span><b>{g.members.length} 人</b></div>
                  <div className="mg-member-list">
                    {g.members.map((m) => {
                      const idle = m.messageCount === 0 && competition.status === 'running'
                      return (
                        <span key={m.studentId} className={`mg-member${idle ? ' idle' : ''}`} title={`${m.name}：問 AI ${m.messageCount} 次、送答案 ${m.answerCount} 個`}>
                          <b>{m.name}</b><small>{idle ? '尚未提問' : `提問 ${m.messageCount} 次 · 答案 ${m.answerCount} 個`}</small>
                        </span>
                      )
                    })}
                  </div>
                </div>}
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
          {competitionId && <LiveHints competitionId={competitionId} groupCount={groupCount} onToast={onToast} allOnly inline />}
          {buzzView === 'map' ? (
            <LiveClassMap monitor={monitor} size="panel" />
          ) : buzz.length === 0 ? null /* 2026-12-23 沒人搶答時不顯示文字（使用者 12-29 再次確認） */ : (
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
  { key: '1', label: '找原因' },
  { key: '2', label: '找解方' },
]

/*
  點一組之後的詳細視窗（2026-12-09）：合併前「各組即時狀況」卡片上的資訊＋「各組平均 4D」點進去的組員 4D，全部放在這裡。
  0. 送提示給這組（跟上方「推播提示」同一個後端 API，只是直接鎖定這組）＋這組收過的提示（含送給全班的）
  1. 組員：名字、問 AI 幾次、送答案幾個（整場都還沒問過 AI 的標出來）＋個人 4D（可以切整體／找原因／找解方）
  2. 公開搶答：這組搶到的答案（基本答案已移到題目面板）
*/
function GroupDetailModal({ group, monitor, fourd, onToast, onClose }) {
  const [stageKey, setStageKey] = useState('overall')
  const [detailTab, setDetailTab] = useState('overview')
  useEffect(() => { setStageKey('overall'); setDetailTab('overview') }, [group?.groupId])
  if (!group) return <Modal show={false} onClose={onClose}>{null}</Modal>

  const { competition, publicAnswers } = monitor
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
      </div>

      <nav className="gd-tabs" role="tablist" aria-label="組別詳細內容">
        {[
          ['overview', '組隊總覽'],
          ['members', `組員狀況 ${group.members.length}`],
          ['answers', '搶答紀錄'],
        ].map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={detailTab === key} className={detailTab === key ? 'on' : ''} onClick={() => setDetailTab(key)}>{label}</button>
        ))}
      </nav>

      {detailTab === 'overview' && <>
        <section className="gd-overview-card" aria-label="組隊摘要">
          <div><span>答題分數</span><b>{group.score}</b></div>
          <div><span>4D 組平均</span><b>{groupFourD ? groupFourD.total.toFixed(1) : '—'}</b></div>
          <div><span>組員</span><b>{group.members.length} 人</b></div>
          <div><span>公開搶答</span><b>{myBuzz.length} 則</b></div>
        </section>
        <GroupHintBox competitionId={competition.competitionId} groupId={group.groupId} onToast={onToast} />
      </>}

      {detailTab === 'members' && <section className="gd-section" aria-labelledby="gd-members">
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
      </section>}

      {detailTab === 'answers' && <>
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
      </>}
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
