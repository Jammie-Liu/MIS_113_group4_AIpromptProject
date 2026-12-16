# 學生端前後端串接進度

- 狀態：2026-12-09（Celine-MuMu＋Claude Code），上一版是 2026-11-25
- 這份給全組看：學生端**哪些已經接上後端（真的資料）**、**哪些還是假資料**、測試用的東西在哪、接下來缺什麼
- API 規格：[api-student.md](api-student.md)；前端呼叫 API 的函式：`frontend/src/api/student.js`
- 教師端競賽的 API：[api-teacher-competition.md](api-teacher-competition.md)；前端函式：`frontend/src/api/teacher.js`

---

## 一、一眼看懂

| 畫面 | 狀態 | 說明 |
|---|---|---|
| 輸入賽場代碼＋名字 | ✅ 已接後端 | 真的加入競賽，拿到通行碼 |
| 選擇組別 | ✅ 已接後端 | 各組名單是資料庫的真實資料，每 2 秒更新 |
| 賽場 | ✅ 已接後端 | 題目、倒數、對話（真的 AI）、送答案（AI 判斷）、答案板、搶答區、教師提示、本場分數都是真的 |
| 4D 評分 | ✅ 已接後端 | 每則訊息、每次送答案都在背景評分，學生不用等 |
| 排名揭曉、我的成績單 | ✅ 已接後端 | 真的排名（解方排名／4D 排名）和自己這組的 4D；**老師按「確認評分」後才公布**，之前顯示「等待老師公布結果」 |
| 全班答案地圖 | ✅ 已接後端 | 用賽場最後一次同步的答案板和搶答區 |
| 各組互評 | ❌ 還是示範資料 | 規格還沒定（留言對象待定），也還沒有資料表 |
| 老師的開始／暫停／加時／開放解方／結束 | ✅ 由教師端控制 | 教師端賽場（`teacher/screens/Arena.jsx`）。學生端的（Demo）按鈕**還在**，見第四節 |

---

## 二、已經接上後端的

| 功能 | 呼叫的 API | 程式在哪 |
|---|---|---|
| 加入賽場（代碼＋名字） | `POST /student/join` | `StudentApp.jsx` 的 `handleNameJoin` |
| 重新整理後先問「回到競賽」或「用新學生加入」，不自動跳轉；已結束的直接看結果 | `GET /student/me`、`GET /student/competition` | `StudentApp.jsx` 的 `handleResume`、`handleNewStudent`（通行碼存在 sessionStorage，每個分頁各一份） |
| 已經結束的競賽不能再用代碼加入 | `POST /student/join` 回 `409 COMPETITION_ENDED` | `backend/Controllers/studentController.js` 的 `join` |
| 通行碼失效（例如資料被重置）就回到輸入代碼 | 任何 API 回 401 | `StudentApp.jsx` 的 `handleLostSession` |
| 選組、換組、離開 | `GET /student/groups`、`PUT /student/group` | `screens/TeamForm.jsx` |
| 老師開始後自動進賽場；遲到的人選好組直接進去 | `GET /student/competition`（看 `status`） | `screens/TeamForm.jsx` |
| 題目名稱、題目敘述、兩個階段 | `GET /student/competition` | `useArenaSync.js` |
| 倒數（全班共用，遲到的人剩得比較少）、暫停、目前階段 | `GET /student/competition`（`stageEndsAt`、`serverTime`、`status`、`currentStage`） | `useArenaSync.js` |
| 老師開放解方時自動切到階段二；老師結束時自動到結果頁 | 同上 | `useArenaSync.js` |
| 跟 AI 對話（真的 AI；含重新整理後的對話紀錄） | `GET`／`POST /student/messages` | `useArenaSync.js`、`screens/Arena.jsx` 的 `sendPrompt` |
| 送出答案（AI 判斷命中哪個基本答案、搶答、重複不計分；分數：基本答案 0.5、搶答 1、重複 0） | `POST /student/answers` | `screens/Arena.jsx` 的 `submitLive` |
| 自己這組的答案板（星星、亮了的答案） | `GET /student/board` | `useArenaSync.js` |
| 全班的答案（公開搶答區） | `GET /student/public-answers` | `useArenaSync.js` |
| **教師提示**：老師送出後跳出「老師傳來提示」的視窗 | `GET /student/hints` | `useArenaSync.js`（多了一則就跳）；老師端在 `teacher/components/LiveHints.jsx` 送 |
| **本場分數**（賽場左上角的「N 分」）：這組兩個階段加起來的總分，重新整理不會歸零 | `GET /student/competition` 的 `scores.group` | `useArenaSync.js` |
| **4D 評分**（每則訊息、每次送答案，背景做） | 不用前端呼叫，後端自己做 | `backend/Services/fourDService.js`（每個學生一條排隊，依序評分） |
| **即時 4D**（計時器左邊四條長條）：自己在目前這個階段的 D1～D4 | `GET /student/fourd` | `useArenaSync.js`（每 5 秒）、`screens/Arena.jsx` 的 `Live4DBars` |
| **排名揭曉**：解方排名、4D 排名、自己這組的 4D | `GET /student/results` | `useResults.js`、`screens/RankingReveal.jsx` |
| **我的成績單**：排名、作答得分、組 4D | `GET /student/results` | `useResults.js`、`screens/Results.jsx` |

賽場每 2 秒同步一次（`useArenaSync.js`）；`Arena.jsx` 本身的畫面幾乎沒改，只是資料來源換成後端。

### AI 的設定（`backend/.env`）

- `AI_MODE=nova`：真的 AI（AWS Bedrock Nova），回答學生、判斷答案、4D 評分都用它
- `AI_MODE` 沒設（＝`mock`）：假 AI，不花錢、不用連 AWS；判斷答案改用簡單的文字比對（`Services/answerMatch.js`）
- 真的 AI 暫時失敗時：判斷答案會自動退回文字比對，學生送出不會失敗；回答學生則會回 502「AI 暫時沒有回應，請再送一次」
- AI 這一層由亭慧負責，說明在 `backend/Services/ai/README.md`

---

## 三、還是假資料／暫時做法

| 項目 | 現在怎麼做 | 要改需要什麼 | 誰 |
|---|---|---|---|
| **各組互評** | `screens/Results.jsx` 的 `PEER_CARDS_INIT` 示範資料 | 先定規格（留言對象），再加資料表和 API | 全組討論 → 後端＋學生端前端 |
| ⚠️ **老師加減分、評語** | 成績單上「老師調整」固定顯示「0（尚未開放）」；結果裡的 `startedAt` 是空的 | migration 007（`competition.started_at`、`group_grade` 表），**先延後** | 後端 |
| 剩五分鐘提示、敏感字詞檢查 | 前端自己判斷 | 不用接，維持前端 | — |
| 預填的賽場代碼 `000000` | `StudentApp.jsx` 的 `TEST_ARENA_CODE`，跟假資料那場競賽一樣 | 正式上線前拿掉預填 | 學生端前端 |
| 練習模式（首頁、道場、課程、歷史紀錄等） | `StudentApp.jsx` 的 `COMPETITION_ONLY = true`，目前只開競賽 | 教學面後端 | 筠靈＋學生端前端 |

---

## 四、測試用的東西（正式上線前要拿掉）

### Demo 老師按鈕（學生端）

教師端賽場已經可以控制競賽，但學生端的（Demo）按鈕**還沒拿掉**，按了一樣會**真的改資料庫裡的競賽狀態**：

| 位置 | 按鈕 |
|---|---|
| 選擇組別（`screens/TeamForm.jsx`） | （Demo）老師開始競賽 → 進入賽場 |
| 賽場下方（`screens/Arena.jsx`） | 教師暫停／恢復、加時 +2 分鐘、開放解方階段、結束本場競賽；「教師推播提示」只加在自己畫面（真的提示請用教師端送） |

- 前端：`api/student.js` 的 `devCompetition()`
- 後端：`backend/Routes/dev.js`（只在開發環境開放，`NODE_ENV=production` 時不會有）
- 一個人測試時還滿方便的，要刪之前先跟大家確認

### 假資料（資料庫）

- `cd backend && npm run seed`：**不會清空資料庫**（2026-12-03 起）。只補齊示範老師 T001／T002、示範題目「供應鏈勞動爭議」、示範競賽 `000000`（沒有才建立），並**只重置 `000000` 這一場**，再放回 3 個假同學和示範的對話、4D 分數（假的分數，格式跟現在的累計制一樣）。其他人的題庫、競賽都不動。
- `cd backend && npm run reset -- 賽場代碼`：只把那一場重置回「等待開始」（學生、對話、答案、提示、4D 清掉，不放假同學），其他都不動。
- **最快**：學生端輸入代碼畫面下方的「（Demo）重置測試場 000000」，按一下就跟 `npm run reset -- 000000` 一樣（`POST /dev/reset-demo`，只能重置 `000000`；只在 `npm run dev` 時出現）
- 按了「結束」之後那場競賽就不能再開始，想重玩就 seed（`000000`）或 reset（其他場）；學生的通行碼會失效，重新輸入代碼加入就好。
- 兩個指令在 `NODE_ENV=production` 時都會拒絕執行。

資料庫裡**故意留著**一場已結束的測試競賽 RT6T59（id 34），不要刪。

---

## 五、已經註解掉的假資料（改接後端後用不到，先保留）

每一段上面都有 `⬇ 已改接後端…` 的說明；確定不用之後再刪，要恢復就拿掉 `//`。

| 檔案 | 註解掉的東西 | 改由誰決定 |
|---|---|---|
| `pages/student/data.js` | `MATCH_DURATION_SECONDS`（固定倒數） | 後端 `stage_ends_at` |
| | `ARENA_CASE` 的 `brief`、兩個階段的 `basicAnswers` | `GET /student/competition`、`/board` |
| | `matchBasicAnswer`、`isDuplicateInPublicBuzz`、`publicBuzzScore`、`submitArenaAnswer(s)` | `POST /student/answers` |
| | `generateArenaPoints`、`resolveArenaAIReply`（假 AI 列點） | `POST /student/messages` |
| | `unlockNextStage` | 後端 `current_stage` |
| | `freshArenaState`、`freshStageState`（假的搶答紀錄、「C 隊」） | `useArenaSync.js` |
| `screens/Arena.jsx` | 送訊息、送答案的示範版分支；「示範答對一格基本答案」按鈕；舊版的 Demo 教師按鈕 | 後端（前端拿不到還沒亮的答案，避免偷看） |
| `StudentApp.jsx` | 開新比賽時放假資料的那段 | `useArenaSync.js` |
| `screens/TeamForm.jsx` | 假同學陸續加入、每組 3 人上限（整段改寫，舊版在 git 紀錄裡） | `GET /student/groups`；每組不設上限 |

**還在用、沒有註解的示範資料**（`data.js`）：
- `DEMO_RANKING`、`DEMO_MY_4D`：排名揭曉、成績單在「沒接後端／還沒公布」時的示範畫面
- `DEMO_CLASS_ANSWERS`：沒有賽場資料時的全班答案地圖
- `DEMO_HINT_TEXT`／`pushHint`：Demo 按鈕的「教師推播提示」
- `ARENA_CASE.tag` 和兩個階段的名稱（結果頁、階段標題在用）、`textSimilarity`／`clusterPublicBuzz`（「全班的答案」把相似答案併成一框）

---

## 六、怎麼跑起來測

1. 後端：`cd backend && nvm use 22 && npm run dev`（AWS 過期就先 `aws login`）
2. 前端：另開一個終端機 `cd frontend && nvm use 22 && npm run dev`
3. **用教師端開一場**：前端網址 → Teacher → 登入 → 發起競賽，拿到賽場代碼 → 進入賽場監控
4. **學生加入**：另開分頁 → Student → 輸入代碼 → 名字 → 選組；想模擬好幾個學生就多開幾個分頁
5. 老師在監控畫面按開始、送提示、開放解方、結束；結束後看教師結果頁、按「確認評分」，學生看排名揭曉和成績單
6. 只想一個人快速測：用 seed 的代碼 `000000`，在學生端按（Demo）按鈕控制；`000000` 已經結束的話，先按輸入代碼畫面的「（Demo）重置測試場 000000」
7. 想再測一次同一場：`cd backend && npm run reset -- 賽場代碼`；`000000` 也可以用 `npm run seed` 還原

資料庫在雪梨，每次請求約半秒；資料庫閒置一陣子會睡著，第一次要等十幾秒（見 [db-todo.md](db-todo.md)）。
用真的 AI（`AI_MODE=nova`）時，每則訊息、每次送答案都會呼叫 AI（含背景的 4D 評分），會花錢。

---

## 七、接下來

已完成（2026-11-25 之後）：
- [x] 教師端控制競賽：開始／暫停／加時／開放階段／結束；教師即時監控（PR #120）
- [x] 教師提示：資料表＋API，學生端會跳出提示
- [x] 串真的 AI：AI 回覆、AI 判斷答案（PR #117）
- [x] 4D 每則訊息評分＋教師 4D API 改成看最新一組（PR #121）
- [x] 本場分數改由後端算（PR #122）
- [x] 結果頁 API（PR #123）和結果頁畫面、確認評分（PR #124）
- [x] 結果改回規格：老師按「確認評分」後學生才看得到（`PUBLISH_BEFORE_GRADING = false`，2026-12-09）
- [x] 賽場即時 4D 長條接後端（`GET /student/fourd`，2026-12-16）

還沒做：
- [ ] ⚠️ migration 007：`competition.started_at`、`group_grade`（老師加減分、評語）
- [ ] 各組互評：先定規格，再做資料表和 API
- [ ] 正式上線前：拿掉預填代碼 `000000`、學生端 Demo 按鈕、`dev.js`；刪掉第五節註解掉的假資料
