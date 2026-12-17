// AI 呼叫的唯一入口：用 AI_MODE 切換
//   mock   → 假資料（預設，不花錢）
//   nova   → Amazon Nova（AWS 自家模型，免費方案可用額度）
//   bedrock→ Claude（帳號升級後）
const MODE = process.env.AI_MODE ?? "mock";

// ── 排隊：避免全班同時送訊息時，一口氣打太多請求被 AWS 擋（「Too many requests」）──
// 同時最多送出 AI_MAX_CONCURRENCY 個（backend/.env，預設 4），其他的排隊等
// priority "high"（回答學生的 AI）排在最前面，學生不用等背景的 4D 評分；其他（4D、評分、基本答案）照順序排
const MAX = () => Math.max(1, Number(process.env.AI_MAX_CONCURRENCY) || 4);
let running = 0;
const waiting = { high: [], low: [] };

function acquire(priority) {
  if (running < MAX()) { running++; return Promise.resolve(); }
  return new Promise((resolve) => waiting[priority === "high" ? "high" : "low"].push(resolve));
}
function release() {
  const next = waiting.high.shift() ?? waiting.low.shift();
  if (next) next(); // 名額直接交給下一個，running 不變
  else running--;
}

// 被 AWS 擋的時候等一下再試：2、4、8、16、30、30 秒（加一點隨機，避免大家同時重試），約 1.5 分鐘都不行才放棄
let WAITS = [2, 4, 8, 16, 30, 30];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isThrottle = (e) => /too many requests|throttl|rate exceeded|429/i.test(`${e?.name ?? ""} ${e?.message ?? e}`);

export async function callAI({ system, messages, model = "anthropic.claude-opus-5-5", maxTokens = 2000, mock, priority = "low" }) {
  if (MODE === "mock" && !testSender) return typeof mock === "function" ? mock({ system, messages }) : (mock ?? "（假回覆）這是 AI 的回答。");

  for (let i = 0; ; i++) {
    await acquire(priority);
    try {
      return await (testSender ?? send)({ system, messages, model, maxTokens });
    } catch (e) {
      if (!isThrottle(e) || i >= WAITS.length) throw e;
      console.warn(`AWS 說請求太頻繁，${WAITS[i]} 秒後重試（第 ${i + 1} 次）`);
    } finally {
      release(); // 等待重試的時候先把名額讓出去
    }
    await sleep(WAITS[i] * 1000 + Math.random() * 1000);
  }
}

// 測試用：換掉實際呼叫模型的函式、重試等待秒數（aiClient.test.js）
let testSender = null;
export function _setSenderForTest(fn, waits) {
  testSender = fn;
  if (waits) WAITS = waits;
}

// 實際呼叫模型（不排隊、不重試）
async function send({ system, messages, model, maxTokens }) {
  const region = process.env.BEDROCK_REGION ?? "us-east-1";

  if (MODE === "nova") {
    const { BedrockRuntimeClient, ConverseCommand } = await import("@aws-sdk/client-bedrock-runtime");
    const client = new BedrockRuntimeClient({ region });
    const res = await client.send(new ConverseCommand({
      modelId: process.env.NOVA_MODEL ?? "us.amazon.nova-lite-v1:0",
      // Converse API 的格式：system 和每則訊息都要包成 [{ text }]
      system: system ? [{ text: system }] : undefined,
      messages: messages.map((m) => ({ role: m.role, content: [{ text: m.content }] })),
      inferenceConfig: { maxTokens, temperature: 0 },
    }));
    return res.output?.message?.content?.find((b) => b.text)?.text ?? "";
  }

  if (MODE === "bedrock") {
    const { AnthropicBedrockMantle } = await import("@anthropic-ai/bedrock-sdk");
    const client = new AnthropicBedrockMantle({ awsRegion: region });
    const msg = await client.messages.create({ model, max_tokens: maxTokens, system, messages });
    return msg.content.find((b) => b.type === "text")?.text ?? "";
  }

  throw new Error(`看不懂的 AI_MODE：${MODE}（可以用 mock、nova、bedrock）`);
}