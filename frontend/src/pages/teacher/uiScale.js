/*
  教師端的「畫面大小」：這個系統會放在大投影幕上展示，所以整個教師端可以一次放大。
  用 CSS 的 zoom 套在 <html> 上，整頁（含彈窗）的文字、間距、圖示會一起等比縮放，
  就像瀏覽器的頁面縮放，但是會記住選擇，也只在教師端生效（離開教師端會還原）。
  同時設定 --ui-zoom，讓用 vh 算高度的地方（整頁最小高度、彈窗最大高度）可以除掉縮放倍率，
  不然放大之後會比視窗還高。

  2026-12-16 改成「依視窗大小自動算倍率」（做法跟學生端 student/uiScale.js 一樣），
  讓筆電、教室螢幕、投影幕看起來比例一樣：
    實際倍率 ＝ 老師選的倍數（標準／大／投影） × 視窗適配比例
    視窗適配比例 ＝ min(視窗寬 ÷ 1440, 視窗高 ÷ 900)
  - 以 1440×900（一般 13 吋筆電）當設計基準：在這個大小下跟改之前看起來一樣（預設「大」＝1.25 倍）。
  - 寬、高取比較小的那個：監控台高度是固定的，寬但矮的螢幕只看寬度會超出畫面。
  - 上下限 0.8～2 倍（投影要能放比較大，上限比學生端高）。
  - 視窗寬度 ≤780px（手機）不套適配比例；視窗大小改變時重新算。
*/

const STORAGE_KEY = 'teacherUiScale'

const DESIGN_WIDTH = 1440
const DESIGN_HEIGHT = 900
const MIN_ZOOM = 0.8
const MAX_ZOOM = 2
const PHONE_MAX_WIDTH = 780

export const UI_SCALES = [
  { id: 'standard', label: '標準', value: 1, desc: '比預設小一點，一次看到比較多內容' },
  { id: 'large', label: '大', value: 1.25, desc: '預設，依螢幕大小自動縮放' },
  { id: 'projector', label: '投影', value: 1.5, desc: '再放大一些，大投影幕後排也看得清楚' },
]

let currentId = null
let listening = false

export function getUiScaleId() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return UI_SCALES.some((s) => s.id === saved) ? saved : 'large'
  } catch (e) {
    return 'large'
  }
}

// 視窗適配比例：手機不縮放（回傳 1），其他依視窗寬高對設計基準的比例取小的
function fitRatio() {
  const w = window.innerWidth
  const h = window.innerHeight
  if (w <= PHONE_MAX_WIDTH) return 1
  return Math.min(w / DESIGN_WIDTH, h / DESIGN_HEIGHT)
}

// 算出實際倍率並套到 <html>；取到小數兩位，避免拖拉視窗時每一個像素都重排一次
function render() {
  const scale = UI_SCALES.find((s) => s.id === currentId) ?? UI_SCALES[1]
  const raw = scale.value * fitRatio()
  const zoom = Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, raw)) * 100) / 100
  const root = document.documentElement
  root.style.zoom = zoom === 1 ? '' : String(zoom)
  root.style.setProperty('--ui-zoom', String(zoom))
}

export function applyUiScale(id) {
  currentId = id
  render()
  if (!listening) {
    window.addEventListener('resize', render)
    listening = true
  }
}

export function setUiScaleId(id) {
  try { window.localStorage.setItem(STORAGE_KEY, id) } catch (e) { /* ignore */ }
  applyUiScale(id)
}

export function resetUiScale() {
  if (listening) {
    window.removeEventListener('resize', render)
    listening = false
  }
  currentId = null
  const root = document.documentElement
  root.style.zoom = ''
  root.style.removeProperty('--ui-zoom')
}
