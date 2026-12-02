import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'

/*
  可愛的 loading（2026-12-02）：整塊畫面在等後端時用（重新整理確認登入、首頁讀題庫和競賽、單場詳細）。
  一顆有表情的小星球上下彈跳、眨眼，旁邊一顆小星星繞著它轉，下面一句會換的提示＋三個跳動的點。
  - 一律固定在「視窗」正中間，捲動也不會跑掉：用 createPortal 掛到 body，position: fixed。
    （放在畫面內容裡的話，外層 .screen-pop 有 transform，fixed 會變成跟著那一層走。）
    不擋滑鼠（pointer-events: none），上方選單列還是可以點。
  - 小地方在等（例如題庫詳細裡的基本答案）用下面的 Spinner：一般的轉圈圈＋一行字。
  messages：要輪流顯示的提示，每 2.4 秒換一句；只給一句就不換。
  系統開「減少動態效果」時不跑動畫（teacher.css 的 prefers-reduced-motion）。
*/
const DEFAULT_MESSAGES = ['資料正在趕來的路上', '小星球努力搬運中', '快好了，再等一下下']

export default function CuteLoader({ messages = DEFAULT_MESSAGES, label }) {
  const [i, setI] = useState(0)
  // 同一頁可能同時有好幾個 loader，漸層的 id 要不一樣，不然會互相拿錯顏色
  const fillId = `cuteLoaderFill${useId().replace(/:/g, '')}`

  useEffect(() => {
    if (messages.length < 2) return undefined
    const id = window.setInterval(() => setI((n) => (n + 1) % messages.length), 2400)
    return () => window.clearInterval(id)
  }, [messages.length])

  const text = label ?? messages[i % messages.length]

  return createPortal(
    <div className="cute-loader" role="status" aria-live="polite">
      <div className="cute-loader-stage" aria-hidden="true">
        <svg className="cute-loader-orbit" viewBox="0 0 100 100">
          <path className="cute-loader-spark" d="M50 6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L50 19.4l-5.3 2.8 1-5.9-4.3-4.1 5.9-.8z" />
        </svg>
        <svg className="cute-loader-planet" viewBox="0 0 64 64">
          <defs>
            <radialGradient id={fillId} cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#7DF9FF" />
              <stop offset="60%" stopColor="#00C8E6" />
              <stop offset="100%" stopColor="#6702FD" />
            </radialGradient>
          </defs>
          <ellipse className="cute-loader-ring-back" cx="32" cy="36" rx="29" ry="7" />
          <circle cx="32" cy="32" r="20" fill={`url(#${fillId})`} />
          <circle cx="25" cy="23" r="4" fill="#fff" opacity=".35" />
          <g className="cute-loader-eyes">
            <ellipse cx="25.5" cy="32" rx="2.4" ry="3" fill="#0B1020" />
            <ellipse cx="38.5" cy="32" rx="2.4" ry="3" fill="#0B1020" />
            <circle cx="26.3" cy="31" r=".9" fill="#fff" />
            <circle cx="39.3" cy="31" r=".9" fill="#fff" />
          </g>
          <ellipse cx="21" cy="37.5" rx="3" ry="1.8" fill="#FF8FB1" opacity=".75" />
          <ellipse cx="43" cy="37.5" rx="3" ry="1.8" fill="#FF8FB1" opacity=".75" />
          <path d="M28.5 38.5q3.5 3.2 7 0" fill="none" stroke="#0B1020" strokeWidth="1.8" strokeLinecap="round" />
          <path className="cute-loader-ring-front" d="M3 36a29 7 0 0 0 58 0" />
        </svg>
        <div className="cute-loader-shadow" />
      </div>
      <p className="cute-loader-text">
        <span key={text} className="cute-loader-msg">{text}</span>
        <span className="cute-loader-dots"><i>.</i><i>.</i><i>.</i></span>
      </p>
    </div>,
    document.body,
  )
}

// 小地方在等用的一般轉圈圈（2026-12-02），跟文字排一列
export function Spinner({ label }) {
  return (
    <div className="ui-spinner" role="status" aria-live="polite">
      <span className="ui-spinner-ring" aria-hidden="true" />
      {label && <span>{label}</span>}
    </div>
  )
}
