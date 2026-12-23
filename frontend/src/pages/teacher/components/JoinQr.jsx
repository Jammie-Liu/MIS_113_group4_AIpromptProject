import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

/*
  學生加入用的 QR Code（2026-12-23，監控台上方列）。
  QR 裡放的是「網站網址?join=代碼」：學生用手機掃了打開網站，App.jsx 看到 join 就直接進學生端，
  StudentApp.jsx 再把代碼填好、直接跳到「輸入名字」那一步，學生不用自己打代碼。
  網址用 window.location.origin（目前這個網站的網址），所以部署到哪裡都對；
  但本機開發時是 localhost，手機連不到，要用部署後的網址才掃得進去。

  QR 圖用 qrcode 套件在瀏覽器裡產生（toDataURL 回傳一張 PNG 圖的 data URL），不經過外部網站。
  產生是非同步的，所以用 useEffect＋state：代碼變了才重新產生。
*/
export function studentJoinUrl(code) {
  return `${window.location.origin}/?join=${encodeURIComponent(code)}`
}

export default function JoinQr({ code, size = 112 }) {
  const [src, setSrc] = useState('')

  useEffect(() => {
    if (!code) return undefined
    let cancelled = false
    // 實際產生兩倍大小的圖再縮小顯示，在高解析度螢幕、投影機上才不會糊
    QRCode.toDataURL(studentJoinUrl(code), { width: size * 2, margin: 1, color: { dark: '#1A1F33', light: '#FFFFFF' } })
      .then((url) => { if (!cancelled) setSrc(url) })
      .catch(() => { if (!cancelled) setSrc('') })
    return () => { cancelled = true } // 代碼換了或畫面關了，舊的結果就不要再設進來
  }, [code, size])

  if (!src) return <div className="join-qr join-qr-empty" style={{ width: size, height: size }} aria-hidden="true" />
  return <img className="join-qr" src={src} width={size} height={size} alt={`掃描加入賽場 ${code}`} />
}
