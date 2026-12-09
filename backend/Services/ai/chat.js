import readline from "node:readline/promises";
import { readFileSync } from "node:fs";
import { askAnswerAI, splitReply } from "./answerAI.js";

// 在終端機跟回答 AI 對話：node chat.js 原因（或 解方）
// 有給階段時，會用 issue.json 的題目挑候選答案（勾選區的列點）
const stage = process.argv[2];
const { issue } = JSON.parse(readFileSync(new URL("./issue.json", import.meta.url), "utf8"));
const topic = `${issue.topic}\n${issue.content}`;

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let history = [];

console.log(`輸入你的 prompt，輸入 Q 結束。${stage ? `（階段：${stage}）` : "（沒給階段，不挑候選答案）"}`);
while (true) {
  const text = await rl.question("你：");
  if (text.trim() === "Q") break;
  history = await askAnswerAI(history, text, { stage, topic });
  const { reply, points } = splitReply(history.at(-1).content);
  console.log("\nAI（聊天區）：\n" + reply);
  console.log("\n候選答案（勾選區）：\n" + (points.length ? points.map((p) => "☐ " + p).join("\n") : "（沒有）") + "\n");
}
rl.close();
