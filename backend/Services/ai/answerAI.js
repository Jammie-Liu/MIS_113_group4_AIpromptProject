import { callAI } from "./aiClient.js";

// 回答 AI 的指示（依 ai-roles.md：中立助手、不知道題目背景）
// 這段是之後要反覆調整的內容
// 一律用列點回答（2026-12 決定）：學生要從 AI 的列點勾選答案送出，所以每個列點都要能單獨當一個答案
// 列點用「- 」開頭：後端存進 message.content 後，會把「- 」開頭的行拆成 points 給前端勾選
const SYSTEM = `你是一個中立的 AI 助手，回答使用者提出的問題。
請用繁體中文回答。你不知道使用者正在參加什麼活動，只根據使用者提供的資訊回答。

回答格式（一定要遵守）：
- 回答一律用列點：每個列點獨立一行，用「- 」開頭（減號加一個空格），不要用數字、星號或其他符號開頭。
- 一個列點只講一件事，而且要能單獨看懂：寫成一句完整的話（約 15～50 字），不要只寫一個關鍵詞，也不要寫「同上」「如前所述」。
- 列點裡不要再分子項目，不要用粗體、表格或標題。
- 列點前最多一句簡短的開場；列點後不要再加總結段落。
- 使用者問的是追問、查證或要你修改時，也一樣用列點回答（例如每個列點是一個說明或修改後的重點）。`;

// 資料庫 message.role 用 student／ai；模型的格式是 user／assistant，呼叫前才轉換
export const toModelRole = (role) => (role === "ai" ? "assistant" : "user");

// history：這位學生在這個階段之前的對話 [{ role: "student" | "ai", content }]（跟 message 表一樣）
// content：這次送出的內容
// 回傳更新後的完整對話（一樣用 student／ai），最後一則是 AI 的回覆
export async function askAnswerAI(history, content) {
  const messages = [...history, { role: "student", content }];
  const reply = await callAI({
    system: SYSTEM,
    messages: messages.map((m) => ({ role: toModelRole(m.role), content: m.content })),
    mock: `（假回覆）我收到你的第 ${Math.ceil(messages.length / 2)} 則訊息，可以從這幾點思考：\n- （假）重點一\n- （假）重點二`,
  });
  return [...messages, { role: "ai", content: normalizeBullets(reply) }];
}

// 模型有時不照格式（用「1.」「*」「•」開頭、加粗體），統一改成「- 」開頭，後端才拆得出列點
export function normalizeBullets(text) {
  return String(text)
    .split("\n")
    .map((line) => {
      const t = line.trim().replace(/\*\*(.+?)\*\*/g, "$1"); // 拿掉粗體
      const m = t.match(/^(?:[-*•・‧]|\d+[.)、]|[（(]\d+[)）])\s*(.+)$/);
      return m ? `- ${m[1].trim()}` : t;
    })
    .filter((line, i, all) => line !== "" || (i > 0 && all[i - 1] !== "")) // 連續空行只留一行
    .join("\n")
    .trim();
}

// 拆成後端要的格式 { intro, points }：「- 」開頭的行是列點，其他行併成開場
export function toIntroAndPoints(text) {
  const lines = normalizeBullets(text).split("\n");
  return {
    intro: lines.filter((l) => l && !l.startsWith("- ")).join(" "),
    points: lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2).trim()).filter(Boolean),
  };
}
