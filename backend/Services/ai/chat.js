import readline from "node:readline/promises";
import { askAnswerAI, splitReply } from "./answerAI.js";

// 在終端機跟回答 AI 對話：node chat.js 原因（或 解方）
// 有給階段時會挑候選答案（勾選區的列點）。開始前可以貼上題目（只給挑候選答案用，回答 AI 看不到），直接按 Enter 就是不給題目
const stage = process.argv[2];
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const topic = stage ? (await rl.question("題目（挑候選答案用，可以直接按 Enter 跳過）：")).trim() : "";
let history = [];

console.log(`輸入你的 prompt，輸入 Q 結束。${stage ? `（階段：${stage}）` : "（沒給階段，不挑候選答案）"}`);
while (true) {
  const text = await rl.question("你：");
  if (text.trim() === "Q") break;
  history = await askAnswerAI(history, text, { stage, topic });
  const { reply, points } = splitReply(history.at(-1).content);
  console.log("\nAI（聊天區）：\n" + reply);
  if (stage) console.log("\n候選答案（勾選區）：\n" + (points.length ? points.map((p) => "☐ " + p).join("\n") : "（沒有）"));
  console.log("");
}
rl.close();
