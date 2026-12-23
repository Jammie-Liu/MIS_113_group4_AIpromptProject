import { useEffect, useMemo, useState } from 'react'
import { fileKind } from './AttachmentPicker.jsx'
import { IconPanelCollapse } from '../icons.jsx'

/*
  監控台新版面的「題目」區塊（2026-12-09）：放在左邊、可以收合。
  - 展開：題目背景、目標、老師補充，下面是發起競賽時放的附件（圖片縮圖、影片／簡報／文件圖示，點了另開分頁看）
  - 收合：變成一條窄窄的直條（寫著「題目」和附件數），右邊的各組卡片就能用整個寬度
  - 收合狀態記在瀏覽器（localStorage），下次進監控台維持一樣；存不了就算了，預設展開
  附件是 File 物件（後端還不能存，見 AttachmentPicker.jsx），這裡自己建暫時網址、離開監控台時釋放。
*/
const STORE_KEY = 'mis113.monitorQuestionCollapsed'
const KIND_LABEL = { image: '圖片', video: '影片', slides: '簡報', doc: '文件' }

function readCollapsed() {
  try { return window.localStorage.getItem(STORE_KEY) === '1' } catch { return false }
}

export default function MonitorQuestion({ caseData, note, attachments = [] }) {
  const [collapsed, setCollapsed] = useState(readCollapsed)

  function toggle() {
    setCollapsed((v) => {
      try { window.localStorage.setItem(STORE_KEY, v ? '0' : '1') } catch { /* 瀏覽器不給存就算了 */ }
      return !v
    })
  }

  const files = useMemo(() => attachments.map((file, i) => ({
    key: `${file.name}-${file.size}-${i}`, file, kind: fileKind(file), url: URL.createObjectURL(file),
  })), [attachments])
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files])

  if (collapsed) {
    return (
      <aside className="mon-q collapsed" aria-label="題目（已收合）">
        <button type="button" className="mon-q-rail" onClick={toggle} aria-expanded="false" title="展開題目">
          <span className="mon-q-rail-arrow" aria-hidden="true">›</span>
          <span className="mon-q-rail-text">題目</span>
          {files.length > 0 && <span className="mon-q-rail-count" title={`${files.length} 個附件`}>{files.length}</span>}
        </button>
      </aside>
    )
  }

  return (
    <aside className="mon-q" aria-labelledby="mon-q-title">
      <header className="mon-q-head">
        <h3 id="mon-q-title">題目</h3>
        {/* 2026-12-23 拿掉「收合」字，只留圖示；滑過去會顯示說明 */}
        <button type="button" className="mon-q-toggle" onClick={toggle} aria-expanded="true" aria-label="收合題目" title="收合題目，讓各組卡片用整個寬度"><IconPanelCollapse size={18} /></button>
      </header>
      <div className="mon-q-body">
        {caseData?.bg && <p className="mon-q-text">{caseData.bg}</p>}
        {caseData?.task && <p className="mon-q-task"><b>目標</b>{caseData.task}</p>}
        {note && <p className="mon-q-task"><b>老師補充</b>{note}</p>}
        {files.length > 0 && (
          <div className="mon-q-files">
            <h4>附件 <small>{files.length}</small></h4>
            <ul>
              {files.map((f) => (
                <li key={f.key}>
                  <a href={f.url} target="_blank" rel="noreferrer" title={`在新分頁打開：${f.file.name}`} className={`mon-q-file ${f.kind}`}>
                    {f.kind === 'image' ? <img src={f.url} alt="" /> : <span className="mon-q-file-kind">{KIND_LABEL[f.kind] ?? '檔案'}</span>}
                    <span className="mon-q-file-name">{f.file.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  )
}
