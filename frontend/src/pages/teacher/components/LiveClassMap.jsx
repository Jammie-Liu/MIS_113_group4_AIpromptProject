import { useEffect, useState } from 'react'
import ClassAnswersMap, { STAR_PATH } from '../../student/components/ClassAnswersMap.jsx'
import { avatarColorFor, clusterPublicBuzz } from '../../student/data.js'
import Modal from './Modal.jsx'

/*
  教師端的「全班答案地圖」（2026-12-09）：直接用學生端那張可以縮放、拖曳的地圖（student/components/ClassAnswersMap.jsx），
  只是把監控台的後端資料（GET /monitor）轉成地圖要的格式：
  - 中間的基本答案星星：只要「任一組」答出就亮（老師／投影看的是全班的角度；學生端看的是自己這組）
  - 四周的方框：這個階段的公開搶答，意思相近的併成同一框（地圖元件自己會併）
  - 上面可以切「原因／解方」；預設是目前進行中的階段，老師開放解方後會自動跳過去
  用在兩個地方：
  - 投影視窗的「投影答案」（size="projector"）：整張地圖撐滿畫面
  - 監控台右邊的公開搶答區（size="panel"）：欄位太窄，整張地圖縮下去字會看不到，所以改成「整理過的地圖」——
    上面基本答案星星、下面意思相近的答案併成一框一框排好（跟地圖同一套合併規則、同樣的組別顏色），
    右上角「⤢ 放大地圖」打開完整的地圖視窗（可以縮放、拖曳）
*/
const STAGE_NAMES = { 1: '原因', 2: '解方' }

// 監控台資料 → 地圖要的 basicList／revealed／buzzList
export function toMapData(monitor, stage) {
  const cells = monitor.basicAnswers[stage] ?? []
  const revealed = [...new Set(monitor.groups.flatMap((g) => g.revealed[stage] ?? []))]
  return {
    basicList: cells.map((c) => c.content),
    revealed,
    buzzList: (monitor.publicAnswers[stage] ?? []).map((a) => ({ team: `第 ${a.groupId} 組`, text: a.content, score: a.score })),
  }
}

export default function LiveClassMap({ monitor, size = 'panel', emptyText }) {
  const current = Math.max(1, monitor?.competition?.currentStage ?? 1)
  const [stage, setStage] = useState(current)
  // 老師開放解方階段時，自動切到解方
  useEffect(() => { setStage(current) }, [current])

  const [bigOpen, setBigOpen] = useState(false)
  if (!monitor) return <p className="mon-note">讀取全班答案…</p>
  const opened = [1, 2].filter((n) => n <= current)
  const data = toMapData(monitor, stage)
  const empty = emptyText ?? `${STAGE_NAMES[stage]}階段還沒有人搶答`

  const tabs = (
    <div className="lcm-tabs" role="tablist" aria-label="切換階段">
      {opened.map((n) => (
        <button key={n} type="button" role="tab" aria-selected={stage === n} className={stage === n ? 'on' : ''} onClick={() => setStage(n)}>
          {STAGE_NAMES[n]}<small>{(monitor.publicAnswers[n] ?? []).length}</small>
        </button>
      ))}
    </div>
  )

  if (size === 'panel') {
    return (
      <div className="lcm lcm-panel">
        <div className="lcm-bar">
          {opened.length > 1 ? tabs : <span className="lcm-stage">{STAGE_NAMES[stage]}階段</span>}
          <button type="button" className="lcm-expand" onClick={() => setBigOpen(true)} title="打開完整的全班答案地圖（可以縮放、拖曳）">⤢ 放大地圖</button>
        </div>
        <CompactMap data={data} emptyText={empty} />
        <Modal show={bigOpen} onClose={() => setBigOpen(false)} boxClassName="lcm-modal" labelledBy="lcm-modal-title">
          <div className="lcm-modal-head">
            <h3 id="lcm-modal-title">全班答案地圖</h3>
            {opened.length > 1 && tabs}
          </div>
          {bigOpen && <div className="lcm lcm-modal-body"><ClassAnswersMap key={stage} basicList={data.basicList} revealed={data.revealed} buzzList={data.buzzList} emptyText={empty} /></div>}
        </Modal>
      </div>
    )
  }

  return (
    <div className={`lcm lcm-${size}`}>
      {opened.length > 1 && tabs}
      <ClassAnswersMap key={stage} basicList={data.basicList} revealed={data.revealed} buzzList={data.buzzList} emptyText={empty} />
    </div>
  )
}

/*
  整理過的地圖（公開搶答區用）：不畫連線、不用縮放，改成由上往下排好——
  基本答案星星（任一組答出就亮，滑鼠移上去看內容）→ 搶答的答案方框（意思相近的併在一起，
  上面是答到的組別標籤，越多組答到排越前面、字越大）。
*/
function CompactMap({ data, emptyText }) {
  const clusters = clusterPublicBuzz(data.buzzList).sort((a, b) => b.teams.length - a.teams.length)
  return (
    <div className="lcm-compact">
      <div className="lcm-basic" aria-label="基本答案">
        <span className="lcm-basic-label">基本答案</span>
        <div className="lcm-stars">
          {data.basicList.map((answer, i) => {
            const lit = data.revealed.includes(i)
            return (
              <span key={i} className={`lcm-star${lit ? ' on' : ''}`} title={lit ? `${i + 1}. ${answer}（有組答出）` : `${i + 1}. ${answer}（還沒有組答出）`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} /></svg>
                <span>{i + 1}</span>
              </span>
            )
          })}
        </div>
        <small>{data.revealed.length} / {data.basicList.length}</small>
      </div>
      {clusters.length === 0 ? <p className="mon-note">{emptyText}</p> : (
        <ul className="lcm-clusters">
          {clusters.map((c) => (
            <li key={c.text} className={`lcm-cluster${c.teams.length > 1 ? ' multi' : ''}`} title={c.entries.map((e) => `${e.team}：${e.text}`).join('\n')}>
              <div className="lcm-cluster-teams">
                {c.teams.map((team, i) => (
                  <span key={team} style={{ background: avatarColorFor(team) }}>{team}{i === 0 && ` +${c.score}`}</span>
                ))}
              </div>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
