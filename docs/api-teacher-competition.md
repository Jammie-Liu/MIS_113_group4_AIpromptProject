# 教師端 API（競賽版）

這份文件定義改版後（只有競賽、沒有課程）教師端需要的 API，給教師端前端與後端在開發前先對好。
依據：資料庫 migration `backend/migrations/001`～`003`、`docs/system-flow.md` 八（教師新版首頁、題庫）、
教師端前端（`frontend/src/pages/teacher/`）。

> 狀態：**草稿（2026-12-02）**，待教師端前端（苡瑄）確認後定案。有不同意見請直接在這份文件上提出或修改。
> 舊的 [api-teacher.md](api-teacher.md) 是改版前（有課程）的版本，這份不取代它，要不要刪由原作者決定。
> 學生端的 API 在 [api-student.md](api-student.md)。

---

## 0. 通用約定

跟學生端相同的部分（路徑前綴 `/api/v1`、JSON、camelCase、數字 ID、ISO 8601 時間、錯誤格式）見 [api-student.md](api-student.md) 第 0 節。
教師端 API 都在 `/teacher` 底下。

### 登入與通行碼

- 註冊或登入成功後，後端回傳 **通行碼 `token`**；之後**除了註冊、登入以外的每一支 API**都要在 header 帶：

  ```
  Authorization: Bearer <token>
  ```

- 通行碼是後端用**一把密鑰**簽過名的「我是第幾號老師、幾點前有效」，**有效 7 天**，過期要重新登入。
  不用存進資料庫；學生的通行碼不能拿來呼叫教師端 API（反過來也是）。
  - 整個系統只有**一把**密鑰（像教務處的一顆印章，每個老師的通行證都蓋同一顆），老師再多也一樣
  - 密鑰放在後端 `.env` 的 `AUTH_SECRET`。**開發時不用設**：沒設就自動用程式裡的開發用密鑰（終端機會提醒），
    組員的 `.env` 不用改；**正式上線**（`NODE_ENV=production`）沒設就拒絕啟動
  - 前端、組員都碰不到密鑰；要測教師端，直接用假資料裡的 **T001**（張欣綠）、**T002**（王大明）登入，或自己註冊一個
- 沒帶、過期、或簽名不對 → `401 INVALID_TOKEN`，前端回到登入頁。
- ⚠️ **目前沒有密碼**（`system-flow.md`：密碼先不做），知道 ID 就能登入，只適合開發測試。之後加密碼只要改登入那一步，通行碼不用動。

### 權限

- 題目：自己的可以看、改；別人**公開**的只能看（要改就「改編」，2.5.5）；別人私人的看不到（回 404）。
- 競賽：只能看、操作**自己發起**的競賽（別人的回 404）。

### 即時更新

監控台先用「每 2 秒問一次」（同學生端），之後有需要再改成伺服器推送。

---

## 1. 帳號

### 1.1 註冊

`POST /teacher/register`　（不用帶通行碼）

送：

```json
{ "loginId": "T001", "name": "張欣綠" }
```

| 欄位 | 規則 | 錯誤 |
|---|---|---|
| `loginId` | 3～20 個英文字母或數字；**不分大小寫**（一律存成大寫，`t001` 跟 `T001` 是同一個） | `400 VALIDATION_ERROR`、已經有人用 → `409 LOGIN_ID_TAKEN` |
| `name` | 去掉前後空白後 1～50 字 | `400 VALIDATION_ERROR` |

回 `201`：

```json
{
  "teacher": { "teacherId": 1, "loginId": "T001", "name": "張欣綠" },
  "token": "eyJ…（簽過名的通行碼）"
}
```

資料表：新增一筆 `professor`

### 1.2 登入

`POST /teacher/login`　（不用帶通行碼）

送：`{ "loginId": "t001" }`（不分大小寫）

回 `200`：格式同註冊。找不到這個 ID → `401 INVALID_LOGIN`

### 1.3 我的資料

`GET /teacher/me` → `{ "teacherId": 1, "loginId": "T001", "name": "張欣綠" }`

### 1.4 改姓名

`PATCH /teacher/me`，送 `{ "name": "張欣綠" }`，回 `200` 同 1.3。ID 不能改。

---

## 2. 題庫（題目）

一份題庫＝一個 `issue`（標題＋內容描述），底下固定兩題：原因（stage 1）、解方（stage 2），各自有一組基本答案。
**新增題目時後端會自動建好這兩題**，前端不用管 `question`。

### 2.1 題庫列表

`GET /teacher/issues?scope=mine`（我的題庫）或 `?scope=shared`（共享題庫：別的老師設成公開的）

可選：`&labels=供應鏈,企業倫理`（有其中**任一個**標籤就列出）

回 `200`：

```json
{
  "issues": [
    {
      "issueId": 1,
      "topic": "供應鏈勞動爭議",
      "content": "「安心生活」是台灣中大型電商平台……",
      "labels": ["供應鏈", "企業倫理"],
      "publicity": true,
      "owner": { "teacherId": 2, "name": "王大明" },
      "sourceIssueId": null,
      "competitionCount": 3,
      "avgScore": null
    }
  ]
}
```

| 欄位 | 說明 |
|---|---|
| `publicity` | `true`＝公開、`false`＝私人 |
| `sourceIssueId` | 改編自哪一份；原創＝`null` |
| `competitionCount` | 用這份題庫比過幾場（排序「比賽場數多 → 少」用） |
| `avgScore` | 平均分數（全班 4D 平均，滿分 100）；**要等 4D 評分接上資料庫才算得出來，第一版一律 `null`** |

排序由前端自己做（資料不多）。「最近更新」「最新建立」排序需要資料庫加時間欄位，見第 6 節。

資料表：`issue`、`issue_label`、`label`、`professor`、`competition`（算場數）

### 2.2 題目詳情

`GET /teacher/issues/:issueId`

回 `200`：列表的欄位，再加上兩個階段的基本答案（老師看得到全部內容）：

```json
{
  "issueId": 1,
  "topic": "供應鏈勞動爭議",
  "content": "……",
  "labels": ["供應鏈", "企業倫理"],
  "publicity": true,
  "owner": { "teacherId": 2, "name": "王大明" },
  "sourceIssueId": null,
  "competitionCount": 3,
  "avgScore": null,
  "isMine": false,
  "baselineStatus": "ready",
  "stages": [
    { "stage": 1, "type": "原因", "basicAnswers": [ { "basicAnswerId": 1, "content": "供應商為壓低成本而讓員工超時工作" } ] },
    { "stage": 2, "type": "解方", "basicAnswers": [ { "basicAnswerId": 7, "content": "提出立即更換供應商方案" } ] }
  ]
}
```

- `baselineStatus`：基本答案的產生狀態，`generating`（AI 產生中）、`ready`（好了）、`failed`（失敗，可以按重新產生，見 2.5）

錯誤：不存在或是別人的私人題目 → `404 ISSUE_NOT_FOUND`

### 2.3 新增題目

`POST /teacher/issues`

送：

```json
{
  "topic": "供應鏈勞動爭議",
  "content": "……",
  "labels": ["供應鏈", "企業倫理"],
  "publicity": false
}
```

| 欄位 | 規則 |
|---|---|
| `topic` | 1～100 字 |
| `content` | 1～5000 字 |
| `labels` | 可以不填；每個 1～20 字，最多 10 個；沒看過的標籤自動新增 |
| `publicity` | 可以不填，預設 `false`（私人） |

**基本答案一律由 AI 產生，老師不用填**（2026-12-02 決定）：

1. 後端建好 `issue`、兩筆 `question`（原因、解方）、標籤，**馬上回 `201`**（格式同 2.2，`baselineStatus` 是 `generating`、`stages` 的 `basicAnswers` 是空的）
2. 後端在背景呼叫 AI（`backend/Services/ai/baseline.js` 的 `generateBaseline`）產生原因、解方的基本答案，存進 `basic_ans`，
   完成後 `baselineStatus` 變 `ready`；失敗變 `failed`
3. 前端每 2～3 秒問一次 2.2，看到 `ready` 就顯示基本答案（產生時間：假 AI 幾乎馬上好；真的 AI 要問 4 次，可能要幾十秒）

> 為什麼不等 AI 做完才回：真的 AI 要等很久，請求太久會被瀏覽器或部署的主機切斷。
> 開發時 `AI_MODE` 預設是 `mock`（假 AI，不花錢、不用連 AWS），會產生假的基本答案。

資料表：新增 `issue`、兩筆 `question`、`label`／`issue_label`；AI 做完後新增 `basic_ans`

### 2.4 修改題目

`PATCH /teacher/issues/:issueId`，送要改的欄位（`topic`、`content`、`labels`、`publicity` 任選），回 `200` 同 2.2。

- 只能改自己的 → 別人的回 `403 NOT_OWNER`
- `labels` 是**整組換掉**（送 `[]` 就是清空）

### 2.5 基本答案：修改／刪除／重新產生

基本答案由 AI 產生（2.3），老師可以修正：

| 方法 | 路徑 | 送 | 說明 |
|---|---|---|---|
| PATCH | `/teacher/basic-answers/:basicAnswerId` | `{ "content": "…" }` | 改內容（1～500 字），回 `200` `{ basicAnswerId, stage, content }` |
| DELETE | `/teacher/basic-answers/:basicAnswerId` | — | 刪掉，回 `204` |
| POST | `/teacher/issues/:issueId/regenerate-basic-answers` | — | 整組重新產生（例如改了題目內容、或上次 `failed`），回 `202`，之後跟 2.3 一樣看 `baselineStatus` |

- 只能改自己題目的 → `403 NOT_OWNER`
- 已經有學生答到這一格（`stu_ans` 有用到）就**不能刪、不能改** → `409 BASIC_ANSWER_IN_USE`（不然比過的成績會對不上）
- 題目已經被拿去發起過競賽，就**不能重新產生** → `409 ISSUE_IN_USE`；要大改請改編成新的一份（第二批）
- 正在產生中再按重新產生 → `409 BASELINE_GENERATING`

### 2.5.5 改編題庫

`POST /teacher/issues/:issueId/fork`

把別的老師**公開**的題庫複製一份成「我的改編版本」，**原本那份不會被改到**（`docs/system-flow.md` 八）。
也可以用在自己的題庫：前端從版本紀錄的舊版「另存一份」就是用這支。

送：改編後的內容（前端「改編成我的版本」表單填好的）

```json
{ "topic": "供應鏈勞動爭議（加入通路商觀點）", "content": "……", "labels": ["供應鏈"], "publicity": true }
```

欄位規則同 2.3；`publicity` 不送預設 `true`（公開）。

做的事：

1. 新增一份題目，出題老師是自己，`sourceIssueId` 填原本那份
2. **基本答案從原本那份複製過來**（原本那份還沒產生好的話，改由 AI 重新產生，看 `baselineStatus`）
3. 改編的版本還沒拿去比過，所以內容改很多的話，可以按 2.5 的「整組重新產生」

回 `201`：同 2.2 的格式。

| 錯誤 | 什麼時候 |
|---|---|
| `404 ISSUE_NOT_FOUND` | 原本那份不存在，或是別人的私人題目 |

列表和詳情（2.1、2.2）多一個 `source`：改編自哪一份，`{ "issueId": 1, "topic": "供應鏈勞動爭議", "ownerName": "王大明" }`；原創的是 `null`。

### 2.5.6 版本紀錄

`GET /teacher/issues/:issueId/versions`

回 `200`：這份題庫的版本，**新的在前**。列表和詳情（2.1、2.2）另外有 `versionCount`（筆數）。

```json
{
  "versions": [
    {
      "versionId": 21, "kind": "contrib",
      "editor": { "teacherId": 1, "name": "張欣綠" }, "fromIssueId": 40,
      "topic": "……", "content": "……", "labels": ["供應鏈"], "publicity": true,
      "savedAt": "2026-12-16T14:00:00Z"
    }
  ]
}
```

| `kind` | 什麼時候記 |
|---|---|
| `create` | 新增題庫（2.3） |
| `edit` | 修改題庫（2.4），每存檔一次一筆 |
| `fork` | 改編別人的題庫（2.5.5），記在改編的那份 |
| `contrib` | 別人的改編版本存檔時是**公開**的，記在**原本那份**；`fromIssueId`＝改編的那份（其他種類是 `null`） |

- 內容是存檔當下的快照，跟題庫存檔在同一個交易；改基本答案不算一版
- 自己的題庫看得到全部版本；別人的公開題庫只看得到**存檔當下是公開**的版本（私人時的草稿不給看），`versionCount` 也照這個算
- 看不到的題目 → `404 ISSUE_NOT_FOUND`

資料表：`issue_version`（migration 007）、`professor`

### 2.6 所有標籤

`GET /teacher/labels` → `{ "labels": ["企業倫理", "供應鏈"] }`（篩選器用，只列出自己看得到的題目上有的標籤）

---

## 3. 競賽

### 3.1 發起競賽

`POST /teacher/competitions`

送：

```json
{ "issueId": 1, "groupCount": 4, "stuNum": 12, "stageMinutes": 10 }
```

| 欄位 | 規則 | 對應資料庫 |
|---|---|---|
| `issueId` | 自己的、或別人公開的題目；**基本答案要產生好了**（`baselineStatus` 是 `ready`），原因、解方都至少要有 1 格 | `issue_id` |
| `groupCount` | 組別數，2～12 | `grp_num` |
| `stuNum` | 應到人數（跟實際加入人數比對缺席），1～200 | `stu_num` |
| `stageMinutes` | 每個階段幾分鐘，1～60 | `time` |

> ⚠️ 跟教師端前端目前的「發起競賽」表單不同：前端填的是「組別數、每組上限人數、回合數、每回合時間」。
> 照資料庫的設計（固定兩個階段、每組不設上限），表單要改成「組別數、應到人數、每階段分鐘數」（2026-12-02 決定）。

回 `201`：同 3.3 的一筆競賽。後端產生 6 碼賽場代碼（英文大寫＋數字、不重複），狀態是 `waiting`。

錯誤：題目不存在／看不到 → `404 ISSUE_NOT_FOUND`；基本答案還沒好或不齊 → `409 ISSUE_INCOMPLETE`

### 3.2 競賽列表

`GET /teacher/competitions?status=active`（進行中：`waiting`、`running`、`paused`）或 `?status=history`（已結束：`ended`）

回 `200`：`{ "competitions": [ …（3.3 的格式）… ] }`，新的在前面

### 3.3 競賽詳情

`GET /teacher/competitions/:competitionId`

```json
{
  "competitionId": 3,
  "code": "A1B2C3",
  "issue": { "issueId": 1, "topic": "供應鏈勞動爭議" },
  "groupCount": 4,
  "stuNum": 12,
  "joinedCount": 9,
  "stageMinutes": 10,
  "currentStage": 1,
  "status": "running",
  "stageEndsAt": "2026-12-02T08:40:00Z",
  "remainingSec": null,
  "serverTime": "2026-12-02T08:33:00Z"
}
```

倒數欄位的意思跟學生端一樣（[api-student.md](api-student.md) 第 4 節）。錯誤：不是自己的 → `404 COMPETITION_NOT_FOUND`

### 3.4 控制競賽（開始／暫停／繼續／加時／開放解方／結束）

`POST /teacher/competitions/:competitionId/<動作>`，回 `200` 同 3.3。

| 動作 | 什麼時候可以按 | 做什麼 |
|---|---|---|
| `start` | `waiting` | 開放階段一（原因），開始倒數 |
| `pause` | `running` | 暫停，記下還剩幾秒 |
| `resume` | `paused` | 用剩下的秒數繼續倒數 |
| `extend` | `running`、`paused` | 加時，送 `{ "minutes": 2 }`（1～30，不送預設 2） |
| `next-stage` | 階段一的 `running`、`paused` | 開放階段二（解方），重新計時 |
| `end` | 還沒結束的 | 結束（學生端跳到結果） |

狀態不對（例如還沒開始就按暫停）→ `409 INVALID_STATE`。
欄位怎麼變見 `backend/migrations/003` 的註解。**寫好之後，學生端的 Demo 老師按鈕和 `backend/Routes/dev.js` 就可以拿掉。**

### 3.5 監控台

`GET /teacher/competitions/:competitionId/monitor`（每 2 秒問一次）

```json
{
  "competition": { "…": "同 3.3" },
  "basicAnswers": {
    "1": [ { "index": 0, "basicAnswerId": 1, "content": "供應商為壓低成本而讓員工超時工作" } ],
    "2": [ { "index": 0, "basicAnswerId": 7, "content": "提出立即更換供應商方案" } ]
  },
  "groups": [
    {
      "groupId": 1,
      "members": [ { "studentId": 12, "name": "王小明", "messageCount": 6, "answerCount": 3 } ],
      "revealed": { "1": [0, 2], "2": [] },
      "score": 2.5
    }
  ],
  "ungrouped": [ { "studentId": 15, "name": "林小美" } ],
  "publicAnswers": {
    "1": [ { "answerId": 201, "groupId": 3, "studentName": "陳大文", "content": "媒體報導讓問題被放大", "score": 1, "time": "…" } ],
    "2": []
  }
}
```

| 欄位 | 說明 |
|---|---|
| `basicAnswers` | 兩個階段的答案板（老師看得到全部內容） |
| `groups[].revealed` | 這組在每個階段亮了哪幾格（`index` 對到 `basicAnswers`） |
| `groups[].score` | 這組目前的總分（`stu_ans.score` 加總） |
| `members[].messageCount`／`answerCount` | 跟 AI 講了幾句、送了幾個答案（看誰卡住） |
| `ungrouped` | 已經加入、還沒選組的學生 |
| `publicAnswers` | 公開搶答區（同學生端第 8 節） |

資料表：`competition`、`basic_ans`、`student`、`message`（算數量）、`stu_ans`

### 3.6 全班的 4D 能力（小組＋個人）

`GET /teacher/competitions/:competitionId/fourd`

4D 評分方式（2026-12-03 決定）：**學生每問 AI 一次就評一次**（送出答案也評一次，看盡-4），在背景做（`backend/Services/fourDService.js`）。
每次評分寫一組 D1～D4 到 `score_4d`；AI 層算好的是「**到目前為止的回合分數**」（migration 006）。

| 代號 | 維度 | 滿分 |
|---|---|---|
| `D1` | 委託 | 25 |
| `D2` | 描述 | 25 |
| `D3` | 辨識 | 25 |
| `D4` | 盡責 | 25 |
| `total` | 四個加總 | 100 |

算法（2026-12-09 改：原本是取平均，006 之後改成取最新）：

- **個人、每個階段**：這個學生這個階段**最新的一組**分數（比賽中＝目前分數；階段結束後＝這回合的分數），**不用再平均**
- **個人整場（`overall`）**：原因、解方兩個階段的平均（只算有分數的階段）
- **小組**：組員個人分數的平均（只算有分數的組員）
- **全班**：所有有分數的學生的平均，另外給每個維度的最高、最低
- 還沒被評過的學生、階段：分數是 `null`
- 分數四捨五入到小數 2 位

回 `200`：

```json
{
  "class": {
    "studentCount": 9,
    "overall": { "D1": 15.2, "D2": 18.5, "D3": 12.0, "D4": 20.1, "total": 65.8 },
    "min": { "D1": 8.0, "D2": 10.5, "D3": 5.0, "D4": 15.0, "total": 41.5 },
    "max": { "D1": 22.0, "D2": 24.0, "D3": 19.5, "D4": 25.0, "total": 88.0 }
  },
  "groups": [
    {
      "groupId": 1,
      "memberCount": 3,
      "overall": { "D1": 16.0, "D2": 19.0, "D3": 13.5, "D4": 21.0, "total": 69.5 },
      "stages": { "1": { "…": "同上格式" }, "2": { "…": "同上格式" } }
    }
  ],
  "students": [
    {
      "studentId": 12,
      "name": "王小明",
      "groupId": 1,
      "scoredMessages": 4,
      "overall": { "D1": 16.0, "D2": 19.0, "D3": 13.5, "D4": 21.0, "total": 69.5 },
      "stages": { "1": { "D1": 15.0, "…": "…" }, "2": null }
    }
  ]
}
```

| 欄位 | 說明 |
|---|---|
| `scoredMessages` | 這個學生被評過幾次（問 AI 的訊息＋送出答案，兩個階段加起來） |
| `groups[]` | 照組別數列出每一組（沒人、沒分數的組，分數是 `null`）；還沒選組的學生不算進任何一組，但會出現在 `students`、算進全班 |

> 4D 評分要等 AI 接進「學生送訊息」才會有真的資料；在那之前 `score_4d` 是空的，分數都是 `null`。
> 假資料（`npm run seed`）會放一些示範分數，方便前端先串畫面。

資料表：`score_4d`、`message`、`question`、`student`

### 3.7 教師推播提示

老師在比賽中傳提示給**全班**或**某一組**，學生端會跳出「老師傳來提示」的視窗（學生端拿提示見 [api-student.md](api-student.md) 第 8.5 節）。

#### 送出提示

`POST /teacher/competitions/:competitionId/hints`

送（`groupId` 是 `null` 或不送＝全班）：

```json
{ "content": "試試看從供應商窗口的角度問 AI", "groupId": 2 }
```

| 規則 | 錯誤 |
|---|---|
| `content` 1～500 字 | `400 VALIDATION_ERROR` |
| `groupId` 是 `null`，或 1～組別數的整數 | `400 GROUP_OUT_OF_RANGE` |
| 競賽還沒結束（`waiting`、`running`、`paused` 都可以送） | `409 INVALID_STATE` |

回 `201`：`{ "hintId": 5, "groupId": 2, "content": "…", "time": "2026-12-03T08:35:00Z" }`

#### 已送出的提示

`GET /teacher/competitions/:competitionId/hints` → `{ "hints": [ …（同上格式），依時間由舊到新 ] }`

資料表：`hint`（migration 004）

### 3.8 結果、老師評分、確認評分

規則見 `docs/scoring-design.md` 七、八（2026-12-09 寫成 API）：

| | 解方排名 | 4D 排名 |
|---|---|---|
| AI 分數 | 這組的作答總分（兩個階段 `stu_ans.score` 加總） | 這組兩個階段的組 4D 平均（組 4D＝組員個人 4D 總分的平均，個人每階段取最新一組，見 3.6） |
| 老師調整 | ±10 | ±10 |
| 最終分數 | AI 分數＋調整 | AI 分數＋調整 |

- 名次：分數高的在前；同分同名次（1、2、2、4）；沒人的組不排名
- 老師的調整、評語**一改就自動存成草稿**；**確認評分**之後才公布給學生，之後不能再改
- 只能在競賽**結束後**（`status = ended`）調整、確認
- ⚠️ **migration 007 還沒做（2026-12-09 決定先不做）**，所以目前：
  - **沒有「調整某一組」**（下面的 `PUT …/grades/:groupId` 先不實作），`adjust` 一律是 0、`final`＝`ai`、`comment` 一律是 `null`
  - 「確認評分」可以用（只記 `graded_at`，004 就有這個欄位）
  - 競賽列表的 `startedAt` 一律是 `null`（比賽時長顯示「—」）
  - 007 做了之後再補：`competition.started_at`、新表 `group_grade`（見第 6 節）

#### 結果頁（老師看）

`GET /teacher/competitions/:competitionId/results`

```json
{
  "competition": { "…": "同 3.3，多 gradedAt（確認評分的時間，還沒確認＝null）" },
  "published": false,
  "groups": [
    {
      "groupId": 1,
      "members": [ { "studentId": 12, "name": "王小明" } ],
      "revealed": { "1": 3, "2": 1 },
      "publicCount": { "1": 2, "2": 0 },
      "solution": { "ai": 4.5, "adjust": 1, "final": 5.5, "rank": 1 },
      "fourd":    { "ai": 62.4, "adjust": 0, "final": 62.4, "rank": 2 },
      "comment": "原因找得很完整"
    }
  ],
  "fourdClass": { "…": "同 3.6 的 class" }
}
```

| 欄位 | 說明 |
|---|---|
| `revealed` | 每個階段答出幾格基本答案 |
| `publicCount` | 每個階段搶答成功幾則 |
| `solution` ／ `fourd` | `ai`＝AI 分數、`adjust`＝老師調整、`final`＝最終分數、`rank`＝名次（用 `final` 排）；組裡沒有人時是 `null` |
| `comment` | 老師評語，沒寫＝`null` |

個人 4D、每一組的組員 4D 細節用 3.6。

#### 調整某一組（自動存草稿）　⚠️ 等 migration 007，還沒實作

`PUT /teacher/competitions/:competitionId/grades/:groupId`

送（三個都可以只送要改的）：`{ "solutionAdjust": 1, "fourdAdjust": -2.5, "comment": "原因找得很完整" }`

| 規則 | 錯誤 |
|---|---|
| `solutionAdjust`、`fourdAdjust` 是 -10～10 的數字（小數最多兩位） | `400 VALIDATION_ERROR` |
| `comment` 0～500 字，送空字串＝清掉 | `400 VALIDATION_ERROR` |
| 競賽已經結束、還沒確認評分 | 沒結束 `409 NOT_ENDED`、已確認 `409 ALREADY_GRADED` |
| 組別 1～組別數 | `400 GROUP_OUT_OF_RANGE` |

回 `200`：這一組（同上面 `groups[]` 的一筆）

#### 確認評分（公布結果）

`POST /teacher/competitions/:competitionId/confirm-grading` → 回 `200`，格式同「結果頁」，`published: true`

- 記下 `competition.graded_at`；之後學生就看得到結果（[api-student.md](api-student.md) 8.6），老師不能再調整
- 沒調整的組維持 AI 分數
- 錯誤：沒結束 `409 NOT_ENDED`、已確認過 `409 ALREADY_GRADED`

#### 競賽列表多三個值（歷史紀錄用）

3.2 的每一筆多：

| 欄位 | 說明 |
|---|---|
| `startedAt` | 老師按「開始競賽」的時間；⚠️ 要等 migration 007（`competition.started_at`），目前一律 `null` |
| `avgAnswerScore` | 參賽者作答平均分數：每個學生 `stu_ans.score` 加總的平均；沒人作答＝`null` |
| `avg4dScore` | 參賽者的平均 4D 總分（同 3.6 全班 `overall.total`）；沒有分數＝`null`。只有 `status=history` 會算，`active` 一律 `null`（首頁不顯示，免得變慢） |

比賽時長＝`endedAt − startedAt`，前端自己算。

---

## 4. 錯誤碼

學生端共用的（`VALIDATION_ERROR`、`INVALID_TOKEN`、`INTERNAL_ERROR`）見 [api-student.md](api-student.md) 第 9 節。教師端另外有：

| HTTP | code | 什麼時候 |
|---|---|---|
| 401 | `INVALID_LOGIN` | 登入的 ID 不存在 |
| 403 | `NOT_OWNER` | 想改別人的題目／基本答案 |
| 404 | `ISSUE_NOT_FOUND` | 題目不存在，或是別人的私人題目 |
| 404 | `COMPETITION_NOT_FOUND` | 競賽不存在，或不是自己發起的 |
| 404 | `BASIC_ANSWER_NOT_FOUND` | 基本答案不存在 |
| 409 | `LOGIN_ID_TAKEN` | 註冊的 ID 已經有人用 |
| 409 | `BASIC_ANSWER_IN_USE` | 已經有學生答到這一格，不能改、不能刪 |
| 409 | `ISSUE_IN_USE` | 題目已經發起過競賽，不能重新產生基本答案 |
| 409 | `BASELINE_GENERATING` | 基本答案正在產生中 |
| 409 | `ISSUE_INCOMPLETE` | 發起競賽時，基本答案還沒產生好，或原因、解方有一個沒有 |
| 409 | `INVALID_STATE` | 競賽目前的狀態不能做這個動作 |
| 409 | `NOT_ENDED` | 競賽還沒結束，不能調整或確認評分 |
| 409 | `ALREADY_GRADED` | 已經確認評分（公布）了，不能再改 |

---

## 5. 第二批（這份還沒定義）

- 結果頁、確認評分：已定義（3.8）
- **題庫版本紀錄**（`system-flow.md` 八）：已經做了（2.5.6）；改編也做了（2.5.5）
- **平均分數 `avgScore`**：要等 4D 評分接上資料庫
- **密碼**

## 6. 會需要的資料庫改動

- 004 已經做了：`issue` 的 `created_at`、`updated_at`、`baseline_status`；`competition` 的 `created_at`、`ended_at`、`graded_at`；`hint`；`stu_ans.reason`
- **3.8 需要（待確認後寫成 007；2026-12-09 決定先不做，結果頁先用 AI 分數）**：
  - `competition` 加 `started_at`（老師按「開始競賽」的時間，比賽時長用）
  - 新表 `group_grade`：老師對每一組的調整與評語（`com_id`、`group_id`、`solution_adjust`、`fourd_adjust`、`comment`、`updated_at`）

`loginId` 不分大小寫用程式處理（一律存大寫），**不用改資料庫**。
