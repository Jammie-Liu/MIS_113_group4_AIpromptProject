/*
  學生端的「畫面大小」：用 CSS 的 zoom 套在 <html> 上，整頁（含彈窗）的文字、間距、圖示會一起等比縮放，
  並設定 --ui-zoom 讓用 vh 算高度的地方可以除掉縮放倍率，不然放大之後會比視窗還高。

  2026-12-16 改成「依視窗大小自動算倍率」，讓不同大小的螢幕看起來比例一樣（像投影片會自動縮放到剛好）：
    實際倍率 ＝ 使用者選的倍數（小／標準／大） × 視窗適配比例
    視窗適配比例 ＝ min(視窗寬 ÷ 1440, 視窗高 ÷ 900)
  - 以 1440×900（一般 13 吋筆電）當設計基準：在這個大小下跟改之前看起來一樣（標準＝1.15 倍）。
  - 寬、高取比較小的那個：賽場畫面高度是固定的（剛好塞滿一個畫面），只看寬度的話，
    寬但矮的螢幕放大後會超出畫面、要捲動。
  - 上下限 0.8～1.8 倍：小螢幕字不會小到看不清楚，超大螢幕字也不會大得誇張。
  - 手機寬度（≤780px）不套適配比例：手機有自己的版面（一欄），照原本的倍數就好。
  - 視窗大小改變（拖拉視窗、切全螢幕、旋轉平板）時重新算一次。

  第一次使用預設「標準」；使用者在設定頁改過的話，記在 localStorage，下次進來照上次選的倍數。
  （2026-10-28 三個選項整體往上調一級：原本 1 倍的「標準」變成「小」，預設「標準」是 1.15 倍。）
*/

const STORAGE_KEY = 'studentUiScale';
const DEFAULT_SCALE_ID = 'standard';

// 設計基準的視窗大小、倍率上下限、手機寬度（跟 student.css 的手機版斷點 780px 一致）
const DESIGN_WIDTH = 1440;
const DESIGN_HEIGHT = 900;
const MIN_ZOOM = 0.8;
const MAX_ZOOM = 1.8;
const PHONE_MAX_WIDTH = 780;

export const UI_SCALES = [
  { id: 'small', label: '小', value: 1, desc: '比預設小一點' },
  { id: 'standard', label: '標準', value: 1.15, desc: '預設，依螢幕大小自動縮放' },
  { id: 'large', label: '大', value: 1.3, desc: '比預設再放大一些' },
];

let currentId = null;      // 目前套用的選項，視窗大小改變時用它重新算
let listening = false;     // 有沒有在監聽視窗大小改變

export function getUiScaleId() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return UI_SCALES.some((s) => s.id === saved) ? saved : DEFAULT_SCALE_ID;
  } catch (e) {
    return DEFAULT_SCALE_ID;
  }
}

// 視窗適配比例：手機不縮放（回傳 1），其他依視窗寬高對設計基準的比例取小的
function fitRatio() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w <= PHONE_MAX_WIDTH) return 1;
  return Math.min(w / DESIGN_WIDTH, h / DESIGN_HEIGHT);
}

// 算出實際倍率並套到 <html>；取到小數兩位，避免拖拉視窗時每一個像素都重排一次
function render() {
  const scale = UI_SCALES.find((s) => s.id === currentId) ?? UI_SCALES.find((s) => s.id === DEFAULT_SCALE_ID);
  const raw = scale.value * fitRatio();
  const zoom = Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, raw)) * 100) / 100;
  const root = document.documentElement;
  root.style.zoom = zoom === 1 ? '' : String(zoom);
  root.style.setProperty('--ui-zoom', String(zoom));
}

export function applyUiScale(id) {
  currentId = id;
  render();
  if (!listening) {
    window.addEventListener('resize', render);
    listening = true;
  }
}

export function setUiScaleId(id) {
  try { window.localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* ignore */ }
  applyUiScale(id);
}

// 離開學生端時還原（教師端、首頁不吃學生端的倍率），也停止監聽視窗大小
export function resetUiScale() {
  if (listening) {
    window.removeEventListener('resize', render);
    listening = false;
  }
  currentId = null;
  const root = document.documentElement;
  root.style.zoom = '';
  root.style.removeProperty('--ui-zoom');
}
