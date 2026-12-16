import { callAI } from "./aiClient.js";

// 回答 AI（依 ai-roles.md：中立助手、不知道題目背景）
// 這段是之後要反覆調整的內容
//
// 2026-12-10：勾選區拿掉了，回答 AI 只給一般的回答（不再另外挑「候選答案」列點），直接存進 message.content。
// 2026-12-09～12-10 之間存的訊息，後面帶有一段「【候選答案】」列點；讀的時候用 splitReply 只取回答那段。
export const POINTS_MARK = "【候選答案】";

const REPLY_SYSTEM = `你是一個中立的 AI 助手，回答使用者提出的問題。
請用繁體中文回答。你不知道使用者正在參加什麼活動，只根據使用者提供的資訊回答。

先弄清楚使用者在問什麼：
- 回答一定要針對使用者說的那件具體的事。先看這次的訊息和前面的對話，找出使用者在問哪件事、要什麼。
- 如果看不出在問哪件事（例如只說「給我原因」「幫我想解法」，前面的對話也沒交代是什麼事），
  不要猜，也不要給一般性、哪裡都適用的答案。請簡短反問，請使用者說明是什麼事、想知道什麼（最多問 2 個問題），這次就先不回答內容。
- 前面的對話已經交代過是什麼事，就直接針對那件事回答，不要扯到無關的一般情況。
- 只有在你清楚知道使用者在問什麼時，才給出具體的回答。

排版（回答會直接顯示在聊天視窗，只能顯示純文字和換行）：
- 用自然、口語的方式回答，像平常聊天，先用一句話直接回應問題。
- 分成幾個短段落，每段 1～3 句，段落之間空一行，不要全部擠在同一段。
- 要列舉好幾項時，每項獨立一行，用「1. 」「2. 」編號，每項一句話；列完再接一段說明或總結。
- 不要用「**」粗體、「#」標題、表格或其他 Markdown 符號。`;

// 資料庫 message.role 用 student／ai；模型的格式是 user／assistant，呼叫前才轉換
export const toModelRole = (role) => (role === "ai" ? "assistant" : "user");

// history：這位學生在這個階段之前的對話 [{ role: "student" | "ai", content }]（跟 message 表一樣）
// content：這次送出的內容
// 回傳更新後的完整對話（一樣用 student／ai），最後一則是 AI 的回答，直接存進 message.content
export async function askAnswerAI(history, content) {
  const messages = [...history, { role: "student", content }];
  const reply = (await callAI({
    priority: "high", // 學生在等回覆，排在 4D 評分等背景工作前面
    system: REPLY_SYSTEM,
    // 之前的 AI 回覆只給回答那段（舊訊息可能帶「【候選答案】」）
    messages: messages.map((m) => ({ role: toModelRole(m.role), content: m.role === "ai" ? splitReply(m.content).reply : m.content })),
    mock: `（假回覆）我收到你的第 ${Math.ceil(messages.length / 2)} 則訊息了。\n\n這件事可以從兩個方向來想：\n1. 供應商為了壓低成本讓員工超時\n2. 平台對供應商的監督不足\n\n你可以先從其中一個方向深入。`,
  })).trim();
  return [...messages, { role: "ai", content: reply }];
}

// 取出一則 AI 回覆要顯示的回答：拿掉舊訊息後面的「【候選答案】」那段；points 一律是空的（勾選區已拿掉，保留欄位相容）
export function splitReply(content) {
  const text = String(content ?? "");
  const at = text.indexOf(POINTS_MARK);
  return { reply: (at === -1 ? text : text.slice(0, at)).trim(), points: [] };
}
