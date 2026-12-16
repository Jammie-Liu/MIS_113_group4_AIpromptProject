// DEBUG（寫在 backend/.env）時，在後端終端機印出 AI 每一步收到什麼、回了什麼，方便調整指示
// 不影響功能、不存進資料庫；沒開就什麼都不印
//
// 可以只看某一個 AI（逗號分隔可以看好幾個）：
//   DEBUG=1 或 DEBUG=all   全部都印
//   DEBUG=4d               只印 4D 評分
//   DEBUG=grade            只印答案評分
//   DEBUG=baseline         只印基本答案
//   DEBUG=4d,grade         4D 評分＋答案評分
const AREAS = { "4D": "4d", "答案評分": "grade", "基本答案": "baseline" };

function enabled() {
  return String(process.env.DEBUG ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
}

// area：「4D」「答案評分」「基本答案」；不傳＝有沒有開任何一個
export function isDebug(area) {
  const on = enabled();
  if (on.length === 0 || on.includes("0") || on.includes("false")) return false;
  if (!area || on.includes("1") || on.includes("all") || on.includes("true")) return true;
  return on.includes(AREAS[area] ?? String(area).toLowerCase());
}

export function debug(area, title, body) {
  if (isDebug(area)) console.log(`\n===== ${area} ${title} =====\n${body}`);
}
