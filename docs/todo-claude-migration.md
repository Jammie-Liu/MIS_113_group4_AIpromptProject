# 換成 Claude 模型的待辦清單

目前 AI 用的是 Amazon Nova 2 Lite（`AI_MODE=nova`）。經費下來後會換成 Claude（透過 Amazon Bedrock，`AI_MODE=bedrock`）。
這份清單整理換模型前後要做的事，**換之前有新的待辦就加在這裡**（改 AI 層的人順手補上，並在最下面「更新紀錄」寫一行）。

負責人：亭慧（AI 邏輯）；有 AWS 帳號權限的組員負責第一節。

## 一、換之前（經費下來就可以先做）

- [ ] **在 AWS 開通 Claude**：Amazon Bedrock → Model access，申請要用的 Claude 模型（區域跟現在一樣 `us-east-1`）。
- [ ] **查 Claude 的請求上限並申請提高**：AWS Console → Service Quotas → Amazon Bedrock → 搜尋要用的 Claude 模型，看「每分鐘請求數」「每分鐘 token 數」。
      Nova 的壓力測試顯示目前帳號每分鐘只能呼叫約 20～30 次，全班 30 人不夠用（見第三節）。核准可能要幾天，**比賽前一兩週就要申請**。
- [ ] **決定每個 AI 用哪個模型**（回答學生、4D 評分、答案評分、基本答案）：判斷越難的用越強的模型，呼叫越多次的要考慮費用。
      價格見 [docs/ai-api-setup.md](ai-api-setup.md)。4D 評分每則訊息要呼叫 4 次（依維度分開評），費用最高。
- [ ] **估一場比賽的費用**：用壓力測試的呼叫次數（30 人 × 每人約 10 則 × 每則 5 次）乘上模型單價。

## 二、程式要改的地方

- [ ] `backend/.env` 改成 `AI_MODE=bedrock`（每個跑後端的人都要改）。
- [ ] **確認模型 ID**：`backend/Services/ai/aiClient.js` 的 `callAI` 預設 `model = "anthropic.claude-opus-5-5"` 是暫定的，
      要換成 Bedrock 上實際的模型 ID（可能是 `us.` 開頭的跨區推論設定檔）。
- [ ] **每個 AI 可以分別指定模型**：目前 `callAI` 只有一個預設模型；依第一節的決定，讓各 AI 傳自己的 `model`（或用 `.env` 設定）。
- [ ] **確認呼叫參數**：Nova 有設 `temperature: 0`（讓同一段對話兩次評分一樣）；Claude 這條路還沒設，要查要用的模型支不支援、要不要設。
      `maxTokens`（4D 評分目前 5000）也要依 Claude 的回覆長度調整。
- [ ] **開提示快取（prompt caching）**：4D 評分的判斷卡、答案評分的指示都放在固定的 system prompt，每則訊息都一樣，開快取可以省錢、變快。
- [ ] **考慮用結構化輸出（structured outputs）**：讓 Claude 直接回固定格式的 JSON。之後可以評估拿掉這些為了 Nova 加的處理：
      JSON 壞掉就再問一次、修正不合法的反斜線（`fixEscapes`）、指標編號寫成簡稱的對照（`canonicalId`）、`indicators` 回成物件的轉換。
- [ ] **更新 [docs/ai-api-setup.md](ai-api-setup.md)**：裡面寫的是直接用 Claude API（Claude Console），實際是透過 Amazon Bedrock，要改成一致。

## 三、換完要重新測

- [ ] **4D 評分考卷**（`backend/Services/ai/eval4D/`）：兩份考卷都要跑，而且兩種做法都跑：
  - 依維度分開評（預設）：`node --env-file=.env Services/ai/eval4D/run.js`、加 `--exam=2`
  - 一次評全部：`.env` 加 `FOURD_SPLIT=0` 再跑一次
  - Nova 的成績（參考）：第一份 一次評全部 74%、分開評 78%；第二份 分開評 85%
  - **用結果決定**：Claude 一次評全部就夠準的話，改回一次評全部（呼叫次數變 1/4，費用、額度壓力都小很多）。
- [ ] **重新檢查為了 Nova 加的程式規則**（`backend/Services/ai/fourD.js`），Claude 判得準的話可能反而會誤傷：
  - 「不適用」的理由在講學生沒做就改成 0（Nova 第二份考卷 B1 的辨-5、盡-3 被誤改）
  - 給 1、2 分要引用學生原話，沒有就改成 0
  - 判斷卡裡為了 Nova 補的 1 分例子（辨-1、描-1＋3、描-4、辨-4、盡-4）
- [ ] **壓力測試**：`node --env-file=.env Services/ai/eval4D/load.js 30 3`（30 人、每人 3 則）。
  - Nova 的結果（2026-12-16）：5 人沒問題；30 人學生等回覆平均 46 秒、最慢 3.5 分鐘，4D 平均 14 分鐘才評完，回覆失敗 4 則、4D 失敗 16 則。
  - 依結果調整 `AI_MAX_CONCURRENCY`（`backend/.env`，預設 4）。
  - 還是不夠的話，考慮這三個保護（2026-12-16 討論過，先不做）：
    1. 4D 評分被擋時一直等到有空再送，不放棄（學生不用等，只是分數晚出來）
    2. 正在排隊的 4D 太多時先暫停送出，把額度留給回答學生的 AI
    3. 排隊太長時自動改回一次評全部
- [ ] **回答學生的 AI**：檢查反問規則（問題不清楚時先問清楚）、排版（分段、編號、不用 Markdown）是否照指示。
- [ ] **基本答案**：檢查面向分組（Nova 會把不相干的細項放進同一個面向、會編造內容）、細項有沒有合併重複。
- [ ] **答案評分 AI**（`grader.js`：基本答案／新答案／重複／答非所問）：目前沒有考卷，換模型後至少在網頁上實測幾題；需要的話比照 4D 做一份考卷。
- [ ] **Nova 已知的 4D 問題，換完確認有沒有改善**：
  - 辨-5 察覺溝通風格：常看不出前面 AI 的回覆很空泛
  - 1 分和 2 分分不清（常給太高）
  - 描-8 和辨-3 混淆；理由和分數不一致
  - 「學生沒做」判成「不適用」

## 四、換完之後的文件

- [ ] `docs/scoring-design.md`、`backend/Services/ai/README.md`、`docs/ai-roles.md` 把「Nova」相關的說明改掉，寫上最後的模型和做法。
- [ ] `docs/CHANGELOG.md` 記一則換模型的紀錄，並📢提醒組員改 `.env`。
- [ ] 這份清單全部完成後，在最上面註明「已完成」。

## 更新紀錄

- 2026-12-17：建立清單（整理 2026-12 到目前的討論：考卷、依維度分開評、AI 請求排隊、壓力測試結果）。
