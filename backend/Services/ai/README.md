# AI 層（backend/Services/ai）

負責人：亭慧。回答 AI、基礎答案、評分 AI、4D 評分 AI 的呼叫與計分邏輯。

> ⚠️ 目前還**沒有**接到 Express 路由（`aiService.js` 仍是假回覆），也還沒存取資料庫。
> 這裡只提供函式，由後端（芷琳、筠靈）呼叫、負責讀寫資料庫。函式格式如果後端需要調整，請在 PR 留言討論。

## 切換模型：`AI_MODE`

所有 AI 呼叫都經過 `aiClient.js` 的 `callAI`，用環境變數切換，其他檔案不用改：

| `AI_MODE` | 用什麼 | 備註 |
|---|---|---|
| `mock`（預設） | 假資料 | 不花錢，開發、展示、自動測試用 |
| `nova` | Amazon Nova（`NOVA_MODEL`，建議 `us.amazon.nova-2-lite-v1:0`） | 過渡期用，消耗免費方案額度 |
| `bedrock` | Claude（Amazon Bedrock） | AWS 帳號升級成付費方案後才能用 |

- 權限用 `aws login` 的暫時身分，**沒有 API 金鑰**。過期就重新 `aws login`。
- 模型在 `us-east-1`（`BEDROCK_REGION` 可改），跟資料庫（雪梨）不同區沒關係。
- `DEBUG=1` 會印出每個 AI 的每一步；只想看其中一個用 `DEBUG=4d`／`grade`／`baseline`（見下方「實際試」）。

## 函式格式（給後端呼叫）

欄位名稱一律照資料庫（`backend/migrations/`）。

| 函式 | 什麼時候呼叫 | 傳入 | 回傳 |
|---|---|---|---|
| `askAnswerAI(history, content)`（`answerAI.js`） | 學生每送出一則訊息 | 這位學生這個階段之前的 `message`：`[{ role: "student" \| "ai", content }]`、這則訊息 | 更新後的完整對話（一樣用 `student`／`ai`），最後一則是 AI 的回答（自然語言、分段排版；問題不清楚時會先反問），直接存進 `message.content`。2026-12-10 拿掉勾選區，不再附候選答案列點；舊訊息用 `splitReply` 拿掉後面的「【候選答案】」 |
| `generateBaseline({ issue, questions })`（`baseline.js`） | 老師新增題目後，一次 | `issue`（`topic`、`content`）、這個 issue 的 `question`（`q_id`、`type`），原因和解方一起問 | `{ prompt, answers, rows }`；`rows` 是要存進 `basic_ans` 的 `[{ q_id, content }]`，一個面向一列，格式「面向名稱：」＋換行後每個細項一行「● 細項」（畫面要保留換行） |
| `judgeAnswers({ stage, contents, basicAnswers, publicAnswers })`（`grader.js`） | 學生送出答案 | `stage`＝`question.type`；`contents`＝這次勾選的幾項；`basicAnswers`＝這個階段的 `basic_ans`（`basic_ans_id`、`content`）；`publicAnswers`＝全班搶答成功的 `stu_ans`（`stu_ans_id`、`content`） | 每一項的判斷 `{ content, match: basic／public／duplicate／none, basic_ans_id, stu_ans_id, reason }` |
| `scoreAnswers(judgements, revealedIds)`（`scoring.js`） | 接在 `judgeAnswers` 後 | 判斷結果、這一組（`group_id`）在這個階段已經亮過的 `basic_ans_id` | `{ rows, total }`；`rows` 每一項就是一列 `stu_ans`：`{ content, basic_ans_id, score }`，加上 `result`、`reason`（不呼叫 AI） |
| **`update4DMessage({ state, stage, messages, only })`**（`round4D.js`，後端用這個） | 學生**每送出一則訊息** | 資料庫存的 `state`（第一則之前用 `emptyState()`）、到這一則為止的 `message`；練習題用 `only` | `{ state, rows, total, indicators, uncertain }`：把 `state`（JSON）和 `rows`（`score_4d` 的 D1～D4）**原封不動存起來**；`rows` 就是到目前為止的回合分數 |
| **`update4DAnswer({ state, stage, messages, answers })`**（`round4D.js`） | 學生**每送出一次答案** | 同上，加上到目前為止送出的 `stu_ans.content` 陣列 | 同上（評盡-4） |
| `finish4D(state, { only, missingAs })`（`round4D.js`） | 只有練習「要提示」提早結束時 | 存的 `state`；`missingAs: null` | 重算的 `rows`（整回合沒機會的指標＝未觀察到，不列入），不呼叫 AI |
| `judge4DMessage({ stage, messages, only })`（`fourD.js`，上面的函式內部用） | 學生**每送出一則訊息**（逐則評分，2026-12 決定） | 這位學生這個階段到**這一則為止**的 `message`（最後一則必須是學生）；練習題用 `only` 傳該題的適用指標編號，競賽不傳 | 這一則的判斷：每個指標 0／1／2 或不適用（`na`）＋理由、盡-1 有沒有觸發、每個維度一句 `suggestion` |
| `judge4DAnswer({ stage, messages, answers })`（`fourD.js`） | 學生**每送出一次答案** | 到目前為止的 `message`、到目前為止送出的 `stu_ans.content` 陣列 | 只有盡-4 的判斷（附證據） |
| `scoreRound(items, { only, missingAs })`、`teamScore4D(scores)`（`score4D.js`） | 每次評完都可以算：傳「到目前為止」的 items＝即時分數；傳整回合＝回合分數 | 這位學生這個階段**每一次**的判斷結果（上面兩個函式的回傳，依時間排序）；組員的回合分數 | `{ rows, total, indicators, uncertain }`；`rows` 就是 `score_4d` 的四列 `{ type: "D1"～"D4", score, suggestion }`；`indicators` 是每個指標的平均與有機會的次數；小組取組員平均（不呼叫 AI） |

**讀 AI 回的 JSON**：4D 評分、答案評分、基本答案都用 `aiJSON.js` 的 `parseAIJSON`。Nova 回的 JSON 常有小錯（括號沒配對、少了逗號、原話裡的英文雙引號沒跳脫、回覆被截斷），temperature 0 時重問也會一樣錯，所以標準 JSON 讀不了時，改用「寬鬆讀法」照結構一層一層讀、遇到錯誤用規則判斷怎麼接下去（規則寫在檔案開頭）。讀不出來的錯誤訊息開頭是「JSON 修過還是壞掉」。

**D1～D4 對應**（照老師端 `frontend/src/pages/teacher/data.js` 的 `DIM_4D`）：D1 委託、D2 描述、D3 辨識、D4 盡責。

計分規則見 [docs/scoring-design.md](../../../docs/scoring-design.md)：
- 評分：`basic` 這一組第一次答到 0.5 分（同一組已經亮過 → `duplicate` 0 分）；`public` 全班第一個提出 1 分；`duplicate` 已經有人搶答過 0 分；`none` 離題 0 分、不進公開搶答區。
- 4D（逐則評分）：每則只評「這一則」，前面的對話當背景。每個指標先看**觸發條件**（`indicators4D.js` 的 `trigger`），前提不成立＝不適用、不列入平均。
  每個指標的回合分數＝有機會那幾則的平均（整回合都不適用 → 0；練習用「要提示」提早結束時傳 `missingAs: null`＝未觀察到）。
  維度分數 ＝ 核心平均加總 ÷ 核心滿分 × 25 ＋ 進階平均加總（最高 25）；盡-4 只在送出答案時評、取最後一次（程式先比對答案是不是照抄 AI、是不是挑選，`compareWithAI`）；給 1、2 分要引用學生原話（`quote`），沒有 → 0；看對話長相就知道的觸發條件由程式決定（`programTrigger`）；盡-1 任何一則觸發 → D4 扣一次 5 分（最低 0）。

**AI 只負責判斷，分數一律由程式計算**；AI 回傳的編號不存在、分數不在 0～2、證據不是學生訊息等情況，由各檔案的 `normalize` 擋下並標記。

## 後端接 4D 評分的步驟（給後端與後端的 AI 助理）

1. **資料庫（新增 migration，資料表是共用介面，PR 請相關的人 review）**
   - 存 `state`：一個 JSON 欄位，**每位學生、每個階段一份**（例如新表 `score_4d_state(stu_id, q_id, state JSONB, updated_at)`，`stu_id`＋`q_id` 不重複）。
   - `score_4d` 目前 `mess_id` 不能是空的，但「送出答案」那次的評分沒有對應的訊息：要調整，例如加可為空的 `stu_ans_id`，`mess_id` 改成可為空，兩者剛好一個有值。
2. **學生每送出一則訊息**（存好 `message`、回答 AI 回覆之後，在背景做）：
   讀出這位學生這個階段的 `state`（沒有就用 `emptyState()`）→ 呼叫 `update4DMessage({ state, stage, messages })` →
   把回傳的 `rows` 寫進 `score_4d`（對到這則訊息）、把 `state` 寫回去。
3. **學生每送出一次答案**：同上，改呼叫 `update4DAnswer({ state, stage, messages, answers })`，`rows` 對到這次的答案。
4. **同一位學生要排隊**：一則評完、存好，才評下一則（不同學生可以同時評）。
5. **讀分數**：這位學生這個階段 `score_4d` 最新一筆＝即時分數；回合結束後的最後一筆＝回合分數，**不用再平均**。小組用 `teamScore4D`。
6. 不用懂 `state` 的內容，原封不動存、原封不動交回來；老師要看「為什麼這個分數」時，裡面有每則每個指標的判斷與理由。

## 待跟後端確認（芷琳）

- `result` 多了 `none`（離題、客套話）：0 分、不進公開搶答區。`docs/api-student.md` 的 `summary` 可能要加 `noneCount`。
- 分數：基本答案 0.5、搶答 1（`answerMatch.js` 目前是 2 和 1～3）。
- `stu_ans` 加判斷理由的欄位，存 `scoreAnswers` 回傳的 `reason`。
- **資料庫只負責存，不用算**：AI 層算好「到目前為止的回合分數」。每次呼叫 `update4DMessage`／`update4DAnswer` 後，存兩樣東西：
  1. `rows` → `score_4d`（D1～D4 四列，對到這則訊息）：到目前為止的回合分數；**這個階段最後一筆就是回合分數**，不用再平均。
  2. `state` → 一個 JSON 欄位（每位學生、每個階段一份，例如加在 `student` 或另開一張小表）：下次呼叫時原封不動交回來。
     裡面記了每一則每個指標的判斷與理由，老師要看細節時可以讀；資料庫不用懂內容。
- 同一位學生的評分請**依訊息順序一則一則呼叫**（排隊），不要同時呼叫，避免兩次更新互相蓋掉 `state`；`state` 內部也會依對話位置排序。
- 每則都要呼叫一次評分 AI，次數跟回答 AI 一樣多；判斷卡已經放在固定的 system prompt（階段放在對話內容裡），換 Claude 後可以開提示快取。

## 怎麼跑

```bash
cd backend
npm install
cd Services/ai
node --test            # 自動測試（計分規則、格式整理；不呼叫真的 AI、不花錢）
```

實際試 AI 的回答、評分：啟動前後端（`backend/README.md`），`.env` 設 `AI_MODE=nova`，從網頁操作。
`backend/.env` 加 `DEBUG=1`，後端終端機會印出每個 AI 的每一步（`debug.js`）。
只想看其中一個 AI，改成下面的值（逗號分隔可以看好幾個，例如 `DEBUG=4d,grade`）：

| `DEBUG=` | 印出 |
|---|---|
| `1` 或 `all` | 全部 |
| `4d` | 只有 4D 評分 |
| `grade` | 只有答案評分 |
| `baseline` | 只有基本答案 |

改完要重開後端才會生效。

- **基本答案**（`baseline`）：① 丟給 AI 的問題 → ② AI 的原版回答 → ③ 列出細項 → ④ 分成面向
- **4D 評分**（`4d`，每則訊息、每次送出答案）：① 評第幾則、學生說了什麼 → ② 交給 AI 的內容 → ③ AI 的原始回覆 → ④ 程式檢查後的結果（⚠️＝程式改過）→ ⑤ 到目前為止的分數
- **答案評分**（`grade`，每次送出答案）：① 學生送出的答案 → ② 交給 AI 的內容 → ③ AI 的原始回覆 → ④ 程式檢查後的判斷 → ⑤ 最後的分數

4D 評分預設每則訊息**依維度分開問 4 次**（每次只評一個維度的指標，同時送出）；`backend/.env` 加 `FOURD_SPLIT=0` 改成一次評全部指標。
Nova Lite 一次評 18 個指標容易搞混，分開評比較準，但費用約 2～3 倍；換模型後用考卷（`eval4D/`）兩種都跑一次再決定。改完要重開後端。

**AI 請求排隊**（`aiClient.js`）：所有 AI 請求先排隊，同時最多送出 `AI_MAX_CONCURRENCY` 個（`backend/.env`，預設 4）；
回答學生的 AI 插隊排最前面，4D 評分、答案評分、基本答案在背景照順序排。AWS 說請求太頻繁時，等 2、4、8、16、30、30 秒重試（約 1.5 分鐘），都不行才放棄。
比賽時 4D 分數可能晚幾十秒才出來，但會一則一則補完；排隊一直很長的話，可以調高 `AI_MAX_CONCURRENCY` 或到 AWS 申請提高 Nova 的請求上限。

PowerShell 切換模式：`$env:AI_MODE="nova"`、`$env:NOVA_MODEL="us.amazon.nova-2-lite-v1:0"`。

## 用 Nova 測試時發現（換 Claude 後要再確認）

換 Claude 前後要做的事整理在 [docs/todo-claude-migration.md](../../../docs/todo-claude-migration.md)；有新的待辦請加進去。


- 基礎答案整理時沒有合併同義項目（原因 12 項、解方 17 項有明顯重複；另一次 14 項裡 3 項相近）→ 2026-12 已處理：
  整理的指示寫明「意思相近也合併」，並多一步 `mergeSimilar` 再檢查一次每個階段的清單（AI 回傳看不懂時維持原清單，不會弄丟項目）。
- 4D：描-8 和辨-3 混淆；理由與分數不一致；`indicators` 回成物件、編號寫成簡稱（程式已處理）。
- 同一段對話兩次評分不同 → Nova 已設 `temperature: 0`。
