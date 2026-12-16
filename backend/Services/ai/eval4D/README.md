# 4D 評分 AI 的考卷

用寫好的假對話（考卷）測 4D 評分 AI 判得準不準，不用自己在網頁上一則一則演。

| 檔案 | 內容 |
|---|---|
| `cases.js` | 第一份考卷（便利商店取消 24 小時營業）：每一題是一段對話＋標準答案（應該拿幾分）。要加題目、改標準答案就改這裡 |
| `cases2.js` | 第二份考卷（手搖飲店改用自助點餐機）：換情境、換寫法，驗證 AI 不是只記住第一份的例子。跑的時候加 `--exam=2` |
| `run.js` | 讓評分 AI 寫考卷，跟標準答案對照 |
| `load.js` | 壓力測試：模擬全班同時跟 AI 對話（回答＋4D），看 AWS 額度夠不夠，見下方 |
| `report.js` | 把結果畫成 `report.html`（成績表，不進 git） |

## 怎麼跑

在 `backend` 資料夾，`.env` 要設 `AI_MODE=nova`，先 `aws login`：

```bash
node --env-file=.env Services/ai/eval4D/run.js             # 全部（47 題，約幾分鐘）
node --env-file=.env Services/ai/eval4D/run.js 辨-1 盡-4    # 只跑有考這幾個指標的題目
node Services/ai/eval4D/run.js --review                     # 不呼叫 AI，只產生考卷給人檢查標準答案
```

比較「一次評全部」和「依維度分開評」：`.env` 不設（預設分開評）和設 `FOURD_SPLIT=0`（一次評全部）各跑一次（成績表最上面會寫是哪一種）。

跑完用瀏覽器打開 `Services/ai/eval4D/report.html`：上面是每個指標的答對率，下面是每一題；有錯的題目會自動展開，
可以看到標準答案、AI 給的分數和 AI 的理由。

## 流程

1. 改評分 AI 的指示（`fourD.js`、`indicators4D.js` 的判斷卡）。
2. 重跑考卷，看紅色（答錯）有沒有變少、原本對的有沒有變錯。
3. AI 錯得有道理（標準答案本身有爭議）→ 改 `cases.js` 的標準答案，或刪掉那一項。

## 壓力測試（比賽前跑）

模擬多位學生同時送訊息，跟正式比賽一樣呼叫回答學生的 AI 和 4D 評分（真的 Nova），不碰資料庫：

```bash
node --env-file=.env Services/ai/eval4D/load.js 5       # 5 位學生、每人 3 則（先少人試）
node --env-file=.env Services/ai/eval4D/load.js 30 3    # 30 位學生、每人 3 則
```

跑完會印出：學生等 AI 回覆要多久、4D 多久評完、被 AWS 擋了幾次、最後失敗幾則。
學生等回覆太久或有失敗 → 調 `AI_MAX_CONCURRENCY`（`backend/.env`）再試，或到 AWS 申請提高 Nova 的請求上限。
