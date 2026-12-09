import { useState } from 'react'
import { DIMS, GroupFourDModal, groupName, weakestDim } from './LiveFourD.jsx'

/*
  監控台新版面的「各組」區塊（2026-12-09）：把原本的「各組平均 4D 能力」和「各組即時狀況」合成一塊。
  - 每組一張卡片：組名、答題總分、4D 組平均（圓環，滿分 100）、四個維度的小長條（最弱的標出來）、
    兩個階段答出幾格基本答案（星星）、組員（圓點頭像；整場都還沒問過 AI 的會變成虛線）
  - 點卡片 → 打開組員個人 4D 的視窗（跟原本 LiveFourD 同一個）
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

export default function LiveGroupsBoard({ monitor, fourd, error }) {
  const [openGroup, setOpenGroup] = useState(null)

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
          <h4>公開搶答區 <small>{buzz.length}</small></h4>
          {buzz.length === 0 ? <p className="mon-note">還沒有人搶答</p> : (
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

      <GroupFourDModal data={fourd} groupId={openGroup} onClose={() => setOpenGroup(null)} />
    </section>
  )
}
