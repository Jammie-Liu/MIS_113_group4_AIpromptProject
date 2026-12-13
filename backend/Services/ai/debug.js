// DEBUG=1（寫在 backend/.env）時，在後端終端機印出 AI 每一步收到什麼、回了什麼，方便調整指示
// 不影響功能、不存進資料庫；沒開就什麼都不印
export const isDebug = () => Boolean(process.env.DEBUG);

export function debug(area, title, body) {
  if (isDebug()) console.log(`\n===== ${area} ${title} =====\n${body}`);
}
