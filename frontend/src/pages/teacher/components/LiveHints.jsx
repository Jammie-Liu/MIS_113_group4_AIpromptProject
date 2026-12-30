import { useEffect, useState } from 'react'
import { getHints, sendHint } from '../../../api/teacher.js'

/*
  教師推播提示（接後端，docs/api-teacher-competition.md 3.7）：只在真的競賽（有 competitionId）時出現。
  選「全班」或「第幾組」、打字、送出，學生端就會跳出「老師傳來提示」的視窗。
  監控台（screens/Arena.jsx）其他部分還是示範資料，所以這裡獨立一塊，不跟原本的「提示條待送清單」混在一起；
  之後串監控台時再決定要不要合併。
*/
/*
  allOnly（2026-12-09）：只能送全班（監控台新版面的各組狀況標題列用這個）；要送給某一組，點進那組的視窗送。
*/
export default function LiveHints({ competitionId, groupCount, onToast, allOnly = false, inline = false }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [target, setTarget] = useState('all') // 'all' 或組號字串
  const [sent, setSent] = useState([])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    getHints(competitionId).then((d) => setSent(d.hints)).catch(() => {})
  }, [open, competitionId])

  async function submit(e) {
    e.preventDefault()
    const content = text.trim()
    if (!content || busy) return
    setBusy(true)
    try {
      const hint = await sendHint(competitionId, content, target === 'all' ? null : Number(target))
      setSent((list) => [...list, hint])
      setText('')
      onToast?.(`已送出提示給${target === 'all' ? '全班' : `第 ${target} 組`}`)
    } catch (err) {
      onToast?.(err.message || '送出失敗')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`live-hints${inline ? ' live-hints-inline' : ''}`}>
      <button type="button" className="arena-tool-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{allOnly ? (open ? '收起提示' : '✦ 推播提示') : '推播提示 ▾'}</button>
      {open && (
        <div className="arena-popover live-hints-pop" role="dialog" aria-label="推播提示給學生">
          <form onSubmit={submit}>
            {/* 2026-12-23 拿掉 allOnly 時的「送給全班；要送給某一組，請點那組的卡片」說明字 */}
            {allOnly ? null : (
              <label className="live-hints-row">
                <span>送給</span>
                <select value={target} onChange={(e) => setTarget(e.target.value)}>
                  <option value="all">全班</option>
                  {Array.from({ length: groupCount ?? 0 }, (_, i) => <option key={i + 1} value={String(i + 1)}>第 {i + 1} 組</option>)}
                </select>
              </label>
            )}
            <textarea value={text} maxLength={500} rows={3} placeholder="例：試試看從供應商窗口的角度問 AI" onChange={(e) => setText(e.target.value)} />
            <button type="submit" className="hint-btn sm" disabled={!text.trim() || busy}>{busy ? '送出中…' : '送出提示'}</button>
          </form>
          {sent.length > 0 && (
            <ol className="live-hints-list" aria-label="已送出的提示">
              {sent.map((h) => (
                <li key={h.hintId}><b>{h.groupId ? `第 ${h.groupId} 組` : '全班'}</b>{h.content}</li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  )
}
