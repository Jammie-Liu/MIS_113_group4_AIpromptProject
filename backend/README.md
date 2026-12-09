# 後端（backend）

Node.js 22 + Express，資料庫是 AWS Aurora PostgreSQL（`database-1`，雪梨 `ap-southeast-2`）。
資料夾規劃照 [docs/architecture.md](../docs/architecture.md)。

> ⚠️ 後端技術棧還沒有在 CLAUDE.md 定案，這是先做出來可以跑的骨架，請教學後端、競賽後端確認。

## 第一次跑起來

1. 用 Node 22 以上（`nvm use 22`；Node 18 跑不動）。
2. 安裝套件：
   ```bash
   cd backend
   npm install
   ```
3. 建立自己的 `.env`，把 `DB_HOST` 改成 database-1 的「寫入器端點」（AWS 主控台 → 資料庫 → database-1 → 連線與安全性）：
   ```bash
   cp .env.example .env
   ```
4. 登入 AWS（資料庫用 IAM 身分驗證，沒有固定密碼；登入大約幾小時後會過期，過期再登一次）：
   ```bash
   aws login
   ```
5. 啟動（改程式會自動重開）：
   ```bash
   npm run dev
   ```
6. 打開 http://localhost:3000/api/v1/health ，看到 `"ok": true` 就代表後端連上資料庫了。

## 資料表怎麼加：migration

資料表不用一次設計完，可以一張一張慢慢加：

1. 在 `migrations/` 新增 SQL 檔，檔名用三位數編號開頭，例如 `001_create_users.sql`。
2. 執行 `npm run migrate`，只會跑還沒跑過的檔案，並記錄在資料庫的 `schema_migrations` 表。
3. **跑過的檔案不要再改**；要改資料表就新增下一個編號，例如 `002_add_user_department.sql`。
4. 一個檔案中間出錯會整個退回，不會只建一半。

> 資料表／ERD 是共用的介面約定（CLAUDE.md），新增 migration 的 PR 要請相關的人 review。

## 假資料：seed、重置一場競賽

```bash
npm run seed
```

- **不會清空任何東西**（2026-12-03 改）：只補齊示範資料（老師 T001、T002，題目「供應鏈勞動爭議」，競賽 `000000`），
  再把**示範競賽 `000000` 重置**成「等待開始」、放回 3 個假同學和示範的 4D 分數
- 其他老師的題庫、其他競賽完全不動，跑幾次都沒關係

```bash
npm run reset -- 賽場代碼
```

- **只重置那一場**：學生、對話、答案、提示、4D 分數全部清掉，狀態回到「等待開始」，可以從頭再測一次流程
- 學生瀏覽器裡的通行碼會失效，學生端會自動回到輸入代碼的畫面，重新加入就好
- 例：`npm run reset -- 000000`（代碼不分大小寫）

兩個都只能在開發用的資料庫跑，`NODE_ENV=production` 時會拒絕執行。

## API

- 學生端：[docs/api-student.md](../docs/api-student.md)
- 教師端：[docs/api-teacher-competition.md](../docs/api-teacher-competition.md)
  - 測試時直接用假資料的老師 **T001**、**T002** 登入（目前沒有密碼）
  - 新增題目時基本答案由 AI 在背景產生；開發時 `AI_MODE` 預設是 `mock`（假 AI），不用連 AWS

## 資料夾

| 資料夾 | 放什麼 |
|---|---|
| `index.js` | 進入點，所有 API 掛在 `/api/v1` |
| `Routes/` | 網址對應到哪個 controller |
| `Controllers/` | 處理請求、回傳結果 |
| `Models/` | 資料表相關的查詢 |
| `Services/` | 呼叫外部 AI 的邏輯（見 docs/ai-roles.md） |
| `Middleware/` | 進到 controller 前的檢查（登入、身分） |
| `db/` | 資料庫連線池（`pool.js`）與 migration 執行程式（`migrate.js`） |
| `migrations/` | 資料表變更的 SQL 檔 |
| `certs/` | AWS 官方公開的 RDS 憑證，用來確認連到的是真的 AWS 資料庫（不是機密） |

## 用真的 AI

AI 的程式在 `Services/ai/`（說明見那裡的 README），用 `.env` 的 `AI_MODE` 切換：

| `AI_MODE` | 用什麼 |
|---|---|
| `nova` | Amazon Nova：真的 AI，用 AWS 免費方案額度 |
| `mock`（沒設就是這個） | 假 AI：不花錢、不用連 AWS |
| `bedrock` | Claude：AWS 帳號升級成付費方案後才能用 |

**已經有 `.env` 的人**，在 `.env` 最後加這兩行，重開後端就是真的 AI：

```
AI_MODE=nova
NOVA_MODEL=us.amazon.nova-2-lite-v1:0
```

- 不用另外的 API 金鑰：跟資料庫一樣，用 `aws login` 登入的身分去呼叫（模型在 `us-east-1`，跟資料庫在雪梨沒關係）
- 目前用到 AI 的地方：老師新增題庫時產生基本答案（真的 AI 大約 20 秒）；學生端的 AI 回覆、答案判斷、4D 評分還是假的，之後再接
- 會用到 AWS 的額度，只是測畫面的話可以改回 `AI_MODE=mock`

## 常見錯誤

| 訊息 | 原因 |
|---|---|
| `缺少資料庫設定` | 沒有 `.env`，或少填欄位 |
| `Your session has expired` / `Could not load credentials` | AWS 登入過期，重新 `aws login` |
| `PAM authentication failed` | 你的 AWS 帳號沒有連這個資料庫的權限，請管理 AWS 的組員幫忙加 |
| health 回 `DB_UNAVAILABLE` | 看終端機裡後端印出的錯誤訊息 |
