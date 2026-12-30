import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { TEAM_COLORS, copyText } from '../data.js'
import JoinQr from './JoinQr.jsx'
import './projector.css'
import LiveClassMap from './LiveClassMap.jsx'
import { parseBasicAnswer } from './basicAnswerFormat.js'
import { TEACHER_LIGHT } from '../tone.js'

/*
  投影（測試用，2026-12-02）：監控台按「投影題目」或「投影全班答案」→ 另開一個瀏覽器視窗，只放那一種內容
  （兩個按鈕共用同一個視窗，切換時只換內容，mode：'question'／'answers'），
  讓老師把這個視窗丟到投影機／外接螢幕給全班看，自己的螢幕繼續看監控台。

  為什麼是「另開視窗」而不是在同一頁切畫面：投影的前提是電腦接了另一台螢幕，
  兩個螢幕要顯示不同內容，就得是兩個視窗。

  怎麼做到投影視窗跟監控台同步：用 React 的 createPortal 把畫面畫進新視窗的 document，
  新視窗裡的內容其實還是監控台這個元件樹的一部分，監控台的資料（全班答案）一變，投影視窗就跟著變，
  不用另外傳資料或輪詢。新視窗沒有自己的 CSS，所以打開時把目前頁面的 <style>／<link> 複製過去。

  放到第二個螢幕：
  - 支援「多螢幕視窗管理」的瀏覽器（Chrome、Edge），偵測到有延伸螢幕時，會先問老師允不允許，
    允許就直接把視窗開在另一個螢幕、蓋滿整個螢幕大小。
  - 其他情況開成一般視窗，老師自己拖到投影的螢幕，再按視窗裡的「全螢幕」。
*/

// 在按鈕的 click 裡呼叫（瀏覽器只允許使用者操作「當下」開新視窗）；回傳新視窗，被擋就回 null。
// 一定要先同步開視窗、再慢慢搬：如果先 await 詢問螢幕權限再開，等太久就不算使用者操作，會被當成廣告彈窗擋掉
export function openProjectorWindow() {
  const win = window.open('', 'mis113-projector', 'popup,width=1280,height=760')
  if (win) moveToOtherScreen(win)
  return win
}

// 有接第二個螢幕、瀏覽器也支援（Chrome、Edge）時，把投影視窗搬到另一個螢幕並撐滿；
// 第一次會跳「視窗管理」權限詢問，老師不允許或不支援就留在原地讓老師自己拖
async function moveToOtherScreen(win) {
  try {
    if (!window.screen.isExtended || !('getScreenDetails' in window)) return
    const details = await window.getScreenDetails()
    const other = details.screens.find((s) => s !== details.currentScreen)
    if (!other || win.closed) return
    win.moveTo(other.availLeft, other.availTop)
    win.resizeTo(other.availWidth, other.availHeight)
  } catch (e) {
    /* 不允許或不支援：維持一般視窗 */
  }
}

// 把目前頁面的樣式（vite 開發時是 <style>，build 後是 <link>，還有字型）複製到投影視窗
function copyStyles(win) {
  document.querySelectorAll('style, link[rel="stylesheet"], link[rel="preconnect"]').forEach((node) => {
    win.document.head.appendChild(win.document.importNode(node, true))
  })
}

export default function ProjectorWindow({ win, title, onClose, children }) {
  const [container, setContainer] = useState(null)

  useEffect(() => {
    if (!win) return undefined
    const doc = win.document
    doc.head.innerHTML = '<meta charset="utf-8">'
    copyStyles(win)
    // 淺色版（tone.js）時多一個 pj-light，套 projector.css 最後那段淺色樣式
    doc.body.className = TEACHER_LIGHT ? 'pj-body pj-light' : 'pj-body'
    doc.body.innerHTML = ''
    const root = doc.createElement('div')
    doc.body.appendChild(root)
    setContainer(root)

    // 老師直接關掉投影視窗 → 通知監控台（按鈕變回「投影」）
    const timer = setInterval(() => { if (win.closed) onClose() }, 800)
    // 注意：這裡「不能」關視窗。開發模式的 React StrictMode 會故意把 effect 先清掉再跑一次，
    // 如果在這裡關，視窗一打開就被關掉。關視窗交給 Arena（按「結束投影」、離開監控台時）。
    return () => {
      clearInterval(timer)
      setContainer(null)
    }
    // onClose 每次 render 都是新的函式，不放進依賴，避免一直重開
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win])

  // 視窗標題跟著投影內容變（要在上面清空 head 之後設，不然會被清掉，所以放在 container 準備好之後）
  useEffect(() => {
    if (win && container && !win.closed) win.document.title = `投影｜${title}`
  }, [win, container, title])

  return container ? createPortal(children, container) : null
}

// 投影畫面本身：詳細題目＋全班答案（依面向分組，每則答案標隊伍顏色）
/*
  mode：'question' 題目、'answers' 全班答案、'code' 加入代碼（2026-12-09）。
  加入代碼：超大的賽場代碼，下面一顆「複製代碼」給老師用；右邊是加入用的 QR Code（2026-12-23 放上去，
  學生用手機掃了直接打開學生端、代碼自動填好）。
*/
export function ProjectorView({ mode, title, caseData, note, kmap, win, code, monitor }) {
  const [copied, setCopied] = useState(false)
  // 按鈕是在投影視窗裡按的，要用投影視窗自己的剪貼簿（主視窗那時候沒有焦點，用主視窗的會失敗）
  function copyCode() {
    const done = () => { setCopied(true); win?.setTimeout(() => setCopied(false), 1600) }
    const clip = win?.navigator?.clipboard
    if (clip?.writeText) clip.writeText(code).then(done).catch(() => { copyText(code); done() })
    else { copyText(code); done() }
  }
  const covered = kmap.filter((node) => node.teams.length > 0).length
  function toggleFullscreen() {
    const doc = win?.document
    if (!doc) return
    if (doc.fullscreenElement) doc.exitFullscreen()
    else doc.documentElement.requestFullscreen?.()
  }

  return (
    <div className="pj-root">
      <header className="pj-head">
        <div>
          <span className="pj-kicker">{{ question: '本題題目', answers: '全班答案', code: '加入競賽' }[mode]}</span>
          <h1>{title}</h1>
        </div>
        <button type="button" className="pj-fs-btn" onClick={toggleFullscreen}>全螢幕</button>
      </header>

      {mode === 'code' && (
        <section className="pj-code">
          <div className="pj-code-main">
            <strong className="pj-code-value" aria-label={`賽場代碼 ${code}`}>{code}</strong>
            <button type="button" className="pj-code-copy" onClick={copyCode}>{copied ? '✓ 已複製' : '複製代碼'}</button>
          </div>
          <div className="pj-code-qr"><JoinQr code={code} size={360} /></div>
        </section>
      )}

      {mode === 'question' && caseData && (
        <section className="pj-question">
          {caseData.bg && <p className="pj-bg">{caseData.bg}</p>}
          {caseData.task && <p className="pj-line"><span className="pj-tag">目標</span>{caseData.task}</p>}
          {caseData.tension && <p className="pj-line"><span className="pj-tag warn">兩難</span>{caseData.tension}</p>}
          {caseData.roles && (
            <div className="pj-roles">
              <span className="pj-tag">角色與立場</span>
              <ul>{caseData.roles.split('\n').map((line) => <li key={line}>{line}</li>)}</ul>
            </div>
          )}
          {note && <p className="pj-line"><span className="pj-tag">老師補充</span>{note}</p>}
          {monitor?.basicAnswers && (
            <section className="pj-basic" aria-labelledby="pj-basic-title">
              <h2 id="pj-basic-title">基本答案</h2>
              {[1, 2].filter((stage) => stage <= Math.max(1, monitor.competition?.currentStage ?? 1)).map((stage) => {
                const answers = monitor.basicAnswers[stage] ?? []
                if (!answers.length) return null
                return (
                  <div className="pj-basic-stage" key={stage}>
                    <h3>{stage === 1 ? '原因' : '解方'}</h3>
                    <div className="pj-basic-list">
                      {answers.map((answer, index) => {
                        const parsed = parseBasicAnswer(answer.content)
                        return (
                          <article className="pj-basic-item" key={answer.basicAnswerId ?? `${stage}-${index}`}>
                            <h4>{parsed.title || `面向 ${index + 1}`}</h4>
                            <ul>{parsed.items.map((item, itemIndex) => <li key={`${itemIndex}-${item}`}>{item}</li>)}</ul>
                          </article>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </section>
          )}
        </section>
      )}

      {/* 接後端的競賽：投影跟學生端一樣的全班答案地圖（可以縮放、拖曳），2026-12-09 */}
      {mode === 'answers' && monitor && (
        <section className="pj-map">
          <LiveClassMap monitor={monitor} size="projector" />
        </section>
      )}

      {mode === 'answers' && !monitor && (
      <section className="pj-answers">
        <h2>{covered} / {kmap.length} 個面向已有隊伍談到</h2>
        <div className="pj-grid">
          {kmap.map((node) => {
            const letters = Object.keys(node.answers ?? {})
            return (
              <div className={`pj-dim${letters.length === 0 ? ' empty' : ''}`} key={node.dim}>
                <h3>{node.dim}{node.origin === 'team' && <span className="pj-origin">隊伍自創</span>}</h3>
                {letters.length === 0 ? (
                  <p className="pj-none">還沒有隊伍談到</p>
                ) : (
                  <ul>
                    {letters.map((letter) => (
                      <li key={letter} style={{ '--dot': TEAM_COLORS[letter] }}>
                        <span className="pj-dot">{letter}</span>
                        <span>{node.answers[letter].text}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </section>
      )}
    </div>
  )
}
