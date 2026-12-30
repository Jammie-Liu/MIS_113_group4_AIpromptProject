import { useEffect, useMemo, useState } from 'react'
import { fileKind } from './AttachmentPicker.jsx'
import { IconPanelCollapse } from '../icons.jsx'
import { parseBasicAnswer } from './basicAnswerFormat.js'

/*
  監控台新版面的「題目」區塊（2026-12-09）：放在左邊、可以收合。
  - 展開：題目背景、目標、老師補充、目前開放階段的基本答案，以及發起競賽時放的附件
  - 收合：變成一條窄窄的直條（寫著「題目」和附件數），右邊的各組卡片就能用整個寬度
  - 收合狀態記在瀏覽器（localStorage），下次進監控台維持一樣；存不了就算了，預設展開
  附件是 File 物件（後端還不能存，見 AttachmentPicker.jsx），這裡自己建暫時網址、離開監控台時釋放。
*/
const STORE_KEY = 'mis113.monitorQuestionCollapsed'
const KIND_LABEL = { image: '圖片', video: '影片', slides: '簡報', doc: '文件' }

function readCollapsed() {
  try { return window.localStorage.getItem(STORE_KEY) === '1' } catch { return false }
}

export default function MonitorQuestion({ caseData, note, attachments = [], basicAnswers = {}, currentStage = 1 }) {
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
  const shownStages = [1, 2].filter((stage) => stage <= Math.max(1, currentStage))
  const hasBasicAnswers = shownStages.some((stage) => (basicAnswers[stage] ?? []).length > 0)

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
        {/* 只留圖示、不放「收合題目」字（2026-12-23 決定，12-29 再次確認）；滑過去會顯示說明 */}
        <button type="button" className="mon-q-toggle" onClick={toggle} aria-expanded="true" aria-label="收合題目" title="收合題目，讓各組卡片用更寬的版面"><IconPanelCollapse size={18} /></button>
      </header>
      <div className="mon-q-body">
        {caseData?.bg && <p className="mon-q-text">{caseData.bg}</p>}
        {caseData?.task && <p className="mon-q-task"><b>目標</b>{caseData.task}</p>}
        {note && <p className="mon-q-task"><b>老師補充</b>{note}</p>}
        {hasBasicAnswers && (
          <section className="mon-q-basic" aria-labelledby="mon-q-basic-title">
            <h4 id="mon-q-basic-title">基本答案</h4>
            {shownStages.map((stage) => {
              const answers = basicAnswers[stage] ?? []
              if (!answers.length) return null
              return (
                <details className="mon-q-basic-stage" key={stage}>
                  <summary>{stage === 1 ? '原因' : '解方'}<small>{answers.length} 項</small></summary>
                  <div className="mon-q-basic-list">
                    {answers.map((answer, index) => {
                      const parsed = parseBasicAnswer(answer.content)
                      return (
                        <article className="mon-q-basic-item" key={answer.basicAnswerId ?? `${stage}-${index}`}>
                          <h5>{parsed.title || `面向 ${index + 1}`}</h5>
                          <ul>{parsed.items.map((item, itemIndex) => <li key={`${itemIndex}-${item}`}>{item}</li>)}</ul>
                        </article>
                      )
                    })}
                  </div>
                </details>
              )
            })}
          </section>
        )}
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
