# 修改紀錄（給人也給 AI 看）

這份檔案記錄每次對這個 repo 做的重大修改。目的是讓組員（不論是自己看，還是丟給
自己的 AI 助理／Claude／ChatGPT 看）都能在不用重新翻整個 git log 的情況下，
快速知道：**目前專案進度到哪、上一個人改了什麼、接下來還缺什麼**。

## 給 AI 助理的使用說明

如果你是被組員叫來處理這個專案的 AI：
1. 先讀這份檔案最上面（最新）的紀錄，了解目前狀態與「待辦事項」。
2. 再讀 [architecture.md](architecture.md) 了解整體規劃的資料夾結構。
3. 動手改動之後，**請在這份檔案最上面新增一則紀錄**（格式見下方「紀錄格式」），
   不要覆蓋或刪除舊紀錄。
4. 如果你的改動讓某一則舊紀錄的「待辦事項」變成已完成，可以在新紀錄裡註明
   「已完成上一則的 XXX」，但不要回頭去改舊紀錄本身。

## 紀錄格式

新增紀錄時，複製以下格式貼在最上面（「## 修改紀錄」標題下方、最新的一則之上）：

```
### YYYY-MM-DD · 你的名字/帳號
**做了什麼：**
- ...

**為什麼：**
- ...

**怎麼跑起來 / 怎麼驗證：**
- ...

**還沒做完 / 下一步：**
- ...
```



## 修改紀錄

### 2026-12-10｜苡瑄（Claude Code 協助）｜淺色版面只套在賽場作答畫面；淺色版按鈕改平的

- `pages/student/StudentApp.jsx`：`data-tone="light"` 只在 `screen === 'arena-student'`（賽場作答畫面）時加；賽場代碼、選組、排名揭曉、結果頁回到原本的深色。
- `pages/student/arena-light.css`：按鈕在深色版有往下的厚度（下緣陰影），在白底上看起來像歪掉，淺色版改成平的（沒有下緣陰影，按下去只往下 1px）；淡色按鈕改白底淡灰框。
- `docs/system-flow.md`：淺色版面的範圍改成只有賽場作答畫面（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的學生端後端回應：賽場代碼頁是深色、按鈕正常；進賽場後是淺色，「繼續第二階段」按鈕是平的；`npx vite build` 通過。

### 2026-12-10｜苡瑄（Claude Code 協助）｜學生端 4D 卡改成監控台的樣子

- `pages/student/components/My4DCard.jsx` 重寫：照教師端監控台的 4D 卡片（`teacher/components/LiveFourD.jsx`）——右上角總分（滿分 100）、委託／描述／辨識／盡責四條長條（各滿分 25），分數最低的那條黃色＋「待加強：○○」標籤；每條長條下面直接接那個維度的評語。賽場「我的 4D」和結果頁成績單共用。
- `screens/Arena.jsx`：「我的 4D」視窗拿掉副標「競賽中的即時評分，跟 AI 對話越多越準」（沒有副標的視窗就不顯示那一行）。
- `student.css`：新的 `stu-4dc-*` 樣式（用色票變數，深色、淺色版都適用），刪掉舊的 4D 評語樣式；排名揭曉畫面的 4D 小卡（`stu-my4d`）沒動。
- `docs/system-flow.md`：更新 4D 卡的說明（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的學生端後端回應：「我的 4D」沒有副標、沒評分時顯示「還沒有評分」；結果頁 4D 卡總分 65.8 / 100、辨識 12.3 最低標黃色＋待加強、每條下面有評語；`npx vite build` 通過。

### 2026-12-10｜苡瑄（Claude Code 協助）｜合併 main 和淺色版面進 stuFE_1

- 合併最新的 main（基本答案改 0 分、拿掉 AI 候選答案列點、基本答案面向分大方向）：只有 `docs/CHANGELOG.md` 衝突，兩邊都保留。main 的決定跟上一筆「基本答案直接顯示」一致。
- 合併 `layoutFE_1` 的淺色版面（`arena-light.css`、`ARENA_LIGHT = true`）：只有 `docs/CHANGELOG.md` 衝突，兩邊都保留；首頁的白底試做在那條分支上已經撤回，不會帶進來。
- `arena-light.css`：補個人 4D 卡在淺色版的樣式（淡灰框、長條底色改淺灰，不然白底上看不到）。
- `docs/system-flow.md`：補淺色版面、基本答案全部顯示的說明（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的學生端後端回應，淺色版下：左欄 4 格基本答案內容全部顯示、答中的那格亮起來；切到第二階段跳出小成績單、第二階段的答案板換成解方；結果頁 4D 排名、老師評語、4D 評語都正常；`npx vite build` 通過。

### 2026-12-10｜苡瑄（Claude Code 協助）｜學生賽場：基本答案內容全部直接顯示，讓學生自己避開

- 配合 main 的決定（`docs/scoring-design.md`：基本答案顯示給學生看、答到 0 分），左欄基本答案板改成**每一格的內容都直接顯示**，不用答中才看得到；這組答中的格子亮起來（黃框＋亮圓圈）。
- `backend/Controllers/studentController.js` 的 `getBoard`：還沒亮的格子也回傳 `content`（原本不回，避免偷看答案）。`docs/api-student.md` 第 7 節同步更新。**這是競賽後端和介面約定，PR 時請芷琳 review**。
- `pages/student/useArenaSync.js`：多存 `boardTexts`（每個階段所有基本答案的內容）；原本的 `basicLists`（只有答中的才有內容）不變，「全班的答案」地圖照舊只顯示答中的。
- `screens/Arena.jsx`：左欄用 `boardTexts` 顯示內容。
- 驗證：`npx vite build` 通過、`node --check` 後端檔案通過；畫面在下一筆（合併 main 和淺色版面之後）一起驗證。

### 2026-12-10｜苡瑄（Claude Code 協助）｜學生端：代碼轉大寫、第一階段小成績單、我的 4D、成績單加 4D 評語、左欄改成基本答案板

1. **賽場代碼**（`StudentApp.jsx`）：拿掉預設的 000000，輸入框一開始是空的；打小寫自動轉成大寫（送出去的也是大寫）；按 Enter 改用 `isSubmitEnter`（輸入法選字不會誤送）。
2. **第一階段小成績單**（`useArenaSync.js`、`screens/Arena.jsx`）：同步時偵測到老師從第一階段開放到第二階段，就存一份 `stageReport`（個人得分、這組得分、基本答案答中幾格、搶答成功幾則），作答區中間跳出視窗，按「繼續第二階段」關掉。另外 state 多存 `myPersonalScore`（後端 `scores.mine`）。
3. **競賽中的個人 4D**：上方選單列加第四顆「我的 4D」，打開顯示個人 4D 卡（新元件 `components/My4DCard.jsx`）。⚠️ **只做了前端**：後端還沒有給學生讀即時 4D 的 API，`arenaState.my4D` 目前一律是 `null`，畫面顯示「還沒有 4D 評分」；等競賽後端（芷琳）加好 API（例如 `GET /student/fourd`，格式跟 `/student/results` 的 `my4D` 一樣）再接。
4. **結果頁成績單**（`screens/Results.jsx`）：排名下面加「4D 排名＋老師評語」和「你的 4D 能力指標與評語」（每個維度一句評語），用 `/student/results` 原本就有的 `rankings.fourd`、`teacherComment`、`my4D`；沒有後端資料時用示範資料。
5. **左欄改成基本答案板**（`screens/Arena.jsx`）：拿掉 AI 列點、勾選框、全選和刪除，改成一格一列顯示這組的基本答案（答中的亮起來＋內容，沒答中的寫「還沒答中」），標題旁顯示「答中 x / 總格數」；送答案只剩自己打字。相關的候選清單程式（`checked`、`candidateList`、`removeCandidateText` 的使用）一起刪掉。
- `student.css`：新增基本答案板、小成績單、4D 評語、結果頁 4D 區塊的樣式。
- `docs/system-flow.md`：更新賽場代碼、選單列、中欄、第一階段小成績單、結果頁成績單的說明（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的學生端後端回應：打 `abc123` 送出去是 `ABC123`、輸入框一開始是空的；左欄顯示 4 格中答中 2 格的內容；「我的 4D」顯示還沒有評分；把階段改成 2 跳出小成績單（個人 2、組 3、答中 2/4、搶答 1 則），按繼續關掉；比賽結束後成績單顯示 4D 排名第 2 名、老師評語和四個維度的評語；`npx vite build` 通過。

### 2026-12-10｜苡瑄（Claude Code 協助）｜（layoutFE_1 試做）學生端競賽畫面改成淺色調

- 先把 stuFE_1 最新的改動合併進 layoutFE_1（只有 `docs/CHANGELOG.md` 衝突，兩邊都保留）。
- 新增 `pages/student/arena-light.css`：淺灰底、白色方框（淡灰框＋很淡的陰影，標題列下面一條分隔線）、白色上方選單列，主色改深青綠（送出答案、送出鍵、自己的對話泡泡），倒數計時改深色字不發光，拿掉深色版的格線和動態背景（方塊、泡泡）；全班的答案的方框、賽場代碼頁、暫停視窗、彈出視窗也一起改淺色。
- `pages/student/StudentApp.jsx`：加 `ARENA_LIGHT = true`，`.stu-root` 多一個 `data-tone="light"` 套上淺色版；改成 `false` 就回到原本的深色，不用刪檔案。
- 驗證：preview 用假的學生端後端回應看賽場代碼頁、賽場（AI 列點、對話、全班的答案視窗）都是淺色、字看得清楚；`npx vite build` 通過。

### 2026-12-09｜苡瑄（Claude Code 協助）｜撤回首頁白色背景和淺藍按鈕（layoutFE_1 分支）

- 用 `git revert` 撤回這條分支上的兩個首頁試做（白色背景 `c973f4b`、淺藍按鈕 `31ded81`）：`pages/landing/HeroBackground.jsx`、`landing.css` 回到試做前的深色版本，跟 `stuFE_1` 一樣。
- 那兩則試做的紀錄保留在下面，沒有刪。
- 驗證：首頁兩個檔案跟試做前完全相同（`git diff` 沒有差異）。

### 2026-12-09｜苡瑄（Claude Code 協助）｜首頁按鈕改淺藍（試做，layoutFE_1 分支）

- `pages/landing/landing.css`：Teacher／Student 按鈕從亮青色改成淺藍（`#9DD3FF`），按鈕下緣的厚度改深一階的藍（`#5A9FDB`）保留立體感；按下時的紫色光暈和回彈動畫不變。這兩個變數只有首頁按鈕用，其他頁面不受影響。
- 驗證：preview 看首頁按鈕是淺藍、字清楚。

### 2026-12-09｜苡瑄（Claude Code 協助）｜首頁背景改白色（試做，layoutFE_1 分支）

- 新開 `layoutFE_1` 分支，專門用來試版面配置，試好再決定要不要併回去。
- `pages/landing/HeroBackground.jsx`：首頁的天空底色從深藍黑改成白色漸層到淡藍灰，星點改淡灰藍，底部地板光改淡色，文字後面墊的那層改白色；大球、光環、泡泡、方塊沒動。賽場代碼頁用的 `lite` 版維持深色。
- `pages/landing/landing.css`：首頁文字改深色、選單列改白底加細線（只限首頁 `.landing > .landing-nav`，學生端賽場代碼頁的選單列還是黑色）；兩側儀表面板的字和線改深一點的青色，白底上才看得清楚；按鈕顏色不變。
- 驗證：preview 看首頁是白底、字清楚；點 Student 進賽場代碼頁還是原本的深色；沒有 console 錯誤。
### 2026-12-10｜苡瑄（Claude Code 協助）｜學生賽場：兩個作答框拉高到畫面底部

- `pages/student/arena-theme.css`：作答區高度從「視窗高度 − 282px」改成「視窗高度 − 162px」。162px＝上方選單列 56＋上邊距 28＋狀態列約 50＋下邊距 28；原本扣太多，「AI 列點答案統整」和「與 AI 對話」兩個框下面空一大塊，現在下面只留跟左右一樣的 28px 邊距。
- 驗證：preview 用假的學生端後端回應進賽場，框的底部離視窗底 28px（畫面大小 1.15、1.3 倍都一樣），整頁沒有捲動；`npx vite build` 通過。
### 2026-12-10 · Claude Code（協助 AI 邏輯負責人亭慧，基本答案改成 0 分）
**做了什麼：**
- `backend/Services/ai/scoring.js`：基本答案（`basic`）從 0.5 分改成 **0 分**（`BASIC_SCORE = 0`）；仍然記錄 `result: basic` 和對到哪一格（`basic_ans_id`）。
  搶答成功 1 分、重複／答非所問 0 分不變。`scoring.test.js` 同步。
- `docs/scoring-design.md` 第二、三、七節（分數表、例子、小組解方分數＝搶答成功則數）、`docs/api-student.md` 第 6 節同步。

**為什麼：**
- 團隊決定把基本答案顯示給學生看，答到基本答案就不該再給分。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test` 全過。

**還沒做完 / 下一步：**
- 學生端、後端：把基本答案顯示給學生看（目前 API 只給格子數、答到才給內容）；「亮格」「小圓點」這類畫面要不要保留一起討論。
- 已經存在資料庫的舊答案（`stu_ans.score` 0.5）不會自動改；要重算請用 `npm run reset` 重置測試場。

### 2026-12-10 · Claude Code（協助 AI 邏輯負責人亭慧，基本答案的面向不要分太細）
**做了什麼：**
- `backend/Services/ai/baseline.js`：整理基本答案、合併相近項目的兩段指示，改用同一套「面向用大方向來分」的規則：
  同一個主體或同一個環節的問題，就算細節、舉例不同也算同一個面向；主體不同或完全不同的環節才分開；每個階段通常 3～7 個面向，
  代表說法要能涵蓋底下的細節。附兩個例子。
- `docs/scoring-design.md` 第二節同步。

**為什麼：**
- 測試時發現基本答案裡有些看起來是同一個面向的項目沒有被合併，分得太細。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test` 全過；老師新增題目（或按重新產生基本答案）後看面向數量與內容。

**還沒做完 / 下一步：**
- 用真的模型產生幾題確認粗細剛好，太粗（不同環節被併在一起）再調整。
### 2026-12-10 · Claude Code（協助 AI 邏輯負責人亭慧，拿掉勾選區：回答 AI 只給一般回答）
**做了什麼：**
- `backend/Services/ai/answerAI.js`：拿掉「挑候選答案」那一步（`pickCandidates`、`candidatesOf` 等），回答 AI 只給一般的回答，直接存進 `message.content`；
  每則訊息少呼叫一次 AI。回答的排版、「問題不清楚先反問」的規則保留。`splitReply` 留著，用來拿掉 12-09～12-10 舊訊息後面的「【候選答案】」。
- 後端：`studentController` 不再傳階段和題目給回答 AI，刪掉只給挑候選答案用的 `competitionModel.getIssueText`；
  API 的 `points` 一律回空陣列（欄位暫時保留，前端拿掉勾選區後可以一起刪）。
- `answerAI.test.js` 改寫；AI 層 README、`docs/ai-roles.md`、`docs/api-student.md` 同步；學生端兩處註解更新。

**為什麼：**
- 團隊決定把勾選區刪掉，回答 AI 不用再給列點式的答案。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test` 全過。

**還沒做完 / 下一步：**
- 學生端（芊穎）：拿掉賽場的勾選區畫面與 `points` 相關程式；之後後端可以把 API 的 `points` 欄位一起刪掉。

### 2026-12-10｜苡瑄（Claude Code 協助）｜合併 main 後修好打包失敗（教師端還在用星星形狀）

- 合併最新的 main 進 stuFE_1：只有 `docs/CHANGELOG.md` 衝突，兩邊的紀錄都保留。
- 合併後 `npx vite build` 失敗：main 新增的教師端 `teacher/components/LiveClassMap.jsx` 從學生端 `ClassAnswersMap.jsx` 匯入 `STAR_PATH`，但 12-09 把學生端的星星改成圓圈時刪掉了這個匯出。
- `pages/student/components/ClassAnswersMap.jsx`：把 `STAR_PATH` 匯出加回來（教師端不用改、維持原樣）；學生端照樣用圓圈。
- 驗證：`npx vite build` 通過。

### 2026-12-09｜苡瑄（Claude Code 協助）｜學生賽場畫面固定不捲動

- 原因：賽場作答區原本在視窗寬度 ≤1180px 時改成「高度跟著內容長」，跟 AI 對話一多，整頁就往下長、要捲動；學生回報畫面右邊也多出空間可以左右捲。
- `pages/student/arena-theme.css`：
  - 只要不是手機寬度（>780px）都維持固定高度和兩欄（≤1180px 時兩欄比例改成 1:1.5），對話和候選清單在各自的框裡捲動；手機寬度才改成一欄、整頁往下排。
  - 保險：賽場作答畫面（>780px）整頁本身設 `overflow: hidden`，就算有東西超出視窗也不會出現左右或上下捲動。
- 驗證：preview 用假的學生端後端回應進賽場、放 6 則對話：寬 900／1050／1180／1300／1500px、畫面大小 1.15 和 1.3 倍都沒有整頁捲動，對話在自己的框裡可以捲；打開「全班的答案」視窗也在畫面內；`npx vite build` 通過。左右多出空間的情況在 preview 重現不出來，靠上面的保險擋掉。

### 2026-12-09｜苡瑄（Claude Code 協助）｜學生賽場：基本答案的星星改成圓圈

- `pages/student/components/ClassAnswersMap.jsx`：原本共用的星星形狀 `STAR_PATH` 換成 `AnswerDot` 小元件（一個圓圈），狀態列和「全班的答案」中間的基本答案板一起用；結果頁的全班答案用同一個元件，也跟著變圓圈。
- `pages/student/screens/Arena.jsx`：狀態列改用 `AnswerDot`。還沒答出是空心圓圈、答出一格就填色發光，動畫和顏色都沒變（CSS class 名稱沿用 `stu-status-star`、`stu-basic-chip-star`，只改註解）。
- `docs/system-flow.md`：結果頁的說明「基本答案星星」改成圓圈（共用檔案，PR 時請相關組員 review）。教師端各組狀況卡片裡的星星沒有動。
- 驗證：preview 用假的學生端後端回應進賽場（答出第 1 格）：狀態列 3 個圓圈亮 1 個、全班的答案的基本答案板 3 個圓圈第 1 個亮；`npx vite build` 通過。

### 2026-12-09｜苡瑄（Claude Code 協助）｜修好中文輸入法按 Enter 選字就直接送出、送出後字還留在框裡

- 原因：注音／倉頡／拼音輸入法選字時按的 Enter，瀏覽器也會當成 Enter 傳給網頁。原本的程式一看到 Enter 就送出，所以字還沒選好就送出去；送出時清空輸入框後，輸入法又把剛選好的字填回去，看起來像「送出了字卻還在」。
- 新增 `pages/student/keys.js`：`isSubmitEnter(e)`，選字中（`isComposing`）和 Safari 選字結束後補的 Enter（`keyCode 229`）都不算送出。
- 套用到學生端所有「按 Enter 送出」的地方：賽場的 AI 對話框和「自己打字提出想法」（`screens/Arena.jsx`）、練習模式對話框（`screens/Dojo.jsx`）、結果頁留言（`screens/Results.jsx`）、設定改名字（`screens/Settings.jsx`）、加入賽場輸入名字（`StudentApp.jsx`，原本只有檢查 `isComposing`）。
- 驗證：preview 用假的學生端後端回應進賽場，在 AI 對話框打「你好」：模擬選字中的 Enter、Safari 的 229 Enter 都不會送出、字還在；再按一次一般的 Enter 才送出，送出後輸入框是空的；`npx vite build` 通過。

### 2026-12-09｜苡瑄（Claude Code 協助）｜學生賽場：題目敘述／教師提示／全班的答案移到上方選單列

- `pages/student/StudentApp.jsx`：上方選單列（logo 那排）右邊加一個空位 `#stu-nav-actions`。
- `pages/student/screens/Arena.jsx`：三顆按鈕從狀態列中間移到選單列右邊（用 `createPortal` 畫進那個空位，按鈕開關的狀態還是留在 Arena 裡，不用搬到 StudentApp）。
  - 順序改成「題目敘述、教師提示、全班的答案」，各加一個小圖示（文件、燈泡、兩個人）；「全班的答案」旁邊多一個深色小膠囊，顯示這個階段全班已送出的答案數。
  - 狀態列只剩左邊組別／星星／分數、右邊倒數。
- `student.css`：新增 `stu-nav-tab*` 樣式（白底深色字、打開中的那顆外框變青色）；刪掉舊的 `stu-arena-extras` 樣式。窄螢幕（≤780px）按鈕只留圖示；手機寬度（≤480px）賽場的選單列只留 logo 圖示，狀態列放不下時倒數換到下一行。
- `docs/system-flow.md`：補上方選單列的按鈕說明（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的學生端後端回應進賽場：三顆按鈕在選單列右邊、全班的答案旁顯示 5；點「全班的答案」打開視窗、再點一次關掉；手機寬度（375px）沒有擠在一起、沒有橫向捲動；`npx vite build` 通過。

### 2026-12-09｜苡瑄（Claude Code 協助）｜學生賽場：拿掉下方 Demo 教師按鈕，暫停視窗只留圖示和「競賽已暫停」

- `pages/student/screens/Arena.jsx`：
  - 刪掉賽場下方那排「（Demo）教師推播提示／恢復（暫停）競賽／加時 +2 分鐘／開放解方階段／結束本場競賽」按鈕，連同只給它們用的 `demoTeacher` 和註解保留的舊版按鈕；用不到的 `devCompetition`、`pushHint`、`DEMO_HINT_TEXT` import 一起拿掉。暫停、加時、開放階段、結束、推播提示現在都由教師端監控台操作。
  - 暫停視窗拿掉兩行說明文字，只留暫停圖示和「競賽已暫停」。
- `student.css`：暫停圖示和字放大（圖示 72px、字 26px）、視窗改窄一點；刪掉用不到的 `stu-arena-demo-row` 樣式。
- `docs/system-flow.md`：補一句暫停視窗只有圖示和字（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的學生端後端回應進賽場（暫停中）：中間只有暫停圖示和「競賽已暫停」，下方沒有任何 Demo 按鈕；`npx vite build` 通過。

### 2026-12-09｜苡瑄（Claude Code 協助）｜學生賽場：拿掉太空人計時長條和暫停橫條，暫停改成中間跳出小視窗

- `pages/student/screens/Arena.jsx`：
  - 刪掉太空人計時長條（太空人、月球圖示和算進度的程式）和「競賽已暫停」橫條。剩餘時間還是看右上角的數字，暫停時數字旁的紅色暫停圖示也保留。
  - 老師暫停時，作答區（候選清單＋AI 對話）整塊調暗、中間跳出「競賽已暫停」小視窗。遮罩只蓋作答區，所以上方「全班的答案／題目敘述／教師提示」三顆按鈕還是可以點，點開的視窗會蓋在暫停視窗上面，關掉後暫停視窗又出現；老師恢復後自動消失。
- `student.css`：刪掉計時長條和暫停橫條的樣式，新增 `stu-pause-backdrop`、`stu-pause-dialog`（z-index 4，比上方按鈕打開的視窗低）。`arena-theme.css`：刪掉相關的兩行；計時長條拿掉後作答區高度多 54px。
- `docs/system-flow.md`：補學生端暫停畫面（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的學生端後端回應進賽場：沒有計時長條和暫停橫條；改成暫停後中間出現小視窗、作答區點不到；暫停中點「題目敘述」可以打開而且蓋在最上面，關掉後暫停視窗還在；恢復後視窗消失；`npx vite build` 通過。

### 2026-12-09 · Claude Code（協助 AI 邏輯負責人亭慧，基本答案改成問 1 次）
**做了什麼：**
- `backend/Services/ai/baseline.js`：產生基本答案時，回答 AI 從問 3 次改成問 **1 次**（`RUNS = 1`），整理成面向、合併相近項目的步驟不變。
- `docs/scoring-design.md` 第二節、`system-flow.md`、`ai-roles.md`、`ai-api-setup.md`、`api-teacher.md` 同步。

**為什麼：**
- 亭慧決定基本答案跑一次就好（比較快、比較省）。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`；老師新增題目後看產生的基本答案。

**還沒做完 / 下一步：**
- 無

### 2026-12-09 · Claude Code（協助 AI 邏輯負責人亭慧，候選答案不再出現說明句、追問的內容）
**做了什麼：**
- `backend/Services/ai/answerAI.js`：挑候選答案改成回傳 JSON `{"items":[…]}`，回答只是在反問或沒有原因／解方時回空陣列，
  並明講不要寫「沒有可列出的原因」這類說明；新增 `candidatesOf` 讀結果，再擋掉「在講回答本身」的說明句
  （只擋「回答／上述…沒有」「沒有可以列出」這類，一般答案裡的「沒有」「不清楚」不受影響）。
- 挑候選答案時多給「學生這次問的問題」：學生在追問別的事（資料來源、出處、查證、名詞、格式）時，只挑回答裡新提出的原因／解方；
  每一項都要能直接回答「為什麼會發生／可以怎麼做」；資料來源、新聞、報告、研究、查證方法都不列。
- `answerAI.test.js` 新增測試（32 個全過）。

**為什麼：**
- 亭慧追問「資料來源」時，AI 回了新聞、市府文件、學術研究，勾選區卻把這些列成原因。
- 亭慧在網頁只問「給我原因」，AI 正確反問了，勾選區卻出現「目前沒有可列出的原因，因為回答並沒有提供任何具體的原因。」

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`；網頁只問「給我原因」，勾選區應該是空的。

**還沒做完 / 下一步：**
- 無
### 2026-12-09｜芊穎（Claude Code 協助）｜監控台拿掉「還沒問過 AI」圖例

- `components/LiveGroupsBoard.jsx`、`teacher.css`：拿掉各組狀況標題列最右邊的「◌ 還沒問過 AI」圖例。它離組員頭像太遠、看不出在說明什麼；卡片空間不夠、頭像收起來時更是對不到東西。
- 組員頭像的虛線樣式保留（滑鼠移上去會顯示問 AI 幾次）；點進組別的視窗，沒問過 AI 的同學一樣有黃字標出。

### 2026-12-09｜芊穎（Claude Code 協助）｜投影答案改成學生端的全班答案地圖、公開搶答區也顯示地圖

- 先把 `trFE_1` 快轉到最新的 `main`（#133 已合併）。
- 新增 `components/LiveClassMap.jsx`：**直接用學生端的 `student/components/ClassAnswersMap.jsx`**（沒有改學生端的檔案），把監控台的後端資料（`GET /monitor`）轉成地圖要的格式：
  - 中間基本答案星星：只要**任一組**答出就亮（老師／投影看全班；學生端看自己這組）
  - 四周：這個階段的公開搶答，意思相近的併成一框（地圖元件原本的規則）
  - 可以切原因／解方，預設目前的階段；老師開放解方時自動切過去
- **投影答案**（`components/ProjectorWindow.jsx`）：接後端的競賽改投影這張地圖，撐滿投影畫面，可以縮放、拖曳；投影視窗沒有教師端的顏色變數，在 `projector.css` 補上。示範用的競賽照舊顯示原本的面向整理。
- **公開搶答區**（`components/LiveGroupsBoard.jsx`）：預設顯示「整理過的地圖」——欄位太窄，整張地圖縮下去字會看不到，所以改成由上往下排：基本答案星星（滑鼠移上去看內容）→ 意思相近的答案一框一框（越多組答到越前面、框線變亮）。右上「⤢ 放大地圖」打開完整的地圖視窗；也可以切回「列表」看每一則是誰搶的。
- `teacher.css`、`projector.css`、`docs/system-flow.md`「八」同步（共用檔，需 review）。

**怎麼驗證：** 監控台右邊看整理過的地圖、按「放大地圖」；按「投影答案」看另開的視窗，滾輪縮放、拖曳、切原因／解方。已用 Playwright（模擬後端，6 則原因、2 則解方搶答，其中兩則意思相近）確認：相近的有併成一框、星星亮的數量是各組聯集、投影視窗可以縮放拖曳、放大地圖視窗在三種螢幕大小都不用捲動，console 沒有錯誤。

**注意：** 教師端直接用了學生端的地圖元件和 `student/data.js` 的合併函式，之後改學生端地圖時，教師端會一起變（這是好事，兩邊長一樣），但改函式名稱或參數時要記得兩邊都測。

### 2026-12-09 · Claude Code（協助 AI 邏輯負責人亭慧，修正候選答案挑不出來）
**做了什麼：**
- `backend/Services/ai/chat.js`：原本固定用 `issue.json` 的題目（波士頓卡車撞橋）挑候選答案，測別的題目時會被判成「跟題目無關」而全部不列。
  改成開始前讓使用者貼上題目（可以跳過），並分開印出聊天區與勾選區。
- `answerAI.js` 挑候選答案的指示放寬、寫清楚：回答裡用編號或列點列出的原因／解方**每一項都要挑**；項目太簡短可以補成一句完整的話（意思不能超出回答）；
  「跟題目有關」只排除明顯無關的，不確定就列；沒給題目時不檢查是否跟題目有關。`DEBUG=1` 會印出這一步的原始回覆。
- 新增 1 個測試（30 個全過）；AI 層 README 同步。
- 刪掉 AI 層的終端機測試小工具：`chat.js`、`hello.js`、`makeBaseline.js`、`realGrade.js`、`try4D.js`、`tryGrade.js` 和它們用的 `issue.json`
  （改用網頁測試）；自動測試（`*.test.js`）保留。README、`docs/scoring-design.md` 拿掉相關說明。
- 回答 AI 加上「先弄清楚使用者在問什麼」：回答一定要針對使用者說的那件具體的事；看不出在問哪件事（例如只說「給我原因」、前面也沒交代）時，
  不猜、不給一般性答案，先簡短反問（最多 2 個問題）；前面已經交代過就直接針對那件事回答。

**為什麼：**
- 亭慧測「舊金山自駕計程車」時，回答列了 4 個原因，勾選區卻是空的。
- 亭慧在網頁測試時，只問「給我原因」，AI 回了天氣、競爭對手這類哪裡都適用的一般性原因；應該先搞清楚使用者在問什麼。

**怎麼跑起來 / 怎麼驗證：**
- `AI_MODE=nova node chat.js 原因` → 貼上題目 → 問 AI，看勾選區。

**還沒做完 / 下一步：**
- 用真的模型再測一次同一題。
### 2026-12-09｜Celine-MuMu（Claude Code 協助）｜學生端加「（Demo）重置測試場 000000」按鈕
**做了什麼：**
- 後端 `Routes/dev.js` 新增 `POST /dev/reset-demo`：把 `000000` 重置回「等待開始」（跟 `npm run reset -- 000000` 共用 `db/competitionReset.js`）。不用通行碼，但**只能重置 000000**；`NODE_ENV=production` 時整組 dev 路由不會掛上去
- 學生端輸入代碼畫面下方加「（Demo）重置測試場 000000」（只在 `npm run dev` 時出現，`import.meta.env.DEV`），按了顯示「已重新開啟」
- `api/student.js` 加 `devResetDemo()`；`student.css` 加 `.stu-demo-reset`；`student-integration-status.md` 補說明

**為什麼：**
- `000000` 被結束過之後，新學生加入會被擋（`COMPETITION_ENDED`）；以前要開終端機跑 reset（還要 `nvm use 22`），測試很麻煩

**怎麼跑起來 / 怎麼驗證：**
- 在瀏覽器按了一次：回 200，`000000` 清掉學生 6 人、對話 18 則、答案 37 筆、4D 60 筆，回到等待開始

**還沒做完 / 下一步：**
- 正式上線前跟其他 Demo 按鈕、`dev.js` 一起拿掉

### 2026-12-09｜芊穎（Claude Code 協助）｜監控台：推播只送全班、加時標單位、代碼點了就複製、新增投影代碼

- 先把 `trFE_1` 快轉到最新的 `main`（#128 已合併；`main` 又多了學生端換新學生、回答 AI 排版、新增題庫標籤改選填等）。
- **推播提示只送全班**（`components/LiveHints.jsx` 加 `allOnly`，`LiveGroupsBoard.jsx` 用它）：各組狀況標題列的按鈕改叫「推播提示給全班 ▾」，沒有選組別的下拉選單；要送給某一組，點那組的卡片在視窗裡送。其他地方用 `LiveHints`（沒帶 `allOnly`）照舊可以選組。
- **加時按鈕標單位**：「+1」「+5」→「+1 分」「+5 分」。
- **代碼點一下就複製**：不再跳出小框框，按鈕直接變「✓ 已複製」1.6 秒。
- **新增「投影代碼」**（`components/ProjectorWindow.jsx`、`projector.css`）：跟投影題目、投影答案共用同一個投影視窗，顯示超大的賽場代碼和「複製代碼」按鈕（用投影視窗自己的剪貼簿，因為按的時候主視窗沒有焦點）。右邊預留了放 QR Code 的位置（`.pj-code-qr`，目前隱藏）。
- `teacher.css`、`docs/system-flow.md`「八」同步（共用檔，需 review）。

**怎麼驗證：** 監控台點「推播提示給全班」、「+1 分」、「代碼」（看到已複製，貼到別的地方確認）、「投影代碼」（另開的視窗有超大代碼，按複製代碼）。已用 Playwright（模擬後端）確認：推播送出的 `groupId` 是 `null`（全班）、代碼有進剪貼簿、投影視窗內容和複製都正常、跟投影題目可以互相切換，console 沒有錯誤。

**還沒做完 / 下一步：**
- QR Code：要先決定學生加入的網址（例如帶代碼的連結），再產生 QR Code 放進 `.pj-code-qr`。

### 2026-12-09 · Claude Code（協助 AI 邏輯負責人亭慧，回答排版＋候選答案只挑這個階段、跟題目有關的）
**做了什麼：**
- `backend/Services/ai/answerAI.js`：
  - **回答排版**：先一句直接回應、分成短段落（每段 1～3 句、段落間空一行）、列舉時每項一行用「1. 」編號；不用 Markdown 符號（聊天區只顯示純文字）。
  - **候選答案改成另一次呼叫**：從回答裡挑出**這個階段**（原因階段只挑原因、解方階段只挑解方）、**跟題目有關**的內容，不新增回答裡沒有的。
    這一步要知道題目和階段，回答 AI 本身仍然不知道題目（維持「學生要自己交代」的設計）。
  - `askAnswerAI(history, content, { stage, topic })`：有 `stage` 才挑候選答案；沒有（產生基本答案）就只有回答。
  - 存檔格式一律帶「【候選答案】」（沒有列點也帶），回答裡的編號清單不會被誤當成候選答案。
- 後端：`Models/competitionModel.js` 新增 `getIssueText`；`Controllers/studentController.js` 呼叫時傳階段和題目。
- `baseline.js` 只取回答那段；`chat.js` 可帶階段（`node chat.js 原因`）並分開印出聊天區與勾選區。
- 測試改寫（29 個全過）；AI 層 README、`docs/ai-roles.md`、`docs/api-student.md` 同步。

**為什麼：**
- 亭慧測試後：回答要排版清楚、不要擠成一段；勾選區只要根據回答整理，第一階段只要原因，而且只能是跟題目有關的。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`；`AI_MODE=nova node chat.js 原因` 看聊天區與勾選區。

**還沒做完 / 下一步：**
- 每則訊息多一次 AI 呼叫（挑候選答案），回覆會慢幾秒、費用多一些；之後可評估這一步改用小模型。
### 2026-12-09｜苡瑄（Claude Code 協助）｜把最新的 main 合併進 stuFE_1

- 合併 main 新的 13 個 commit（監控台重新排版與組別視窗、教師端介面改中文、附件區塊、回答 AI 改自然語言＋候選答案、學生端不再自動跳轉等）。
- 衝突只有 `docs/CHANGELOG.md`（兩邊都在最上面加紀錄），兩邊都保留。`LibraryModals.jsx`、`docs/system-flow.md` 自動合併，「標籤改成選填」的改動都還在。
- 驗證：`npx vite build` 通過；preview 新增題庫不選標籤可以送出、監控台畫面正常。

### 2026-12-09｜苡瑄（Claude Code 協助）｜新增題庫的標籤改成選填

- `components/LibraryModals.jsx`：拿掉「標籤」旁的紅色 ＊ 和「請至少選一個標籤」的檢查，不選標籤也能建立題庫；最多 10 個、每個最多 20 字的限制保留。後端本來就允許不給標籤（`docs/api-teacher-competition.md` 2.3），所以後端不用改。
- `docs/system-flow.md`：新增題庫的標籤從「必填」改成「選填」（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的後端回應新增題庫，不選任何標籤按「建立題庫」，有送出（`labels: []`），沒有錯誤提示；`npx vite build` 通過。

### 2026-12-09｜Celine-MuMu（Claude Code 協助）｜學生端不再自動跳轉；可以換新學生；已結束的競賽不能再加入
**做了什麼：**
- 後端 `POST /student/join`：競賽已經結束就回 `409 COMPETITION_ENDED`「這場競賽已經結束」，不建立學生（`api-student.md` 第 1 節、錯誤碼表已補）
- 學生端 `StudentApp.jsx`：分頁裡有通行碼時，不再自動跳到選組→賽場→結果，改成先顯示確認畫面「你目前是 誰（第幾組）・賽場・狀態」
  - 「回到競賽」：還沒結束回選組（已開始會自動進賽場）；已結束的按鈕是「查看這場的結果」，直接到排名揭曉，不先進賽場再被丟出來
  - 「用新學生加入」：這時才清掉舊的通行碼，回到輸入代碼
- `system-flow.md`、`student-integration-status.md` 同步

**為什麼：**
- 以前一打開就照舊通行碼一路跳，換不了新學生；`000000` 被結束過的話，新學生一加入就直接被丟到結果頁

**怎麼跑起來 / 怎麼驗證：**
- 加入 RT6T59、`000000`（都已結束）→ 顯示「這場競賽已經結束」，沒有建立學生
- 確認畫面在瀏覽器用模擬的學生資料測過（進行中／已結束兩種），沒有動到資料庫

**還沒做完 / 下一步：**
- 「我的紀錄」列表（參加過的每一場都能點進去看結果）：細節還沒定
- `000000` 現在是已結束，要測請先 `cd backend && npm run seed`

### 2026-12-09｜芊穎（Claude Code 協助）｜監控台：推播提示移到各組狀況、公開搶答區加寬、倒數改方框

- 先把最新 `main`（回答 AI 改自然語言＋候選答案）合進 `trFE_1`，只有 `CHANGELOG.md` 衝突，兩邊都保留。（`CHANGELOG.md` 第 205 行附近有一行 `=======` 是 `main` 上原本就有的，不是這次合併留下的，依規則不動舊紀錄。）
- **推播提示**：從上方控制列拿掉，改放在「各組狀況」標題列、「已加入 N / M 人」右邊（青色外框，跟其他資訊小標區分）；功能一樣，可以送全班或任一組。（`screens/Arena.jsx`、`components/LiveGroupsBoard.jsx`）
- **公開搶答區加寬**：大螢幕 230 → 340px，筆電 196 → 270px。
- **各組卡片變小**：每列最高 190px，不再撐滿整個區塊；空間不夠時一起縮，多出來的空間留在下面。
- **倒數外框改方形**：圓形換成圓角方形，從上邊正中間順時針隨時間減少（`SQUARE_PATH`，用 `pathLength="100"` 直接以百分比畫）。
- `teacher.css`、`docs/system-flow.md`「八」同步（共用檔，需 review）。

**怎麼驗證：** 監控台看標題列的「推播提示 ▾」、右邊的公開搶答區、上方倒數。已用 Playwright（模擬後端）在 1366×768、1440×900、1920×1080，6 組和 12 組都確認整頁不用捲動；從新位置送提示給第 4 組，送出的資料正確；console 沒有錯誤。

### 2026-12-09｜芊穎（Claude Code 協助）｜監控台的組別視窗可以直接送提示給這組

- `components/LiveGroupsBoard.jsx`：點一組打開的詳細視窗，最上面加「送提示給第 N 組」（新增 `GroupHintBox`）：打字按「送出」（或 Ctrl／⌘＋Enter），用後端的推播提示 API 直接送給這組，學生端會跳「老師傳來提示」的視窗；下面列出這組收過的提示（送給這組的標「這組」、送給全班的標「全班」）。
- 上方控制列的「推播提示 ▾」照舊，可以選全班或任一組。
- `screens/Arena.jsx`：把 `onToast` 傳給各組區塊（送出後顯示「已送出提示給第 N 組」）。`teacher.css`：送提示區樣式。`docs/system-flow.md`「八」同步（共用檔，需 review）。

**怎麼驗證：** 監控台點任一組 → 最上面打字送出 → 學生端那組的同學會跳提示視窗。已用 Playwright（模擬後端）確認送出的資料是 `{ content, groupId: 該組 }`、清單會多一筆、輸入框清空，console 沒有錯誤。

### 2026-12-09｜芊穎（Claude Code 協助）｜監控台點組別的視窗補回合併前的資訊

- 問題：監控台合併「各組平均 4D」和「各組即時狀況」之後，卡片上的組員只剩頭像圓點（名字、問 AI 幾次、送答案幾個要滑鼠移上去才看得到），點組別也只開「組員 4D」，原本「各組即時狀況」看得到的東西等於不見了。
- `components/LiveGroupsBoard.jsx`：點一組改開新的詳細視窗（`GroupDetailModal`），合併前兩塊的資訊都放回來：
  - 標題：組名、答題分數、4D 組平均
  - 組員：名字、問 AI 幾次、送答案幾個（整場還沒問過 AI 的用黃字標出）＋個人 4D（可以切整體／階段一／階段二）
  - 基本答案：兩個階段的答案板，這組答出的★、還沒答出的☆變淡，老師看得到每一格的內容
  - 搶到的公開搶答：這組搶到哪些答案、誰搶的
- `teacher.css`：詳細視窗樣式。`docs/system-flow.md`「八」同步（共用檔，需 review）。

**怎麼驗證：** 監控台點任一組卡片。已用 Playwright（模擬後端）確認組員的活動數字、4D 階段切換、答案板、搶答都對，console 沒有錯誤。

### 2026-12-09｜芊穎（Claude Code 協助）｜附件改到發起競賽；監控台重新排版（題目可收合、各組 4D 和即時狀況合併、一個畫面看完）

- **附件從新增題庫移到發起競賽**（`components/LibraryModals.jsx`）：新增題庫不再有附件；發起競賽在「每階段時間」下面多一個「附件」區塊（同一個 `AttachmentPicker`）。後端還不能存，所以先放在 `TeacherApp` 的記憶體（`attachmentsByComp`），進監控台後在「題目」區看得到；重新整理就沒了、學生端也看不到，區塊下面的小字有寫。
- **監控台新版面**（只改接後端的「即時模式」；沒有 `competitionId` 的示範回合制維持原本的樣子）：
  - 三個區塊：上方控制列（膠囊形，中間圓環倒數）、左邊題目、右邊各組狀況。整塊高度依視窗算，在 1366×768（教師端預設 125% 放大）、1440×900、1920×1080 都不用捲動整頁。
  - **題目可以收合**（新增 `components/MonitorQuestion.jsx`）：收起來剩一條寫著「題目」的直條；收合狀態記在瀏覽器。附件顯示在題目下面（圖片縮圖，點了另開分頁）。
  - **各組 4D 和各組即時狀況合併**（新增 `components/LiveGroupsBoard.jsx`）：每組一張卡片＝答題分數＋4D 組平均圓環＋四個維度長條＋兩個階段的基本答案星星＋組員；點卡片打開組員個人 4D（`LiveFourD.jsx` 的視窗拆成 `GroupFourDModal` 共用）。右邊一條公開搶答區。依組數算欄列（2～12 組），卡片用 container query 依自己的大小精簡內容，不會疊字。
  - 右下角「需要你注意」在新版面拿掉：即時模式它只會提醒「還沒選組」，各組狀況的標題列已經有一樣的提示。
  - 「推送引導卡」在即時模式沒放（那是示範用、沒有接後端；真的推播用「推播提示」）。
- `teacher.css`：新版面樣式（`.mon-*`、`.mg-*`）。`docs/system-flow.md`「八」：附件改到發起競賽、補上監控台新版面（共用檔，需 review）。

**怎麼驗證：** 前後端都開 → T001 登入 →「＋」→ 發起競賽，在「附件」放幾個檔案 → 建立 → 監控台：整頁不會捲；按題目右上的「‹ 收合」；點一組卡片看組員 4D。已用 Playwright（模擬後端的 `/monitor`、`/fourd`）在三種螢幕大小、2／6／12 組都跑過，整頁都不用捲，console 沒有錯誤。

**還沒做完 / 下一步：**
- 1366 寬的筆電、題目展開時，6 組的卡片比較窄，只顯示 4D 圓環（長條藏起來）；收合題目就會出現。
- 附件要真的存、讓學生看到，需要後端（上傳 API＋AWS 檔案儲存），待討論。
- 舊的 `LiveGroupsPanel`（`components/LiveMonitor.jsx`）在即時模式不再使用，確認沒問題後可以刪。

### 2026-12-09｜芊穎（Claude Code 協助）｜教師端介面英文改中文、新增題庫加附件區塊

- 先把 `trFE_1` 快轉到最新的 `main`（#109 合併後 `main` 又多了監控台、4D 評分、結果頁串接等 67 個 commit，`trFE_1` 本身沒有別的改動）。
- **介面英文改中文**：
  - 各區塊的英文小標：首頁「即時進行」「出題素材」、歷史紀錄「過往紀錄」、單場詳細「單場回顧」、帳號「個人帳號」、結果頁「競賽成果」「回合建議」「課程 4D 統計」、評分「隊伍評分」「選擇隊伍」、「完整知識地圖」、課程頁「教師空間」「你的課堂」。
  - 監控台：標題旁的「LIVE」→「即時」，兩張卡片的「LIVE」「MAP」→「動態」「地圖」。
  - 登入的「ID」→「帳號 ID」，「（Demo）填入示範帳號」→「（測試用）填入示範帳號」。
  - 沒改：左上角 logo「Prompt Master」（品牌名稱，入口首頁和學生端也用同一個）；AI、4D、CSV、QR Code、ESG 這類專有名詞。
- **新增題庫加「附件」區塊**（新增 `components/AttachmentPicker.jsx`，選填）：圖片、影片、簡報、PDF／Word，可以點選或拖進來；最多 10 個，影片 200 MB 內、其他 50 MB 內，同一個檔案不會重複加；圖片有縮圖、其他有類型圖示，可以移除。
  - ⚠️ **後端還沒有存檔案的功能**，所以目前存檔時不會保存附件，區塊下面有一行小字提醒。送給後端的資料跟原本一樣（`topic`、`content`、`labels`、`publicity`），後端不用改也不會壞。之後接上時，`onSave` 已經會帶 `attachments`（File 陣列）。
- `teacher.css`：附件區塊樣式。`docs/system-flow.md`「八」補上附件（共用檔，需 review）。

**怎麼驗證：** 前後端都開 → T001 登入 → 各頁小標都是中文；「＋」→ 新增題庫 → 附件區塊點選或拖檔案進來。已用 Playwright（模擬後端）測過：圖片／影片／簡報加入、txt 被擋、超過 50 MB 的 PDF 被擋、重複檔案不加、移除、送出的資料不含附件、關掉再開會清空，console 沒有錯誤。

**還沒做完 / 下一步：**
- 附件真的要存，需要後端（Celine／芷琳）加：檔案的資料表、上傳 API、AWS 的檔案儲存（例如 S3），還要決定費用和大小上限，待討論。
- 學生端要不要看到這些附件、在哪裡看，也還沒定。

### 2026-12-09 · Claude Code（協助 AI 邏輯負責人亭慧，回答 AI：列點改成「候選答案」，只放原因／解方）
**做了什麼：**
- 接續下一則：勾選區的列點標記從「【重點】」改成「【候選答案】」，而且**只放回答裡提到的原因或解方**；
  背景說明、名詞解釋、注意事項、提醒、建議查證、反問、客套話都不列；沒有任何原因或解方就不附這一段。備援整理也照同樣規則。
- 後端、學生端註解與文件說明同步改名。

**為什麼：**
- 勾選區是給學生選答案送出的，只有原因／解方才是答案，其他說明不該出現在勾選區。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test` 全過。

**還沒做完 / 下一步：**
- 用真的模型確認說明、提醒沒有混進勾選區。原因階段若 AI 也提到解方，會一起列出（評分時判答非所問、0 分）；
  要不要讓回答 AI 知道目前是哪個階段，之後視測試結果決定。

### 2026-12-09 · Claude Code（協助 AI 邏輯負責人亭慧，回答 AI：聊天區用自然語言、列點只給勾選區）
**做了什麼：**
- `backend/Services/ai/answerAI.js`：回答 AI 改成兩部分——先用**自然語言段落**回答（像一般聊天），再另起一行附列點
  （標記名稱與規則見上一則）。模型忘了附時，另外呼叫一次把回答整理成列點。
  新增 `splitReply`（拆成 `{ reply, points }`，舊格式整則列點也拆得出來）、`joinReply`；`toIntroAndPoints` 保留相容。
- `backend/Services/ai/fourD.js`：4D 評分的對話只放 AI 的回答那段，不放「【重點】」列點（學生在聊天區看到的是回答）。
- 後端 `Models/messageModel.js`、`Controllers/studentController.js`：讀訊息時用 `splitReply` 拆開，
  AI 訊息的 `content` 只回聊天區的回答、`points` 回勾選區的列點（資料庫一樣只存一份）。
- 學生端 `useArenaSync.js`、`screens/Arena.jsx`：聊天泡泡顯示 AI 的回答（`content`），列點只放在勾選區；示範資料沒有回答時才顯示列點。
- `docs/api-student.md` 5.1、`backend/Services/ai/README.md`、`docs/ai-roles.md` 同步；`answerAI.test.js` 改寫。

**為什麼：**
- 亭慧測試後希望聊天區像一般聊天（自然語言），列點只給勾選區用；選擇「一次呼叫、兩種一起產生」，比較快也比較省。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`：28 個測試全過；前端 `vite build` 成功。
- 真的模型：`AI_MODE=nova` 啟動前後端，學生端問 AI，聊天區應該是段落回答、勾選區是列點。

**還沒做完 / 下一步：**
- 用真的模型確認「【重點】」段落有穩定出現、列點跟回答內容一致。

### 2026-12-09｜苡瑄（Claude Code 協助）｜把最新的 main 合併進 stuFE_1

- 合併 main 新的 16 個 commit（監控台接後端、4D 接 AI、結果頁接後端、seed 不再清空資料庫等），解決 2 個衝突：
  - `screens/Arena.jsx`：
    - 「開始競賽前」的說明條維持刪掉；main 新增的「本階段時間到了」提示保留。
    - 主畫面維持「各組平均 4D 能力」（示範、接後端都一樣）；接後端的競賽在 4D 下面再放 main 的「各組即時狀況」（`LiveGroupsPanel`）。
    - 集體知識地圖卡片照 main 對「即時動態、改善建議」的做法，只在示範競賽顯示（接後端時地圖還是假資料）。
    - 接後端時「更多即時資訊」三張卡片都不顯示，所以整區一起藏起來，不會只剩一個空標題。
  - `docs/CHANGELOG.md`：兩邊紀錄都保留。
- `docs/system-flow.md`：補上接後端時的監控台版面（共用檔案，PR 時請相關組員 review）。
- 驗證：`npx vite build` 通過；preview 用假的後端回應（含 /monitor、/fourd）進監控台：主畫面依序是各組平均 4D、各組即時狀況，沒有空的「更多即時資訊」，本階段倒數正常。

### 2026-12-03｜苡瑄（Claude Code 協助）｜監控台拿掉「開始競賽前」的說明條

- `screens/Arena.jsx`：刪掉還沒按「開始競賽」時，監控台上方那條「學生已經看得到題目，但還不能作答。準備好就按上方的『開始競賽』…」的提示。「開始競賽」按鈕和倒數時間顯示都沒動；學生端在開始前不能作答的規則也沒變，所以 `docs/system-flow.md` 不用改。
- 驗證：preview 進還沒開始的競賽，沒有那條提示、「開始競賽」按鈕還在；`npx vite build` 通過。

### 2026-12-03｜苡瑄（Claude Code 協助）｜監控台：各組平均 4D 換回主畫面，集體知識地圖改成卡片

- `screens/Arena.jsx`：跟 12-02 的對換反過來——主畫面改放「各組平均 4D 能力（即時）」（直接看到每組卡片，點一組看組員）；集體知識地圖放回「更多即時資訊」的卡片（顯示「N 個面向，M 個尚無隊伍涵蓋」，有沒涵蓋的就亮提醒點），點了用大視窗打開，心智圖／表格和點圓點看回答都照舊。
- `components/LiveFourD.jsx`：拿掉只給 4D 卡片用的 `summarizeFourD`。
- `docs/system-flow.md`：更新監控台版面說明（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的後端回應進監控台，主畫面是 3 組 4D 卡片、全班平均正確；地圖卡片打開視窗顯示心智圖；沒有 console 錯誤；`npx vite build` 通過。

### 2026-12-09｜Celine-MuMu（Claude Code 協助）｜更新學生端串接進度文件
**做了什麼：**
- 改寫 `docs/student-integration-status.md`（上一版是 2026-11-25，已經過時）：賽場、教師提示、本場分數、4D 評分、排名揭曉、成績單都改成「已接後端」；補上 AI 設定（`AI_MODE`）、教師端開一場的測試步驟；seed 改成 12/3 之後的說法（不清空資料庫）並補上 `npm run reset`
- 標出還沒做的：各組互評（規格未定）、⚠️ 結果暫時一結束就公布、⚠️ migration 007 延後；學生端 Demo 按鈕和 `dev.js` 還在

**為什麼：**
- 串接順序第 1～7 項（PR #120～#124）都合併了，文件還寫著結果頁、教師提示、本場分數是假資料

**怎麼跑起來 / 怎麼驗證：**
- 只改文件；內容對照過目前 main 的程式碼（routes、`useArenaSync.js`、`useResults.js`、`Arena.jsx`）

**還沒做完 / 下一步：**
- 改回規格（確認評分後才公布）、migration 007、各組互評

### 2026-12-09｜Celine-MuMu（Claude Code 協助）｜結果頁畫面接上後端（學生排名揭曉、成績單、教師結果頁與確認評分）
**做了什麼：**
- 學生端：新增 `pages/student/useResults.js`，把 `GET /student/results` 轉成原本畫面用的格式（`DEMO_RANKING`、`DEMO_MY_4D`）
  - `RankingReveal.jsx`：真的排名和自己的 4D（動畫、頒獎台、彩帶沒動）；不到三組的名次顯示「—」；還沒公布時顯示「等待老師公布結果」；沒分組的學生有提示
  - `Results.jsx`：「我的成績單」用真的排名；「各組互評」規格還沒定，維持示範資料
- 教師端：新增 `components/LiveResults.jsx`：真的競賽的結果頁（各組成績表、班級 4D、確認評分後顯示兩個排名前三名）；示範用的結果頁照舊
- `api/student.js` 加 `getResults`；`api/teacher.js` 加 `getResults`、`confirmGrading`

**⚠️ 提醒（沿用結果頁 API 的暫時做法）：**
- 學生端比賽一結束就看得到結果；老師加減分與評語等 migration 007（成績單上「老師調整」顯示 0）

**怎麼跑起來 / 怎麼驗證：**
- 已在瀏覽器實際走過：老師結束比賽 → 教師結果頁、學生排名揭曉都是真的名次與分數；老師確認評分 → 顯示前三名；測完已刪掉測試資料

**還沒做完 / 下一步：**
- 更新 `docs/student-integration-status.md`（內容已經過時）
- 改回規格（確認評分後才公布）、migration 007、各組互評

### 2026-12-09｜Celine-MuMu（Claude Code 協助）｜結果頁 API（解方排名、4D 排名、個人 4D、確認評分）
**做了什麼：**
- 新增 `backend/Services/resultsService.js`：4D 彙整與結果的計算（教師 4D API、教師結果頁、學生結果頁、競賽列表共用）
  - 解方排名＝這組兩個階段作答總分；4D 排名＝這組兩個階段組 4D 的平均；同分同名次（1、2、2、4）
- 教師端：`GET /teacher/competitions/:id/results`、`POST …/confirm-grading`（記 `graded_at`）；競賽列表多 `avgAnswerScore`、`avg4dScore`（`api-teacher-competition.md` 3.8）
- 學生端：`GET /student/results`：兩個排名的前三名＋自己這組、老師評語、自己的 4D 與評語（`api-student.md` 8.6）

**⚠️ 暫時的做法／還沒做（文件與程式都有標）：**
- **學生端比賽一結束就公布結果**（測試方便，2026-12-09 決定）；規格是老師確認評分後才公布 → 之後把 `studentController.js` 的 `PUBLISH_BEFORE_GRADING` 改成 `false`
- **migration 007 先不做**：沒有老師加減分與評語（`adjust` 一律 0、`comment` 一律 null）、`startedAt` 一律 null（比賽時長顯示「—」）；007 要加 `competition.started_at` 和新表 `group_grade`

**怎麼跑起來 / 怎麼驗證：**
- 已用假 AI 實際測過：比賽中看不到、結束後看得到；解方與 4D 名次（含同分）、作答平均、平均 4D 都手算對過；沒選組的學生、確認評分、重複確認都測過；測完已刪掉測試資料

**還沒做完 / 下一步：**
- 學生端結果頁、排名揭曉、教師端結果頁的畫面接上這些 API
### 2026-12-09｜Celine-MuMu（Claude Code 協助）｜學生的本場分數改由後端算
**做了什麼：**
- `GET /student/competition` 多回傳 `scores: { group, mine }`（這組／我自己兩個階段加起來的總分，`stu_ans.score` 加總）
- 學生端賽場左上角的「N 分」改成這組的總分，每 2 秒跟後端同步，重新整理不會歸零（`useArenaSync.js`）
- `docs/api-student.md` 第 4 節補上 `scores`

**為什麼：**
- 原本是前端自己加總，重新整理就歸零

**怎麼跑起來 / 怎麼驗證：**
- 已用假 AI 實際測過：同組兩個人（一個拿分、一個重複）、別組、沒選組的人，`scores` 都對；跟教師監控台的各組分數一致；測完已刪掉測試資料

### 2026-12-09｜Celine-MuMu（Claude Code 協助）｜4D 評分接上 AI（每問一次評一次）＋教師 4D API 改成取最新一組
**做了什麼：**
- 新增 `backend/Services/fourDService.js`、`backend/Models/fourDModel.js`：
  - 學生**每問 AI 一次**（AI 回完之後）、**每送出一次答案**，在背景呼叫 AI 層的 `update4DMessage`／`update4DAnswer`（`Services/ai/round4D.js`），學生不用等
  - 結果寫進 `score_4d`（D1～D4，對到那則訊息或那次答案）和 `score_4d_state`（AI 層的評分紀錄）；資料庫不用改（migration 006）
  - 同一個學生、同一個階段排隊，一則評完才評下一則
  - `AI_MODE` 是 mock 時給一份假判斷（每個指標 1 分），沒開真的 AI 也看得到分數
- `POST /student/answers` 的 `stu_ans` 寫入改成回傳 `stu_ans_id`（給送出答案那次的評分用）
- 教師 4D API（`GET /teacher/competitions/:id/fourd`）：每個學生每個階段改成取**最新一組**（原本是取平均），個人整場＝兩個階段平均；文件 3.6 更新

**為什麼：**
- 2026-12-03 決定 4D 每問一次就評一次；之前 `score_4d` 一直是空的

**怎麼跑起來 / 怎麼驗證：**
- 已用真的 AI 實際測過：問 AI 後約 5 秒分數寫進去；送出答案也會評；教師 4D API 的個人、小組、全班數字手算對過；假 AI 模式也測過；測完已刪掉測試資料
- ⚠️ 每問一次會叫 2 次 AI（回答＋4D），每送一次答案也是 2 次（判斷＋4D），會用到 AWS 額度；建議先跑一場小比賽到 Billing → Cost Explorer 看實際花費，並設預算警報

**還沒做完 / 下一步：**
- 學生的本場分數改由後端算、結果頁 API、學生／教師結果頁

### 2026-12-09｜Celine-MuMu（Claude Code 協助）｜教師監控台接上後端（開始／暫停／加時／開放解方／結束、各組即時狀況）
**做了什麼：**
- `screens/Arena.jsx` 加「即時模式」：真的競賽（有 `competitionId`）的階段、倒數、暫停每 2 秒跟後端同步（`GET /monitor`），
  暫停／恢復、+1／+5 分鐘、開放階段二（解方）、結束整場都呼叫後端控制 API；「回合」改叫「階段」
- 新增 `components/LiveMonitor.jsx`：各組即時狀況（分數、亮幾格、每個人問 AI 幾次、送了幾個答案，還沒問 AI 的會標出來）、
  還沒選組的學生、公開搶答區；即時模式用它取代示範版的知識地圖
- 即時模式不跑示範流程：時間到不會自己換階段（提示老師按開放解方或結束）、沒有假的即時動態和改善建議；「需要你注意」改成提醒還沒選組的學生
- 示範用的競賽（沒有 `competitionId`）照舊走原本的回合制示範

**為什麼：**
- 老師能真的控制比賽，學生端不用再靠 Demo 按鈕

**怎麼跑起來 / 怎麼驗證：**
- 已在瀏覽器開兩個分頁（老師、學生）實際走過：開始 → 學生自動進賽場、倒數一致；暫停 → 學生端倒數停住；恢復、+1 分鐘；開放解方 → 學生自動切到解方；結束 → 學生跳到排名揭曉

**還沒做完 / 下一步：**
- 結束後的教師結果頁還是假資料（等結果頁 API）
- 學生端的 Demo 老師按鈕和 `backend/Routes/dev.js` 還留著，之後可以拿掉
- 4D 評分接 AI、教師 4D API 改成「最新一組就是目前分數」

### 2026-12-03｜Celine-MuMu（Claude Code 協助）｜seed 不再清空資料庫；新增 npm run reset 重置單一競賽
**做了什麼：**
- ⚠️ **`npm run seed` 不會再清空任何東西**：只補齊示範資料（T001、T002、「供應鏈勞動爭議」、競賽 `000000`），再把 `000000` 重置成「等待開始」並放回 3 個假同學和示範 4D 分數；其他題庫、競賽完全不動
- 新增 **`npm run reset -- 賽場代碼`**（`backend/db/reset.js`）：只重置那一場，學生、對話、答案、提示、4D 分數清掉，回到「等待開始」，方便從頭測流程
- 共用的重置邏輯在 `backend/db/competitionReset.js`
- `backend/README.md` 更新說明

**為什麼：**
- 舊版 seed 會 TRUNCATE 全部表：2026-12-03 中午有人跑了舊版 seed，大家建的題庫、競賽都不見了（決定重建，不還原備份）
- 測流程時拿「已經結束」的競賽會被一直往後跳畫面，要能把單一場重置成等待開始

**怎麼跑起來 / 怎麼驗證：**
- 已實際測過：`reset` 只清那一場（其他題庫、競賽數量不變），找不到代碼或沒給代碼都不改任何東西；新的 `seed` 連跑兩次結果一樣，只有 `000000` 被重置
- **大家抓到這版之前，請先不要跑 `npm run seed`**（舊版會清空全部）

**還沒做完 / 下一步：**
- 被清掉的題庫要重新建立

### 2026-12-03｜苡瑄（Claude Code 協助）｜把最新的 main 合併進 stuFE_1

- 合併 main 新的 22 個 commit（學生端接 AI、教師推播提示、4D 逐則評分、題庫改編等），解決 4 個衝突，兩邊的改動都保留：
  - `api/teacher.js`：同時保留 `getFourD`（3.6）和 `sendHint`／`getHints`（3.7）。
  - `screens/Arena.jsx`：同時 import `controlCompetition` 和 `LiveHints`；推播提示按鈕留在監控台工具列。
  - `docs/system-flow.md`：學生端加回「自己的即時 4D 分數」說明，提交那行維持「監控台不再顯示繳交情況」；後台監控維持這邊比較完整的 4D 說明（已包含逐則評分）。
  - `docs/CHANGELOG.md`：兩邊紀錄都保留。
- 驗證：`npx vite build` 通過；preview 進監控台，地圖主畫面、4D 卡片、投影按鈕、推播提示都正常。

### 2026-12-02｜苡瑄（Claude Code 協助）｜投影分成「投影題目」「投影全班答案」

- `screens/Arena.jsx`：原本一個「投影（測試）」按鈕拆成「投影題目」「投影全班答案」。兩個共用同一個投影視窗：投影中按另一個就直接切換內容（視窗留在投影螢幕上、全螢幕不會跑掉），按正在投影的那個（顯示「結束投影…」）就關掉。
- `components/ProjectorWindow.jsx`：`ProjectorView` 多一個 `mode`（'question'／'answers'），只畫那一種內容；視窗標題跟著內容變。`projector.css`：只投題目時字再大一點。
- `docs/system-flow.md`：更新投影說明（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假視窗測：投影題目 → 切到全班答案（視窗沒被關、內容和標題都換）→ 再按一次結束；`npx vite build` 通過。

### 2026-12-02｜苡瑄（Claude Code 協助）｜修好「投影」視窗一打開就被關掉

- 原因：開發模式的 React StrictMode 會故意把 effect 先清掉再跑一次，而 `ProjectorWindow` 在清掉時會關視窗，所以投影視窗一開就被關。之前用 iframe 代替新視窗測，iframe 的 `close()` 沒作用，所以沒測出來。
- `components/ProjectorWindow.jsx`：effect 清掉時不再關視窗；改成先同步開視窗（不先 await 詢問螢幕權限，避免超過使用者操作時效被當成廣告擋掉），開好後再把視窗搬到第二個螢幕（`moveTo`／`resizeTo`）。
- `screens/Arena.jsx`：關視窗改由監控台負責——按「結束投影」或離開監控台時才關。
- 驗證：preview 開發模式（有 StrictMode）用會記錄 `close()` 的假視窗測：打開後 2.5 秒仍在、內容正常，按結束投影才關一次；`npx vite build` 通過。實際接第二個螢幕還沒測。

### 2026-12-02｜苡瑄（Claude Code 協助）｜知識地圖表格的圓點可以點開看回答；即時動態拿掉已提交

- `components/KnowledgeMap.jsx`：表格模式（面向 × 隊伍）的彩色圓點改成按鈕，點了在那一列下面展開那隊的回答（同學名字、隊伍、面向、回答內容），再點同一個點或按 × 收起；點別的點直接換。資料用原本心智圖分支的 `node.answers`。
- `teacher-theme.css`：圓點 hover 放大、選中加外框、展開的回答卡片樣式。
- `screens/Arena.jsx`、`data.js`：即時動態拿掉「已提交」這種事件（示範資料那筆和對應圖示）。
- `docs/system-flow.md`：補上兩點（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 切到表格，點 A 隊圓點顯示回答、點 B 隊換成 B 隊、再點一次收起；即時動態沒有「已提交」；`npx vite build` 通過。

### 2026-12-02｜苡瑄（Claude Code 協助）｜監控台拿掉「繳交情況」

- `screens/Arena.jsx`：刪掉「更多即時資訊」的「繳交情況」卡片、它的視窗，和只給它用的已提交人數計算。剩下即時動態、改善建議、各組平均 4D 三張卡片。
- `teacher-theme.css`：「更多即時資訊」改一排 3 張（窄螢幕一排 1 張）。
- `docs/system-flow.md`：拿掉監控台的繳交情況（共用檔案，PR 時請相關組員 review）。學生端的「提交」本身沒動。

### 2026-12-02｜苡瑄（Claude Code 協助）｜監控台新增「投影（測試）」

- 新增 `pages/teacher/components/ProjectorWindow.jsx`＋`projector.css`：按監控台工具列的「投影（測試）」另開一個視窗，只顯示詳細題目和全班答案（依面向分組、只標隊伍代號不顯示姓名），給接投影機／外接螢幕時投給全班看。
  - 用 `createPortal` 把畫面畫進新視窗，所以跟監控台的資料即時同步；打開時把目前頁面的樣式複製過去。
  - 偵測到延伸螢幕且瀏覽器支援（Chrome、Edge 的 `getScreenDetails`）時，經老師允許直接開在另一個螢幕並蓋滿；否則開一般視窗，視窗內有「全螢幕」按鈕。
  - 再按「結束投影」或離開監控台會一起關掉；老師自己關掉視窗，按鈕也會變回來。瀏覽器擋彈出視窗時跳提示。
- `screens/Arena.jsx`：加按鈕和投影視窗。`teacher-theme.css`：投影中按鈕變青色。`docs/system-flow.md`：補投影說明（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 的瀏覽器會擋自動點出的彈出視窗（有正確跳提示），改用頁面內的 iframe 代替新視窗測：題目、全班答案、即時更新、結束投影都正常；`npx vite build` 通過。實際接第二個螢幕還沒測。

### 2026-12-02｜苡瑄（Claude Code 協助）｜監控台主畫面改成集體知識地圖，4D 移到下方卡片

- `screens/Arena.jsx`：集體知識地圖直接放在監控台主畫面（原本要點「更多即時資訊」的卡片開視窗）；「各組平均 4D 能力」改成「更多即時資訊」裡的一張卡片（顯示幾組已有評分、全班平均），點了用視窗打開，點一組再疊一層看組員。
- `components/LiveFourD.jsx`：拆成 `useFourD`（抓資料、每 5 秒輪詢，Arena 一進監控台就開始，卡片摘要也要用）和 `LiveFourD`（只負責顯示），另有 `summarizeFourD` 給卡片摘要。
- `teacher-theme.css`：4D 卡片色調、視窗裡的 4D 版面。`docs/system-flow.md`：補監控台版面（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的後端回應進監控台，主畫面是地圖、4D 卡片摘要正確、點開視窗和組員視窗正常，按 Esc 只關上面那層；`npx vite build` 通過。

### 2026-12-02｜苡瑄（Claude Code 協助）｜監控台 4D 卡片標明是「組平均」

- `LiveFourD.jsx`：標題改「各組平均 4D 能力（即時）」，每張組卡的總分前加「組平均」，人數旁多顯示「M 人有分數」（組平均只算有分數的組員，跟後端 3.6 的算法一樣）。
- `teacher-theme.css`：「組平均」小字樣式。`docs/system-flow.md`：同步說明（共用檔案，PR 時請相關組員 review）。

### 2026-12-02｜苡瑄（Claude Code 協助）｜監控台「隊伍戰況」改成各組即時 4D 能力

- 新增 `pages/teacher/components/LiveFourD.jsx`：監控台的「隊伍戰況」整塊換成「各組 4D 能力（即時）」。
  - 每組一張卡片：4D 總分（/100）＋委託、描述、辨識、盡責四條長條（各 /25），分數最低的維度用黃色標「待加強」；右上角顯示全班平均。
  - 點一組 → 彈出視窗列出組員個人的 4D，可切換「整體／階段一（原因）／階段二（解方）」。還沒被評過的顯示「還沒有評分」。
  - 接後端的競賽每 5 秒呼叫一次 `GET /teacher/competitions/:id/fourd`（規格見 `docs/api-teacher-competition.md` 3.6），離開監控台就停；示範競賽用 `data.js` 新增的 `DEMO_FOURD`。
- `api/teacher.js`：新增 `getFourD(competitionId)`（共用的 API 檔，PR 時請寫這支檔案的組員 review）。
- `screens/Arena.jsx`：拿掉原本的隊伍戰況區塊，改放 `<LiveFourD />`。`teacher-theme.css`：新增 `lf-*` 樣式。
- `docs/system-flow.md`：後台監控補上即時 4D，並把「競賽中不做即時 4D」改成只有解方、幻覺不即時評（共用檔案，PR 時請相關組員 review）。
- 驗證：preview 用假的後端回應進監控台，卡片、點開組員視窗、切換階段、5 秒自動更新都正常；`npx vite build` 通過。

### 2026-12-02｜苡瑄（Claude Code 協助）｜題庫卡片統一大小

- `teacher-theme.css`：首頁題庫卡片不管內容多寡都一樣高——標題固定 2 行高（多的截斷）、內容固定 3 行高、標籤固定 1 行（放不下的藏起來），網格每一排一樣高（`grid-auto-rows: 1fr`）。原本卡片高度跟著內容變，只有同一排會對齊。

### 2026-12-02｜苡瑄（Claude Code 協助）｜監控台「開始競賽」接後端，首頁標籤跟著變

- `screens/Arena.jsx`：
  - 「開始競賽」：接後端的競賽（有 `competitionId`）會先呼叫 `POST /teacher/competitions/:id/start`（`api/teacher.js` 的 `controlCompetition`），成功才切成作答中，失敗跳提示、畫面不變；送出中按鈕停用。成功後用新的 `onStatusChange` 通知 TeacherApp。
  - 一進監控台照後端狀態決定樣子：已經開始過的（running／paused）直接是作答中，不會又出現「開始競賽」。
- `TeacherApp.jsx`：新增 `handleCompetitionStatus`，把那場競賽的 `serverStatus` 改成 running，首頁卡片標籤從「未開始」變「進行中」；監控台設定加上 `serverStatus`。
- `docs/system-flow.md`：補上標籤依「開始競賽」變化（共用檔案，PR 時請相關組員 review）。

**還沒接：** 暫停／恢復、加時、開始第 2 回合、結束目前還是只改監控台畫面，沒有呼叫後端。

### 2026-12-02｜苡瑄（Claude Code 協助）｜題庫卡片青色微光再加濃

- `teacher-theme.css`：`.nh-bank-card` 頂部青光濃度 .18 → .28、往下延伸到 58%（原本 50%），邊框 .40 → .55，滑鼠移上去的青色陰影 .22 → .30。

### 2026-12-02｜苡瑄（Claude Code 協助）｜題庫卡片青色微光加濃

- `teacher-theme.css`：`.nh-bank-card` 頂部青光濃度 .09 → .18、往下延伸到 50%（原本 42%），邊框 .22 → .40，滑鼠移上去的青色陰影 .14 → .22。（已建立的競賽卡片有自己的綠色設定，不受影響。）

### 2026-12-02｜苡瑄（Claude Code 協助）｜教師首頁「進行中的競賽」改名「已建立的競賽」，卡片加狀態標籤

- `screens/NewHome.jsx`：區塊標題、空白提示、載入文字的「進行中的競賽」改成「已建立的競賽」。每張卡片右上角加狀態標籤：還沒按「開始競賽」（後端 status = waiting）是灰色「未開始」，開始之後（進行中、暫停中、待確認評分）是紅色「進行中」。卡片內原本「等待開始・已加入…」的狀態文字拿掉，避免跟標籤重複。
- `teacher-theme.css`：新增 `.nh-comp-status`（`idle` 灰、`live` 紅）標籤樣式。
- `TeacherApp.jsx`、`teacher.css`：註解裡的名稱跟著改。
- `docs/system-flow.md`：教師首頁段落改名並補上狀態標籤（共用檔案，PR 時請相關組員 review）。

### 2026-12-02｜苡瑄（Claude Code 協助）｜進行中的競賽卡片綠色微光加濃

- `teacher-theme.css`：`.nh-comp-card` 頂部綠光濃度 .10 → .20、往下延伸到 50%（原本 42%），邊框 .26 → .45，滑鼠移上去的綠色陰影 .14 → .22。

### 2026-12-02｜苡瑄（Claude Code 協助）｜進行中的競賽卡片微光改成綠色

- `teacher-theme.css`：首頁「進行中的競賽」卡片的頂部微光、邊框和滑鼠移上去的效果改成綠色（`--d3` #5CFFB1，跟「進行中」狀態點同色），題庫卡片維持青色，兩種卡片一眼分得出來。

### 2026-12-02｜苡瑄（Claude Code 協助）｜教師端進行中的競賽卡片也改成頂部微光

- `teacher-theme.css`：首頁「進行中的競賽」卡片（`.nh-comp-card`）套用跟題庫卡片一樣的頂部微光底色、淡青色邊框和滑鼠移上去的效果。

### 2026-12-02｜苡瑄（Claude Code 協助）｜監控台開始／暫停按鈕的圖示置中

- `teacher.css`：`#pauseBtn` 改成 inline-flex、上下置中；原本圖示照文字基線對齊，底邊貼在基線上看起來偏上（▶ 恢復、⏸ 暫停、▶ 開始競賽都會這樣）。

### 2026-12-02｜苡瑄（Claude Code 協助）｜教師端題庫卡片改成「頂部微光」底色

- `teacher-theme.css`：首頁題庫卡片（`.nh-bank-card`）上緣加一層淡青色漸層往下淡出，底色 `#161B2B`、邊框帶淡青色；滑鼠移上去邊框變亮青色、陰影改成青色光。從六款底色（目前／亮一階／毛玻璃／頂部微光／深藍灰／標籤色條）比較後選的。

### 2026-12-02｜苡瑄（Claude Code 協助）｜教師監控台：開始和暫停合成同一顆按鈕

- `screens/Arena.jsx`：上方原本「暫停」的位置改成同一顆按鈕，依階段變化：等待開始時是「開始競賽」，回合之間是「開始第 N 回合」，作答中是「暫停」／「恢復」，評分中和全部結束時是停用的「暫停」。下方提示列拿掉原本的「開始競賽 →」「開始第 N 回合 →」按鈕，文字改成提醒按上方的按鈕。
- `screens/Arena.jsx`：接後端的競賽沒有「每組上限」，原本會顯示「每組上限 undefined 人」；改成沒有這個值就不顯示。
- `teacher.css`：開始狀態用主色亮青（`#pauseBtn.start`，要用 id 選擇器才蓋得過原本暫停的橘色）。

### 2026-12-02｜苡瑄（Claude Code 協助）｜教師端首頁＋選單按鈕改成亮青色底

- `teacher.css`：首頁底部「＋」打開後的「新增題庫」「發起競賽」兩顆按鈕，改成跟中間＋／✕ 一樣的亮青色底（`var(--accent)`）、深色字、下方實心陰影；滑鼠移上去稍微變亮上浮，按下去往下壓。

### 2026-12-03｜Celine-MuMu（Claude Code 協助）｜學生端接上 AI：回答 AI、答案判斷＋ migration 006
**做了什麼：**
- **AI 回覆**：`POST /student/messages` 改呼叫 AI 層的 `askAnswerAI`（帶著這個階段之前的對話）；刪掉假回覆的 `Services/aiService.js`；AI 沒回應回 `502 AI_UNAVAILABLE`
- **答案判斷**：`POST /student/answers` 改成 AI 層的 `judgeAnswers`（看意思、會判斷答非所問）＋ `scoreAnswers` 算分，判斷理由存進 `stu_ans.reason`
  - 新增 `Services/answerJudge.js`：`AI_MODE` 沒設（mock）或 AI 失敗時，改用原本的文字比對（`answerMatch.js`），學生送出不會失敗
  - AI 判斷時不鎖資料庫；判斷完才鎖住、讀最新狀態、算分寫入（判斷的幾秒內別組先搶答了一樣的，改成重複）
- **資料庫 `006`（已經套用到 AWS）**：4D 每則評分要的 `score_4d_state`（JSON 評分紀錄，每個學生每個階段一份）、`score_4d` 加 `stu_ans_id`／`time`、`mess_id` 可以空（兩個剛好一個有值）
  - ⚠️ `score_4d` 每一列的意思變成「到這則為止的累積分數」，教師端 4D API 要改成取最新一組（第 3 塊一起改）

**為什麼：**
- 學生端的 AI 回覆和答案判斷原本是假的；AI 組員的 AI 層已經準備好

**怎麼跑起來 / 怎麼驗證：**
- `.env` 要有 `AI_MODE=nova`（見 `backend/README.md`「用真的 AI」）
- 已用真的 AI 實際測過：AI 回覆約 3.6 秒、6 個列點；答案判斷約 4 秒，「供應商為了省錢讓員工加班太久」對到基本答案「為壓低成本讓員工超時工作」、「謝謝你的回答」判成答非所問、別組換句話說判成重複；假 AI 模式也測過不會壞；測完已刪掉測試資料

**還沒做完 / 下一步：**
- 4D 評分：學生每送一則訊息／每送一次答案，在背景呼叫 `update4DMessage`／`update4DAnswer`（同一個學生要排隊）
- 排名、成績單、教師端 4D 都要等 4D 評分

### 2026-12-02 · Claude Code（協助 AI 邏輯負責人亭慧，基本答案：意思相近的合併成一格）
**做了什麼：**
- `backend/Services/ai/baseline.js`：
  - 整理基本答案的指示寫明「意思相同**或相近**的合併成一項」，附例子與「不同主體、不同機制才分開」的界線。
  - 新增第二步 `mergeSimilar`：每個階段的清單再請 AI 檢查一次，把相近的合併並寫一句代表說法；
    `applyMerge` 防呆（編號不存在或重複的忽略、沒分到組的項目保留原樣；AI 回傳看不懂就維持原清單）。
  - `generateBaseline` 的呼叫方式與回傳格式不變（`baselineService.js` 不用改）。
- 新增 `baseline.test.js`（4 個測試）；`backend/Services/ai/README.md`、`docs/scoring-design.md` 第二節同步。

**為什麼：**
- 用 AI 測試時問到 14 個基本答案，其中 3 個意思相近，應該算同一個基本答案（同一格）。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`：26 個測試全過；`node makeBaseline.js`（mock）正常。
- 真的模型：`AI_MODE=nova node makeBaseline.js` 看合併後的清單。

**還沒做完 / 下一步：**
- 用真的模型重跑一次同一題，確認相近項目有被合併、不同的項目沒有被誤併。

### 2026-12-02 · Claude Code（協助 AI 邏輯負責人亭慧，回答 AI 一律列點）
**做了什麼：**
- `backend/Services/ai/answerAI.js`：
  - 回答 AI 的指示改成**一律用列點**：每點「- 」開頭、一句能單獨看懂的完整的話（約 15～50 字）、不分子項目、不加粗體或總結；追問、查證、修改時也用列點。
  - 新增 `normalizeBullets`：模型用「1.」「*」「•」「（1）」開頭或加粗體時，自動整理成「- 」開頭，後端才拆得出列點；`askAnswerAI` 存進對話前會先整理。
  - 新增 `toIntroAndPoints(內容)`：拆成後端要的 `{ intro, points }`（跟 `Services/aiService.js` 的回傳格式一樣）。
- 新增 `answerAI.test.js`（3 個測試）；`backend/Services/ai/README.md`、`docs/ai-roles.md` 同步。

**為什麼：**
- 學生要從 AI 的列點勾選答案再送出，列點要格式一致、每點都能單獨當一個答案。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`：22 個測試全過。

**還沒做完 / 下一步：**
- 後端的 `Services/aiService.js` 目前還是假回覆；接真的 AI 時改呼叫 `askAnswerAI`，再用 `toIntroAndPoints` 拆成 `{ intro, points }`。
- 換真的模型後實際試幾次，確認列點長度與格式。

### 2026-12-02 · Claude Code（協助 AI 邏輯負責人亭慧，AI 層算好回合分數、資料庫只負責存）
**做了什麼：**
- 新增 `backend/Services/ai/round4D.js`：後端用的入口 `update4DMessage`／`update4DAnswer`（評分 AI 判斷這一則 → 更新累計 → 套公式），
  回傳 `rows`（`score_4d` 的 D1～D4，＝到目前為止的回合分數）與 `state`（一份 JSON，記每則每個指標的判斷與理由，下次交回來）；
  `finish4D` 給練習「要提示」提早結束重算；`emptyState` 給第一則之前用。
- 新增 `round4D.test.js`（4 個測試：逐則更新、JSON 存取後繼續算、完成順序亂掉、練習未觀察到）；`try4D.js` 改成示範後端的呼叫方式。
- `backend/Services/ai/README.md`、`docs/scoring-design.md` 第四節「後端要注意」改成：AI 層算好、資料庫只存 `rows` 與 `state`，
  最後一筆 `score_4d` 就是回合分數；說明為什麼不能「每則存 D 再平均」、為什麼不讓模型算分。

**為什麼：**
- 亭慧決定由 AI 層負責判斷＋算分、資料庫只負責存，又要維持「先平均指標、再套公式」的算法。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`：19 個測試全過；`node try4D.js` 示範每則存進 `score_4d` 的分數。

**還沒做完 / 下一步：**
- 後端：每位學生、每個階段加一個存 `state` 的 JSON 欄位；同一位學生的評分依訊息順序排隊呼叫。

### 2026-12-02 · Claude Code（協助 AI 邏輯負責人亭慧，4D 改成逐則評分、回合取平均＋AI 層程式）
**做了什麼：**
- `docs/scoring-design.md` 第四節「計分方式」改寫：
  - **逐則評分**：每則學生訊息只評「這一則」，前面的對話當背景；送出答案時另外評一次盡-4；**回合分數＝平均**，回合結束不另外評。
  - 新增「**看觸發條件有沒有出現**」的說明：每個指標都有一個前提，前提成立才算有機會；不成立＝不適用、不進平均；成立但沒做＝0；
    不確定時算有機會；整回合都不適用＝0（練習「要提示」提早結束＝未觀察到）。指標表加「**觸發條件**」欄。
  - 公式：先算每個指標在有機會那幾則的平均，再套原本的維度公式；盡-1 任何一則觸發扣一次 5 分；附例子與後端注意事項。
  - 第一、五、七、九、十節同步；取代上一則的「回合中最後一次評分＝回合分數」。
- `docs/system-flow.md`、`docs/ai-roles.md`、`docs/api-teacher.md` 同步。
- AI 層（`backend/Services/ai/`）：
  - `indicators4D.js`：每個指標加 `trigger`（觸發條件），判斷卡改成單則的 0／1／2；盡-4 改標 `answerOnly`。
  - `fourD.js`：`judge4D` 拆成 `judge4DMessage`（評最後一則，可回 `na`）與 `judge4DAnswer`（只評盡-4）；判斷卡放固定 system prompt（方便提示快取）；
    `normalizeMessage`／`normalizeAnswer` 防呆（不適用沒理由→0 等）；練習可用 `only` 只評適用指標。
  - `score4D.js`：`score4D` 改成 `scoreRound(items, { only, missingAs })`，依上面規則算回合／即時分數。
  - `score4D.test.js` 改寫（逐則平均、不適用、整回合不適用、盡-4、盡-1、練習 only、normalize）；`try4D.js` 改成逐則示範；`README.md` 更新。

**為什麼：**
- 團隊確認 4D 的意思是「每則各評一次、最後取平均」，並要求把「觸發條件」寫進規格。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`：15 個測試全過。
- `node try4D.js`：mock 示範每則之後的即時分數與回合分數（數字跟 scoring-design 第四節的例子一致）。

**還沒做完 / 下一步：**
- 後端：每則呼叫 `judge4DMessage`、送出答案呼叫 `judge4DAnswer`；**每次的指標判斷要存下來**（回合分數要重新平均），`score_4d` 每則存一組即時分數。
- 判斷卡改成單則版本後，要用真實對話驗證 AI 判斷觸發條件準不準（尤其「不適用」會不會被濫用）。

### 2026-12-02 · Claude Code（協助 AI 邏輯負責人亭慧，scoring-design 補 4D 算分說明、解方評分改成現行規則）
**做了什麼：**
- `docs/scoring-design.md`：
  - 第四節「計分方式」補完整的 4D 算分說明（給後端）：各維度核心／進階指標、AI 回傳欄位、程式防呆、公式與例子、後端注意事項。
  - 第二節「基準答案」改成現行的**基本答案**：回答 AI 問 3 次、整理成每階段不重複的面向清單，一個面向一格（`basic_ans`）。
  - 第三節「解方評分」改成現行規則（2026-11-26 確認）：基本答案這組第一次 **0.5**、全班第一個提出的新答案 **1**、重複／答非所問 **0**；
    小組解方分數＝加總；附例子。舊的 A／B／C／D（含幻覺扣分）移除。
  - 第六、七、十二節同步；第九節練習困難題的解方回饋標「待定」；第十一節標註改版後地圖已改成基本答案板＋公開搶答區。

**為什麼：**
- 4D 算分要跟後端講解；解方評分的文件還停在舊版，跟 AI 層程式（`grader.js`、`scoring.js`）與 `docs/api-student.md` 不一致。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改；內容對照 `backend/Services/ai/scoring.js`、`grader.js`、`score4D.js`、`indicators4D.js`。

**還沒做完 / 下一步：**
- 練習困難題的解方回饋、第十一節舊地圖設計要不要保留，待亭慧決定。

### 2026-12-02 · Claude Code（協助 AI 邏輯負責人亭慧，4D 改成每則訊息評一次）
**做了什麼：**
- `docs/scoring-design.md`：
  - 第四節「暫定評分與正式評分」改成「評分時機：每則訊息評一次」：學生每送出一則訊息（競賽上傳答案、練習按提交時也各一次），
    評分 AI 看**到目前為止的整段對話**評一次；**回合中最後一次的評分就是回合分數**，回合結束不另外評；學生看得到自己的、老師看得到全班。
    盡-4 在送出答案／成果前評 0。
  - 第一、七、十、十一節同步；第九節（練習）：回合 1 也有即時分數，即時行為標籤改由每則評分提供，偵測 AI 只剩回合 2 以後的「建議提交」；
    「要提示」不再藏成「已記錄」。
- `docs/system-flow.md`：競賽學生端看得到自己的即時 4D、老師監控台看得到全班；練習評分改成每則一次。
- `docs/ai-roles.md`、`docs/ai-api-setup.md`：評分引擎呼叫時機改成每則；練習偵測 AI 改成「建議提交偵測 AI」；費用估算提醒。
- `docs/api-teacher.md`、`backend/Services/ai/README.md`：監控台說明、`judge4D` 呼叫時機（一律 `isFinal: true` 並帶目前已送出的答案）、
  `score_4d` 維持每則訊息一組（跟目前資料表一致）。

**為什麼：**
- 團隊決定改回每則訊息評一次，讓學生與老師即時看到 4D；競賽與練習都改，回合結束不另外評。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，程式碼未改。

**還沒做完 / 下一步：**
- 後端（芷琳、Celine-MuMu）：學生每送出一則、上傳答案時呼叫 `judge4D`，寫入 `score_4d`；排名與報表取每位學生每階段最後一組。
- 學生端（芊穎）：競賽與練習顯示自己的即時 4D；練習回合 1 也顯示、拿掉「已記錄」。教師端（苡瑄）：監控台顯示全班即時 4D。
- 費用：評分 AI 呼叫次數大增，上線前用模擬對話估算並開提示快取。
### 2026-12-03｜Celine-MuMu（Claude Code 協助）｜基本答案接上真的 AI（Amazon Nova）：設定說明
**做了什麼：**
- `backend/.env.example` 預設 `AI_MODE=nova`、`NOVA_MODEL=us.amazon.nova-2-lite-v1:0`；`backend/README.md` 加「用真的 AI」
- 程式不用改：新增題庫時本來就會呼叫 AI 層的 `generateBaseline`，之前只是預設用假 AI（mock）

**為什麼：**
- 讓組員也能用真的 AI 產生基本答案

**怎麼跑起來 / 怎麼驗證：**
- **已經有 `.env` 的組員**：在 `.env` 加 `AI_MODE=nova` 和 `NOVA_MODEL=us.amazon.nova-2-lite-v1:0` 兩行，重開後端
- 已實際測過：Nova 回一句話 1.9 秒；新增題庫「超商咖啡大排長龍」約 22 秒產生原因 6 格、解方 14 格（測完已刪掉）

**還沒做完 / 下一步：**
- AI 產生的解方太多、有意思重複的（例：「自助結帳機」和「引入自動結帳系統」），請串 AI 的組員調整 `baseline.js`：意思相近的合併
- 學生端的 AI 回覆、答案判斷、4D 評分還是假的
### 2026-12-03｜Celine-MuMu（Claude Code 協助）｜題庫改編（複製別人的公開題庫成自己的）
**做了什麼：**
- 後端 `POST /teacher/issues/:id/fork`（`api-teacher-competition.md` 2.5.5）：複製一份成自己的，`source_issue_id` 指回原本那份；**原本那份不動**；基本答案一起複製（原本那份還沒產生好就改由 AI 產生）
- 題庫列表／詳情多回傳 `source`（改編自哪一份、誰的）
- 教師端：「改編成我的版本」→「另存為我的改編版本」接後端；題庫詳細顯示「改編自 ○○ 的『△△』」；改編視窗拿掉「會出現在原題庫的版本紀錄」（版本紀錄還沒做）

**為什麼：**
- 第二批的題庫改編；資料庫不用改（`issue.source_issue_id` 在 002 就有了）

**怎麼跑起來 / 怎麼驗證：**
- 已實際測過：改編後多一份自己的、原本那份標題／內容／基本答案／更新時間都沒變、改編別人的私人題目會被擋、原本那份還沒好時改由 AI 產生；畫面上也走過一次；測完已刪掉測試資料

**還沒做完 / 下一步：**
- 題庫版本紀錄：要新增資料表，規則待討論

### 2026-12-03｜Celine-MuMu（Claude Code 協助）｜教師推播提示（後端＋學生端收＋教師端送）
**做了什麼：**
- 後端：`POST`／`GET /teacher/competitions/:id/hints`（推給全班或某一組、看已送出的）、`GET /student/hints`（推給全班的＋自己這組的）；資料存在 `hint`（migration 004）
- 學生端：賽場每 2 秒拿提示（`useArenaSync.js`），多了一則就跳出「老師傳來提示」的視窗（芊穎做好的視窗）
- 教師端：監控台加「推播提示 ▾」（`components/LiveHints.jsx`），**只在真的競賽出現**：選全班或第幾組、打字、送出，下面列已送出的
- 文件：`api-teacher-competition.md` 3.7、`api-student.md` 8.5

**為什麼：**
- 第二批的第一項；資料表在 004 已經建好

**怎麼跑起來 / 怎麼驗證：**
- 已在瀏覽器實際走過：老師推給第 2 組 → 第 2 組學生幾秒內跳出提示視窗；API 也測過推給全班／某一組、別組看不到、組別超出範圍、比賽結束後不能推、別的老師不能推；測完已刪掉測試資料

**還沒做完 / 下一步：**
- 監控台原本的「提示條待送清單」還是假資料，串監控台時再決定要不要跟「推播提示」合併

### 2026-12-03｜Celine-MuMu（Claude Code 協助）｜stu_ans 加 result（基本／新的／重複／答非所問）
**做了什麼：**
- 資料庫 `005`（**已經套用到 AWS**）：`stu_ans` 加 `result`（`basic`、`public`、`duplicate`、`none`），必填；舊資料已照原本規則補上
- 送答案的 API 寫入 `result`；`summary` 多 `noneCount`（答非所問，串 AI 之後才會出現）
- 公開搶答區（學生端、教師監控台）改成直接看 `result = 'public'`
- 學生端送出後的提示多「跟題目無關 N 項」
- `docs/api-student.md` 補上 `result` 的說明

**為什麼：**
- 「重複」和「答非所問」都是沒對到基本答案、0 分，只看 `basic_ans_id`、`score` 分不出來；串 AI 之後 `result` 就是 AI 的判斷結果

**怎麼跑起來 / 怎麼驗證：**
- ⚠️ `005` 跑完後 `result` 是必填，**舊版程式送答案會失敗，請抓最新 main**
- 已實際測過：基本答案存 `basic`、新想法存 `public`、別組送一樣的存 `duplicate`；搶答區、監控台只列 `public`；測完已刪掉測試資料

**還沒做完 / 下一步：**
- `none` 要等 AI 接進送答案（`grader.js`）才會出現
### 2026-12-03｜芊穎（Claude Code 協助）｜loading 固定在畫面正中間、小地方改一般轉圈圈；標籤必填＋自訂標籤進標籤庫

- 先把最新 `main`（Celine 的教師端 4D API）合進 `trFE_1`，只有 `CHANGELOG.md` 衝突，兩邊都保留。
- **loading**（`components/CuteLoader.jsx`）：
  - 可愛的小星球一律固定在**視窗正中間**（`createPortal` 掛到 body、`position: fixed`），捲動也不會跑掉；不擋滑鼠，上方選單列還是可以點。
  - 小地方（題庫詳細的基本答案載入中、AI 產生基本答案中）改用一般的轉圈圈＋一行字（新增 `Spinner`），不再用小星球。
- **標籤必填**（`components/LibraryModals.jsx`）：沒選任何標籤不能存檔，顯示「請至少選一個標籤」；也照後端限制檢查最多 10 個、每個最多 20 字。
- **自訂標籤進標籤庫**：打開新增／編輯題庫視窗時跟後端拿標籤庫（`GET /teacher/labels`），預設主題標籤下面多一組「自訂」，列出老師們用「其他」新增過的標籤，可以直接點。用「其他」打的新標籤存檔後，後端本來就會自動加進標籤庫，所以下次就出現在「自訂」；首頁「標籤分類」也會列出它。**後端不用改。**
- 編輯舊題庫時，原本的標籤都是已選狀態（以前不在預設裡的會被丟進「其他」輸入框，現在直接變成「自訂」裡已選的按鈕）。
- `teacher.css`：loading 改固定置中、轉圈圈樣式。`docs/system-flow.md`「八」同步更新（共用檔，需 review）。

**怎麼驗證：** 前後端都開 → T001 登入（loading 在畫面正中間）→「＋」新增題庫：不選標籤按建立會擋下；按「其他」打一個新標籤建立 → 再開一次新增題庫，「自訂」裡有它；首頁「標籤分類」也有。已用 Playwright（模擬後端）跑過，console 沒有錯誤。

**還沒做完 / 下一步：**
- 「自訂」會列出**所有**公開題庫上用過的標籤，標籤多了以後可能要分頁或排序（例如依使用次數）。

### 2026-12-02｜芊穎（Claude Code 協助）｜教師端等後端時顯示可愛的 loading

- 新增 `components/CuteLoader.jsx`：一顆有表情的小星球（青紫漸層、光環、腮紅）上下彈跳、會眨眼，旁邊一顆小星星繞著轉，下面一句提示每 2.4 秒換一句，後面三個點在跳。有大（整塊區域）、小（跟文字同一列）兩種尺寸；系統開「減少動態效果」時不跑動畫。
- 用在原本空白或只有幾個字的地方：
  - 重新整理時確認登入（原本整頁空白）：「正在確認你的身分」…
  - 登入後第一次讀題庫和競賽（原本會先顯示「你還沒有題庫」「目前沒有進行中的競賽」，讓人以為資料不見）：首頁、歷史競賽紀錄都先顯示 loading，「＋」也等資料到了才出現；之後新增、修改完重新讀不會再顯示，免得畫面一直閃
  - 單場歷史詳細（原本「讀取中…」）
  - 題庫詳細的基本答案（原本「載入中…」），以及 AI 產生基本答案中（原本一行字，保留「真的 AI 可能要幾十秒」當其中一句提示）
- `TeacherApp.jsx`：新增 `dataLoaded`；`teacher.css`：loading 樣式與動畫。

**怎麼驗證：** 後端開著時重新整理教師端、登入、點題庫、點歷史詳細，網路慢一點就看得到；也可以在瀏覽器開發者工具 Network 把網速調成「Slow 3G」。已用 Playwright（模擬後端、每個回應延遲 2.5 秒）確認五個地方都會出現、資料到了就消失，載入中不會先跳「你還沒有題庫」，console 沒有錯誤。

### 2026-12-02｜芊穎（Claude Code 協助）｜標籤按鈕文字縮短、歷史紀錄改用題庫超連結並移到頭像選單、拿掉表情符號與難度標籤

1. `screens/NewHome.jsx`：「標籤分類：全部」改成只寫「標籤分類」（有勾選時按鈕會亮起來，滑鼠移上去看得到選了哪些）。
2. `screens/History.jsx`：拿掉「代碼」，競賽名稱改成題庫的超連結（點了開題庫詳細，不會進單場詳細）；點列的其他地方或用鍵盤 Enter 進單場詳細。`screens/HistoryDetail.jsx` 標題列也拿掉代碼。
3. 「＋」選單的「新增題庫」「發起競賽」拿掉 📚、🏁。
4. `library.js`：預設標籤拿掉「難度」那組，只剩主題。難度要依作答分數評出來，還沒用來比賽過的題庫不會有難度。舊題庫原本的難度標籤（例如「困難」），編輯時會出現在「其他」。
5. 「查看歷史競賽紀錄」從首頁移到右上角頭像選單（`components/Topbar.jsx`，在「登出」上面）；首頁標題旁的按鈕和它的樣式拿掉。
- `docs/system-flow.md`「八」同步更新（共用檔，需 review）。

**怎麼驗證：** 前後端都開 → T001 登入 → 頭像 › 歷史競賽紀錄 → 點競賽名稱開題庫、點列的其他地方進單場詳細。已用 Playwright（模擬後端回應）跑過五項，console 沒有錯誤。

**還沒做完 / 下一步：**
- 依作答分數自動評難度的規則還沒定，要跟亭慧（評分設計）討論。

### 2026-12-02｜芊穎（Claude Code 協助）｜歷史競賽紀錄精簡欄位、可以點進單場詳細；排序按鈕文字縮短

- **歷史競賽紀錄**（`screens/History.jsx`）：拿掉「分組」「時間設定」，「結束時間」改成「競賽日期」（有開始時間用開始那天，沒有就用結束那天）；整列變成可以點的按鈕，右邊有箭頭。
- **新增單場詳細頁**（`screens/HistoryDetail.jsx`，內容先暫定，之後可以再調）：
  - 題目、代碼、競賽日期、看題庫
  - 數字卡：作答平均分數、平均 4D 分數、比賽時長、參賽人數／應到、組數、每階段時間
  - 各組成績：依總分排名（前三名名次上色），成員（滑鼠移上去看送出幾次答案、幾則對話）、原因／解方各答出幾格基本答案、總分；沒分到組的人列在下面
  - 基本答案：兩個階段的答案板，每一格有幾組答出
  - 公開搶答區：兩個階段搶到的答案（哪一組、誰、內容、得分）
  - 資料用後端現成的監控台 API（`GET /teacher/competitions/:id/monitor`），**後端不用改**；讀不到會顯示錯誤訊息
- **排序按鈕**（`screens/NewHome.jsx`）：按鈕上只寫「排序方式」，不再連目前的選項一起寫；滑鼠移上去還看得到目前選哪個。
- `TeacherApp.jsx`：新增 `history-detail` 畫面；`apiAdapters.js`：新增 `competitionDate`；`teacher.css`：詳細頁樣式。`docs/system-flow.md`「八」同步更新（共用檔，需 review）。

**怎麼驗證：** 前後端都開 → T001 登入 →「查看歷史競賽紀錄」→ 點一場。已用 Playwright（模擬後端回應）跑過：列表欄位、詳細頁每一塊、看題庫、讀取失敗的提示、回歷史紀錄，除了故意模擬的 500 錯誤，console 沒有其他錯誤。

**還沒做完 / 下一步：**
- 作答平均分數、平均 4D 分數、比賽時長還是要等後端回傳（見上一則）。
- 詳細頁要看什麼還沒定，之後可以再加（例如各組的 4D 分數、老師評價）。

### 2026-12-02｜芊穎（Claude Code 協助）｜題庫排序和標籤拆成兩顆按鈕、歷史紀錄加三欄、新增題庫改點選預設標籤

- 先把最新 `main`（含 Celine 的教師端前後端串接一）合進 `trFE_1`，沒有衝突。
- **排序、標籤拆開**（`screens/NewHome.jsx`）：原本一顆「篩選」裡放兩塊，改成「排序方式」「標籤分類」兩顆獨立按鈕，各自顯示目前選的；排序選了就收起來。
- **歷史競賽紀錄加三欄**（`screens/History.jsx`、`apiAdapters.js`）：參賽者作答平均分數、參賽者 prompt 的平均 4D 分數、比賽時長；原本「回合」欄改名「時間設定」。
  - ⚠️ 後端的競賽列表還沒有這三個值，也沒記「開始競賽」的時間，所以現在都顯示「—」。`apiAdapters.js` 的 `toCompetition` 已經接好：後端只要在競賽資料加 `avgAnswerScore`、`avg4dScore`、`startedAt`，畫面就會顯示（比賽時長＝`endedAt − startedAt`）。要請 Celine／芷琳（競賽後端）評估。
- **新增題庫的標籤改點選**（`components/LibraryModals.jsx`、`library.js` 的 `PRESET_TAG_GROUPS`）：分「主題」（15 個）、「難度」（簡單～極困難）兩組預設標籤可以點選多個；點「＋ 其他」才出現輸入框自己打。編輯舊題庫時，不在預設裡的標籤自動放進「其他」。送給後端的還是同一個 `labels` 陣列，後端不用改。
- `teacher.css`：兩顆按鈕並排、歷史紀錄七欄（窄螢幕可以左右捲）、標籤點選樣式。`docs/system-flow.md`「八」同步更新（共用檔，需 review）。

**怎麼驗證：** 前後端都開 → Teacher → T001 登入。題庫右邊兩顆按鈕各自操作；「＋」→ 新增題庫 → 點幾個標籤、按「其他」打一個 → 建立；「查看歷史競賽紀錄」看新的三欄。已用 Playwright（模擬後端回應）跑過：排序、標籤、新增題庫送出的標籤（預設＋其他、去重複）、歷史紀錄有值和沒值兩種情況，console 沒有錯誤。

**還沒做完 / 下一步：**
- 後端回傳作答平均分數、平均 4D 分數、開始時間（見上）。
- 預設標籤目前寫在前端；如果之後要讓管理者調整，可以改成後端提供清單。

### 2026-12-02｜苡瑄（Claude Code 協助）｜全班答案地圖：星星提示不被擋住、預設放大

- `student.css`：滑鼠移到中間「基本答案」框時，整個框提到最上層，星星的答案提示字不會再被旁邊的答案方框蓋住。
- `components/ClassAnswersMap.jsx`：
  - 預設視角會自動放大填滿畫布（最多 1.6 倍，四周留 24px）；原本只會縮小不會放大，答案少時整張圖很小。
  - 第一個答案方框改從基本答案的左邊開始放（原本是正上方），畫布是寬的，左右擺才不會把整張圖撐高、被迫縮小。

### 2026-12-02｜苡瑄（Claude Code 協助）｜結果頁全班答案改成跟賽場一樣的地圖

- 新增 `components/ClassAnswersMap.jsx`：把賽場「全班的答案」地圖（版面計算、縮放拖曳、小標題＋滑鼠移上去看完整答案）從 `Arena.jsx` 整段搬出來變成共用元件，props 是 `basicList`、`revealed`、`buzzList`、`emptyText`。
- `screens/Arena.jsx`：改用 `ClassAnswersMap`（`key={subqId}`，換階段時重新掛載、視角自動重置），畫面跟原本一樣。
- `screens/Results.jsx`：「全班答案」分頁不再用教師端的 `FinalKnowledgeMap` 面向表格，改用 `ClassAnswersMap`，上方切換階段一（原因）／階段二（解方）。
- `StudentApp.jsx`：結果頁多傳 `arenaState`，用賽場最後一次同步到的答案；沒有賽場資料時用 `data.js` 新增的 `DEMO_CLASS_ANSWERS`。
- `student.css`：新增 `.stu-res-classmap`（結果頁地圖外框的高度）。
- `docs/system-flow.md`：競賽結束段落補上學生端結果頁全班答案的新樣子（共用檔案，PR 時請相關組員 review）。
### 2026-12-03｜Celine-MuMu（Claude Code 協助）｜教師端 4D API（全班、小組、個人）
**做了什麼：**
- 新增 `GET /teacher/competitions/:id/fourd`（`docs/api-teacher-competition.md` 3.6）：全班、每一組、每個人的 4D（D1 委託、D2 描述、D3 辨識、D4 盡責，各 25，總分 100）
  - 個人：被評過的每則訊息，每個維度取平均；原因、解方分開算，也有全部一起的平均
  - 小組：組員平均（只算有分數的）；全班：平均、最高、最低
- seed 加了示範的對話和 4D 分數（**還沒跑**；跑了會清空資料庫）

**為什麼：**
- 2026-12-03 決定：4D **每問 AI 一次就評一次**（`score_4d` 照原本用 `mess_id` 的設計，資料庫不用改）；老師要看全班、小組、個人的 4D

**怎麼跑起來 / 怎麼驗證：**
- 已用暫時的測試分數實際打過，個人、小組、全班的平均和最高最低都手算對過；權限（看不到別人的競賽）也測過，測完已刪掉測試分數

**還沒做完 / 下一步：**
- 真的 4D 分數要等 AI 接進「學生送訊息」（串 AI 的組員正在把 4D 改成每則訊息評）
- `stu_ans` 要加 `result`（基本／新的／重複／答非所問），migration 005 待確認

### 2026-12-02｜Celine-MuMu（Claude Code 協助）｜教師端前後端串接（一）：登入、題庫、發起競賽
**做了什麼：**
- 新增 `frontend/src/api/teacher.js`：教師端 API 包成函式（通行碼存 localStorage，7 天有效）
- 新增 `frontend/src/pages/teacher/apiAdapters.js`：後端資料轉成畫面原本用的格式（題庫卡片、競賽卡片）
- 教師端畫面改接後端：
  - `TeacherAuth.jsx`：登入／註冊（ID 不分大小寫）；重新整理不用再登入
  - `TeacherApp.jsx`：題庫（我的＋共享）、競賽（進行中＋歷史）從後端載入；新增／修改題庫、發起競賽、改姓名、登出都接 API
  - `LibraryModals.jsx`：題庫詳細加「基本答案（由 AI 產生）」，產生中自動更新、失敗可以重新產生；
    **發起競賽表單改成「組別數、應到人數、每階段時間」**（拿掉每組上限、回合數）；版本紀錄沒有資料就不顯示
  - `NewHome.jsx`、`History.jsx`：競賽卡片顯示狀態、已加入／應到人數、2 階段每階段幾分鐘
- 原本的假資料（`library.js` 的 SEED_*）沒刪，只是不再使用

**為什麼：**
- 教師端從全前端假資料改成接後端（規格 `docs/api-teacher-competition.md`）

**怎麼跑起來 / 怎麼驗證：**
- 前後端都開，教師端用 **T001** 登入；已在瀏覽器實際走過：錯誤 ID、登入、重新整理、新增題庫（看到 AI 產生的基本答案）、發起競賽
- 測試時修掉兩個問題：基本答案好了首頁還以為在產生中；後端的題庫 ID 是數字、下拉選單是字串，比對不到

**還沒做完 / 下一步：**
- **監控台（`screens/Arena.jsx`）還是假資料**：要接開始／暫停／繼續／加時／開放解方／結束、各組狀態、搶答區（下一步）
- 改編別人的題庫、版本紀錄、平均分數、結果頁：後端第二批
- 課程相關畫面（課程管理、課程詳情、題庫管理）沒動

### 2026-12-02｜Celine-MuMu（Claude Code 協助）｜教師端 API（帳號、題庫、競賽、監控台）＋資料庫 004
**做了什麼：**
- 新增 `docs/api-teacher-competition.md`：改版後（只有競賽）教師端的 API 規格；舊的 `api-teacher.md` 沒動
- 資料庫 `004`（**已經套用到 AWS**）：`issue` 加 `created_at`、`updated_at`、`baseline_status`；
  `competition` 加 `created_at`、`ended_at`、`graded_at`；新增 `hint`（教師推播提示，可以推給全班或某一組）；`stu_ans` 加 `reason`
- 教師端 API（`backend/Routes/teacher.js`、`Controllers/teacherController.js`）：
  - 帳號：註冊、登入（ID 不分大小寫，目前沒有密碼）、我的資料、改姓名；通行碼用密鑰簽章（`Middleware/teacherAuth.js`），不存資料庫
  - 題庫：我的／共享列表（標籤篩選）、詳情、新增、修改、基本答案修改／刪除／重新產生、標籤列表
  - **新增題目時基本答案由 AI 在背景產生**（`Services/baselineService.js` 呼叫 AI 層的 `generateBaseline`，`baseline_status` 看進度）
  - 競賽：發起（產生 6 碼代碼）、進行中／歷史列表、詳情、開始／暫停／繼續／加時／開放解方／結束、監控台
- 競賽控制的邏輯抽成 `Models/competitionControl.js`，教師端和 `Routes/dev.js`（學生端 Demo 按鈕）共用；結束時會填 `ended_at`
- seed：假題目的 `baseline_status` 是 `ready`；清空時也清 `hint`
- `.env.example` 加 `AUTH_SECRET`、`AI_MODE` 說明（開發時都可以不設）

**為什麼：**
- 教師端前端要能接後端；學生端的 Demo 老師按鈕之後可以換成真的教師操作

**怎麼跑起來 / 怎麼驗證：**
- `cd backend && npm install`（AI 層新增了套件）→ `npm run dev`；用 T001 登入
- 已實際打過每支 API（正常與錯誤情況、權限、跟學生端一起跑一場完整競賽），測完已清掉測試資料

**還沒做完 / 下一步：**
- 教師端前端（苡瑄）照文件串接；發起競賽表單要改成「組別數、應到人數、每階段分鐘數」
- 第二批：教師推播提示 API、結果頁與確認評分、題庫改編與版本紀錄、平均分數、密碼
- AI 層要的 `score_4d` 改設計、判斷結果 `none`：待跟串 AI 的組員確認

### 2026-12-01｜苡瑄（Claude Code 協助）｜教師推播提示改成跳出提醒視窗

- `StudentApp.jsx`：賽場資料的教師提示（`arenaState.hints`）多一則，就在畫面中間跳出提醒視窗「老師傳來提示」＋提示內容，按「知道了」、Esc 或點旁邊暗的地方關掉。用 ref 記上次看到幾則，只有變多才跳。提示內容還是留在賽場的「教師提示」清單。
- `student.css`：新增 `.stu-hint-popup` 系列樣式（鈴鐺圖示、放大的提示文字、彈出動畫）。
- `docs/system-flow.md`：學生端「提示」改成提醒視窗（共用檔案，PR 時請相關組員 review）。

**還沒做：** 教師提示還沒有後端，目前只有賽場下方的「（Demo）教師推播提示」按鈕會觸發。之後教師端推播接上後端時，只要同步時把提示放進 `arenaState.hints`，提醒視窗不用改就會跳。

### 2026-12-01｜苡瑄（Claude Code 協助）｜排名揭曉加上自己的 4D 能力指標和小結

- `screens/RankingReveal.jsx`：揭曉完自己隊伍名次後，下面多一張「你的 4D 能力指標」卡：委託、描述、辨識、盡責四條分數長條（2×2 排），加一句小結。個人的，切換解方／4D 排名時不變。
- `data.js`：新增 `DEMO_MY_4D`（假資料）和 `summarize4D`（小結＝最高分的維度是強項、最低分的維度要加強，再接上那個維度的評語）。
- `student.css`：新增 `.stu-my4d` 系列樣式；視窗比較矮時頒獎台再縮短，按鈕才不會被擠出畫面。
- `docs/system-flow.md`：競賽結束段落補上個人 4D 能力指標（共用檔案，PR 時請相關組員 review）。

**不用另外叫 AI：** 4D 評分 AI（`backend/Services/ai/fourD.js`）回合結束的正式評分已經會回傳每個維度的分數和評語（`score_4d` 的 score、suggestion），之後接後端時直接拿來用；小結由前端依分數組，不用再呼叫 AI。

### 2026-12-01｜苡瑄（Claude Code 協助）｜全班的答案只顯示小標題，滑鼠移上去看完整答案

- `screens/Arena.jsx`：「全班的答案」每張卡片只顯示答案的小標題，滑鼠移上去（或用 Tab 鍵選到）才在旁邊跳出完整答案。
  - 小標題規則：答案有「：」就取冒號前面那段（AI 列點常是「重點：說明」）；沒有就取第一個逗號／句號前那一句；超過 20 個中文字寬就截斷加「…」。
  - 意思相近、併在同一張卡片的答案，浮動框會把每一隊的原文都列出來。
  - 浮動框放在畫布上、不在縮放層裡，字的大小不會跟著地圖放大縮小；放在卡片上方或下方空間比較大的那一邊，太長就限制高度。拖曳地圖時不顯示。
- `student.css`：新增 `.stu-kmap-tip` 浮動框樣式，卡片滑鼠移上去時邊框變亮青色。
- `docs/system-flow.md`：「全班的答案」補上卡片只顯示小標題的說明（共用檔案，PR 時請相關組員 review）。

### 2026-11-28｜Jammie-Liu（Claude Code 協助）｜AI 層欄位改成跟資料庫一致
**做了什麼：**
- `backend/Services/ai/` 的輸入輸出改用資料庫的欄位名稱：
  - 基礎答案：`question` 已經沒有 `description`，階段任務文字改成固定（原因＝找出問題發生的原因、解方＝提出應對方案，跟學生端標題一致）；`issue.json` 拿掉 `description`。
  - 回答 AI：對話角色用 `message.role` 的 `student`／`ai`；回覆的列點用「- 」開頭，可以直接存進 `message.content`。
  - 評分 AI：改成 `judgeAnswers({ stage, contents, basicAnswers, publicAnswers })`，一項答案一個判斷，跟 `stu_ans` 一列對一列；回傳 `basic_ans_id`、`result`（`basic`／`public`／`duplicate`，多一個 `none`）、`score`。拿掉自己產生的 F 編號面向板，改吃全班搶答成功的 `stu_ans`；組別由後端依 `group_id` 傳入已亮的格子。
  - 4D 評分 AI：回傳 `score_4d` 的四列 `{ type: D1～D4, score, suggestion }`，D1～D4 照老師端 `DIM_4D`（委託、描述、辨識、盡責）；盡-1 直接算進 D4；新增暫定評分（`isFinal: false`，盡-4 不評）。
- 測試改寫成新格式，共 10 個。
- `docs/scoring-design.md` 第四、七節補上 4D 暫定評分與正式評分：回合中每 2 分鐘暫定評分、只評有新訊息的學生、回合結束再評正式分數；排名只用正式分數。

**為什麼：**
- 對齊芷琳的資料表（`backend/migrations/`），後端接的時候不用再轉換欄位名稱。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node --test`（10 個全過），`node tryGrade.js`、`node try4D.js` 看 mock 結果。

**還沒做完 / 下一步：**
- 資料庫待調整：`result` 加 `none`、`stu_ans` 加判斷理由欄位、`score_4d` 改成「學生＋階段＋評分時間＋是否正式分數」（建議欄位見 `backend/Services/ai/README.md`）。
- 4D 暫定評分「每 2 分鐘、只評有新訊息的學生」要由後端計時。

### 2026-11-26｜苡瑄（Claude Code 協助）｜選擇組別拿掉「你還沒有組別」提示

- `screens/TeamForm.jsx`：還沒選組時，方框下面不再顯示「你還沒有組別：點一個方框加入。」；選好組後的「你在第 N 組…等待老師開始競賽…」和競賽已開始的提示不變。

### 2026-11-26｜苡瑄（Claude Code 協助）｜成績單總分加回框和底色

- `arena-theme.css`：總分卡加回填滿底色（`var(--card)`）和淡青色框，跟旁邊的分數組成一樣高；放大的分數、名次和拿掉的說明維持上一版。

### 2026-11-26｜苡瑄（Claude Code 協助）｜成績單總分拿掉框，分數和名次放大

- `screens/Results.jsx`：拿掉總分下面的隱私說明（「未進入前三名的隊伍名次僅該隊自己看得到…」）。
- `arena-theme.css`：總分卡拿掉框和底色，直接在分數組成旁邊上下置中顯示；分數放大到 88px、亮青色發光，名次放大到 22px。`student.css` 刪掉不再用到的 `.stu-privacy-note`。

### 2026-11-26｜苡瑄（Claude Code 協助）｜成績單頒獎台拿掉標題

- `screens/Results.jsx`：「我的成績單」頒獎台上方的「本場競賽解方排名／4D 排名前三名（全班可見）」拿掉，上面的切換鈕已經標出是哪個排名。

### 2026-11-26｜苡瑄（Claude Code 協助）｜學生端各組互評拿掉「只是回饋，不計分」說明

- `screens/Results.jsx`：各組互評每一隊展開後，拿掉「各組留給這一隊的文字評論，只是回饋，不計分。」。教師端評分畫面的同類說明沒動。

### 2026-11-26｜苡瑄（Claude Code 協助）｜結果頁「我的成績單」也可以切換解方、4D 排名

- `screens/Results.jsx`：成績單上方加「解方排名／4D 排名」切換鈕，頒獎台、分數組成、總分卡跟著換；隱私說明拿掉「（例如 D 隊）」（D 隊在 4D 排名是前三名，例子會矛盾）。
- `data.js`：`DEMO_RANKING` 兩個排名各加 `breakdown`（分數組成）：解方是互評、AI 評分、獨特貢獻、幻覺扣分、老師調整；4D 是委託、描述、辨識、盡責（各 /25）＋老師調整。

### 2026-11-26｜苡瑄（Claude Code 協助）｜排名揭曉改成解方、4D 兩個排名切換

- `screens/RankingReveal.jsx`：上方加「解方排名／4D 排名」切換鈕。一進來先揭曉解方排名；第一次切到 4D 排名，那個排名的頒獎台也從頭揭曉一次（不用再等標題，節奏快一點）；已揭曉過的切回去直接顯示。彩帶只在第一名剛升起時灑，切回已揭曉的排名不重灑。自己隊伍的名次跟著目前的排名變（進前三名顯示「恭喜！」）。
- `data.js`：`DEMO_RANKING` 拆成 `solution`、`fourD` 兩個排名（假資料）；`screens/Results.jsx` 的頒獎台用解方排名。
- `student.css`：切換鈕置中；視窗比較矮時頒獎台縮短，「查看完整結果」不會被擠出畫面。
- `docs/system-flow.md` 同步更新（共用檔，需 review）。

### 2026-11-26｜苡瑄（Claude Code 協助）｜學生端競賽結束後先揭曉排名（頒獎台動畫）

- 新增 `screens/RankingReveal.jsx`：競賽結束先到「排名揭曉」——「競賽結束！揭曉前三名…」→ 第三名、第二名、第一名的頒獎台依序從底部升起、獎牌隊名分數彈出 → 第一名柱子發光、灑彩帶 → 顯示自己隊伍名次和「查看完整結果 →」。右上角可「跳過」；系統設定減少動態時直接顯示最後結果。
- `StudentApp.jsx`：`handleEndCompetition` 改成先到 `ranking-student`，按「查看完整結果」才到結果頁；背景跟賽場一樣。
- `data.js`：新增 `DEMO_RANKING`（前三名＋自己隊伍，假資料），`screens/Results.jsx` 的頒獎台和總分卡改成讀同一份，兩個畫面的名次一定一致。
- `student.css`：揭曉畫面、頒獎台升起、彩帶動畫樣式。
- `docs/system-flow.md`「競賽結束」補上學生端排名揭曉（共用檔，需 review）。

### 2026-11-26｜苡瑄（Claude Code 協助）｜學生端解方階段標題拿掉「與替代選項」

- 階段二（解方）的標題從「提出應對方案與替代選項」改成「提出應對方案」：`data.js`（前端假資料）和 `useArenaSync.js`（接後端時用的標題）兩處一起改。

### 2026-11-26｜苡瑄（Claude Code 協助）｜學生端「AI 列點答案統整」拿掉空白時的說明

- `screens/Arena.jsx`：還沒有 AI 列點時，左側清單改成留白，不再顯示「先跟右邊的 AI 討論，AI 回覆的列點會自動整理到這裡。」。

### 2026-11-26｜苡瑄（Claude Code 協助）｜學生端手動輸入框提示拿掉「按 Enter 直接送出」

- `screens/Arena.jsx`：左側「自己打字提出想法」輸入框的提示文字改成「自己打字提出想法…」；按 Enter 送出的功能不變。

### 2026-11-26｜苡瑄（Claude Code 協助）｜學生端賽場對話框拿掉「送出第一則訊息…」提示

- `screens/Arena.jsx`：還沒有對話時，可以作答的階段對話框改成留白，不再顯示「送出第一則訊息，開始跟 AI 討論這個階段吧。」；不能作答的階段（例如回頭看舊階段）仍顯示「這裡還沒有任何對話紀錄。」。練習題（`Dojo.jsx`）的提示沒動。

### 2026-11-25｜苡瑄（Claude Code 協助）｜學生端賽場計時器拿掉「全場剩餘時間」，數字放大

- `screens/Arena.jsx`：計時器下面的「全場剩餘時間」字樣刪掉，只留數字；計時器加 `role="timer"`、`aria-label="全場剩餘時間"`，螢幕閱讀器還是知道這是什麼。
- `student.css`：計時數字從 22.5px 放大到 36px，暫停圖示跟著放大到 30px；刪掉不再用到的 `.stu-timer-label`。
### 2026-11-26｜Celine-MuMu（Claude Code 協助）｜學生端送出答案改用確認後的分數規則
**做了什麼：**
- 後端 `POST /student/answers` 的分數改成評分規格（亭慧訂的，跟 `backend/Services/ai/scoring.js` 一致）：
  - 對到基本答案、這組第一次答到：**0.5 分**；這組已經答過：0 分
  - 全新的答案、第一個提出：**1 分**（原本依相似度給 1～3 分，拿掉）；別人已經提過：0 分
- 改 `backend/Services/answerMatch.js`、`backend/Controllers/studentController.js`
- 文件：`docs/api-student.md`（範例與分數說明）、`docs/student-integration-status.md`

**為什麼：**
- 評分規格確認了，原本沿用 demo 的分數（2 分、1～3 分）要換掉

**怎麼跑起來 / 怎麼驗證：**
- 已實際打 API 測過：同組第一次對到基本答案 0.5、再送 0；別組對到同一格 0.5；全新答案 1、別組再送 0
- 前端不用改（分數由後端算好傳回來）；後端要重開才會用到新分數

**還沒做完 / 下一步：**
- 之後換成 AI 判斷時，用 `backend/Services/ai/scoring.js` 取代 `answerMatch.js` 的判斷，分數規則已經一致
### 2026-11-26｜芊穎（Claude Code 協助）｜設定頁拿掉描述性的句子

- `screens/Settings.jsx`：拿掉每個設定項目底下的灰色說明（停滯隊伍警示通知、畫面大小、互動音效、音效風格、停滯警示門檻），只留項目名稱和開關／選項。滑鼠移到「畫面大小」「音效風格」的選項上，原本的提示（title）還在。

**怎麼驗證：** Teacher → T001 登入 → 右上角頭像 › 設定。已用 Playwright 確認，console 沒有錯誤。

### 2026-11-26｜芊穎（Claude Code 協助）｜新增題庫的打字框固定大小，拿掉描述性的句子

- 新增／編輯題庫視窗（`components/LibraryModals.jsx`、`teacher.css` 的 `.lib-bank-form`）：「內容描述」打字框固定 200px 高、不能拖拉調整大小，字多了在框裡捲動；標題、標籤輸入框寬度固定填滿。
- 拿掉描述性的句子：
  - 首頁「進行中的競賽」「題庫」標題下面的說明（`screens/NewHome.jsx`）。
  - 歷史競賽紀錄標題下面的說明（`screens/History.jsx`）。
  - 新增題庫、發起競賽視窗標題下面的說明（含「＊ 為必填」；欄位旁的紅色＊還在）。
  - 公開／私人選項旁邊的說明小字。
- 保留：改編別人題庫時的提醒（存檔不會改到原本那份、公開會記進原題庫版本紀錄），這是規則提醒，不是單純說明；空白狀態的提示（例如「目前沒有進行中的競賽…」）也保留。

**怎麼驗證：** Teacher → T001 登入 → 首頁標題下面沒有說明文字 → 「＋」→ 新增題庫，內容描述打很多字，框不會變大、右下角沒有拖拉角。已用 Playwright 確認，console 沒有錯誤。

### 2026-11-25｜芊穎（Claude Code 協助）｜題庫篩選器加上排序方式

- `library.js`：`sortByAverage` 換成 `sortBanks(list, mode)`，加 `SORT_OPTIONS`：平均分數高 → 低（預設）、低 → 高、比賽場數多 → 少、最近更新、最新建立、最早建立。用分數排時「尚無分數」一律排最後；比較結果一樣的再照最近更新排，順序才固定。
- `screens/NewHome.jsx`：篩選器點開上面是「排序方式」（單選）、下面是「標籤」；「清除」改成「重設」（排序和標籤一起回預設）；按鈕上顯示目前的標籤和排序。
- `teacher.css`：篩選器分區樣式。`docs/system-flow.md`「八」同步更新（共用檔，需 review）。

**怎麼驗證：** Teacher → T002 登入 → 共享題庫 → 篩選 → 切每一種排序、再勾標籤 → 重設。已用 Playwright 跑過每一種排序，console 沒有錯誤。

### 2026-11-25｜芊穎（Claude Code 協助）｜首頁「競賽」改回「進行中的競賽」，歷史紀錄改成另一個畫面

- `screens/NewHome.jsx`：拿掉「進行中／歷史紀錄」切換，標題改回「進行中的競賽」；標題旁邊加「查看歷史競賽紀錄」按鈕（後面顯示場數）。
- 新增 `screens/History.jsx`：完整的歷史競賽紀錄畫面（表格從首頁搬過來），最上面有「← 回教師端首頁」，「看題庫」一樣可以打開題庫詳細。
- `TeacherApp.jsx`：新增 `history` 畫面；`teacher.css`：標題列與場數小標籤樣式。
- `docs/system-flow.md`「八」同步更新（共用檔，需 review）。

**怎麼驗證：** Teacher → T001 登入 → 首頁「進行中的競賽」旁邊按「查看歷史競賽紀錄」→ 看到 2 場 →「← 回教師端首頁」。已用 Playwright 跑過，console 沒有錯誤。

### 2026-11-25｜芊穎（Claude Code 協助）｜教師端拿掉側邊欄，首頁改成競賽切換＋題庫篩選器、「＋」固定在畫面下方

- 拿掉側邊欄：刪掉 `components/Sidebar.jsx`；`TeacherApp.jsx` 拿掉側邊欄、遮罩和開關的 state；`Topbar.jsx` 拿掉漢堡鈕（左上只剩 logo）；`teacher-theme.css` 拿掉側邊欄／抽屜樣式（`teacher.css` 舊的側邊欄樣式沒動）。
- 帳號資訊、設定（還有課程列表、題庫管理）頁面最上面加「← 回教師端首頁」。
- 首頁（`screens/NewHome.jsx`）：
  - 「進行中的競賽」改名「競賽」，可以切「進行中」／「歷史紀錄」；歷史紀錄從帳號資訊頁（`Account.jsx`）搬過來，帳號資訊只剩帳號資料和登出。
  - 題庫標籤不再整排攤開，改成右邊一個「篩選」按鈕，點開勾選標籤（可以勾多個，有任一個就顯示，可清除）。
  - 「我的題庫／共享題庫」切換移到原本標籤那一列的左邊。
  - 「＋」移到畫面最下面正中間並固定。原本雖然寫了 `position: fixed`，但放在有 transform 動畫的 `.screen-pop` 裡面，會跟著內容被捲走；改成 `createPortal` 掛到 body 才真的固定。
- `docs/system-flow.md`：「一」「七」「八」同步更新（共用檔，需 review）。

**怎麼驗證：** `cd frontend && npm run dev` → Teacher → T001 登入。往下捲，「＋」一直在畫面下方；切「歷史紀錄」；共享題庫勾兩個標籤；頭像 › 帳號資訊／設定 →「← 回教師端首頁」。已用 Playwright 跑過，console 沒有錯誤，手機寬度沒有橫向捲動。

**還沒做完 / 下一步：**
- ⚠️ 課程管理（課程列表、課程頁、從課程發起競賽）和題庫管理原本只能從側邊欄進去，現在沒有入口。程式還在，要放到哪裡（頭像選單？首頁？）或直接拿掉，要跟苡瑄討論。

### 2026-11-25｜Jammie-Liu（Claude Code 協助）｜AI 層新增 hello.js
**做了什麼：**
- 新增 `backend/Services/ai/hello.js`：用一句話測試能不能呼叫 Bedrock 上的 Claude。

**為什麼：**
- AWS 帳號升級成付費方案後，先用它確認 Claude 模型可以正常呼叫，再把 `AI_MODE` 換成 `bedrock`。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend/Services/ai && node hello.js anthropic.claude-sonnet-5`（要先 `aws login`；不指定模型就用 Opus 5.5）。

**還沒做完 / 下一步：**
- 等帳號升級後實測；目前免費方案會回 403（帳號不能用 Claude）。

### 2026-11-25｜Jammie-Liu（Claude Code 協助）｜AI 層：回答 AI、基礎答案、評分 AI、4D 評分 AI
**做了什麼：**
- 新增 `backend/Services/ai/`：`aiClient.js`（唯一的 AI 呼叫入口，`AI_MODE` 切換 mock／nova／bedrock）、`answerAI.js`、`baseline.js`、`grader.js`＋`scoring.js`、`indicators4D.js`＋`fourD.js`＋`score4D.js`，以及測試與試跑腳本；說明與函式格式見該資料夾的 `README.md`。
- `backend/package.json` 加入 `@anthropic-ai/bedrock-sdk`、`@aws-sdk/client-bedrock-runtime`（用 `aws login` 的身分呼叫 Bedrock，沒有 API 金鑰）。

**為什麼：**
- 先用假資料和 Amazon Nova 把四個 AI 跑通，等 AWS 帳號升級後改 `AI_MODE=bedrock` 換成 Claude；後端可以先用 mock 接這些函式，平行開發。

**怎麼跑起來 / 怎麼驗證：**
- `cd backend && npm install && cd Services/ai && node --test`（8 個測試全過），`node tryGrade.js`、`node try4D.js` 看 mock 結果。

**還沒做完 / 下一步：**
- 還沒接到 Express 路由和資料庫（`aiService.js` 仍是假回覆），需要芷琳、筠靈一起接。
- 跟後端確認：評分分數（api-student.md 目前是基本答案 2 分、搶答 1～3 分）、4D 是每回合還是每則訊息評（`score_4d`）。
- 帳號升級後換成 Claude，重新校準 prompt 和分數。

### 2026-11-25｜Celine-MuMu（Claude Code 協助）｜學生端前後端串接：加入、選組、賽場接上後端
**做了什麼：**
- 學生端畫面改呼叫後端 API（`frontend/src/api/student.js`）：
  - `StudentApp.jsx`：輸入代碼＋名字真的加入競賽；重新整理後自動回到原本畫面；通行碼失效回到輸入代碼
  - `screens/TeamForm.jsx`：各組名單讀後端、每 2 秒更新；拿掉假同學和每組 3 人上限；老師開始後自動進賽場
  - 新增 `useArenaSync.js`：賽場每 2 秒同步倒數、暫停、目前階段、自己這組的答案板、公開搶答區；老師結束時自動到結果頁
  - `screens/Arena.jsx`：題目、答案板改讀後端；送訊息、送答案改呼叫 API
- Demo 老師按鈕（開始、暫停／恢復、加時、開放解方、結束）改成**真的改後端競賽狀態**：
  前端 `devCompetition()`、後端 `backend/Routes/dev.js`（開發測試專用，`NODE_ENV=production` 不開放）
- 已被後端取代的假資料先**註解保留**（`data.js`、`Arena.jsx`、`StudentApp.jsx`），每段上面有說明
- 新增 `docs/student-integration-status.md`：哪些接好了、哪些還是假資料、測試用的東西、接下來要做什麼

**為什麼：**
- 學生端競賽流程從「全前端假資料」變成真的跑在後端與資料庫上

**怎麼跑起來 / 怎麼驗證：**
- 見 `docs/student-integration-status.md` 第六節；已在瀏覽器實際走過：錯誤代碼、加入、選組、重新整理、
  別人加入即時出現、老師開始自動進賽場、AI 對話、送答案（命中／搶答）、全班的答案、暫停、開放解方、結束

**還沒做完 / 下一步：**
- 結果頁、教師提示、本場分數還是前端假資料／自己算；AI 回覆和答案比對是後端暫時版
- 教師端開始／暫停／開放階段／結束的 API（寫好後拿掉 Demo 按鈕與 `dev.js`）
- ⚠️ 學生端前端（芊穎）：`StudentApp.jsx`、`TeamForm.jsx`、`Arena.jsx`、`data.js` 改動不小，改學生端前請先抓最新 main

### 2026-11-24｜Celine-MuMu（Claude Code 協助）｜學生端前端呼叫 API 的函式 `frontend/src/api/student.js`
**做了什麼：**
- 新增 `frontend/src/api/student.js`：把學生端 9 支 API 包成函式（`joinCompetition`、`getGroups`、`setGroup`、
  `getCompetition`、`sendMessage`、`submitAnswers`、`getBoard`、`getPublicAnswers`…），畫面直接 import 使用
  - 通行碼加入後自動存在 sessionStorage（每個分頁一份，開兩個分頁就能模擬兩個學生）；通行碼失效時自動清掉
  - 錯誤統一變成 `ApiError`（`status`、`code`、可直接顯示的中文 `message`），後端沒開時是 `NETWORK_ERROR`
  - `secondsLeft()` 算倒數（用伺服器時間，學生電腦時鐘不準也沒關係）；`poll()` 每 2 秒更新、離開畫面自動停
- `docs/db-todo.md` 加「速度與部署」：部署時後端要放雪梨、上課前要先叫醒資料庫

**為什麼：**
- 先把「呼叫 API」的部分寫好，畫面串接（學生端前端）時不用自己處理 fetch、通行碼、錯誤格式；
  這是新檔案，不會跟學生端畫面的修改衝突

**怎麼跑起來 / 怎麼驗證：**
- 前後端都要開（後端 `cd backend && npm run dev`、前端 `cd frontend && npm run dev`）
- 已經透過 Vite proxy 實際呼叫過每個函式（正常與錯誤情況、倒數、輪詢停止、通行碼失效），測完已還原資料

**還沒做完 / 下一步：**
- 學生端畫面（代碼頁、`TeamForm.jsx`、`Arena.jsx`…）還在用 `data.js` 假資料，要改成呼叫這些函式；
  誰來串要跟學生端前端（芊穎）討論

### 2026-11-23｜Celine-MuMu（Claude Code 協助）｜學生端 API、資料庫 002／003、假資料 seed、前端 proxy
**做了什麼：**
- 資料庫（**已經套用到 AWS**）：
  - `002`：`professor` 加 `login_id`；`issue` 加 `source_issue_id`（改編來源）、`publicity`、`prof_id`；
    新增 `label`、`issue_label`（標籤，多對多）；`question` 刪 `description`；
    `student.group_id` 可以空（加入後才選組）、加 `token`（通行碼）
  - `003`：`competition` 加 `status`（waiting／running／paused／ended）、`stage_ends_at`、`remaining_sec`（倒數計時用）
- 假資料：`npm run seed`（`backend/db/seed.js`），老師 T001、T002，題目「供應鏈勞動爭議」，競賽代碼 `000000`，3 個假同學
- 學生端 API 9 支（`backend/Routes/student.js`），規格在 `docs/api-student.md`：加入、我的資料、選組、賽場資訊、
  跟 AI 對話、送出答案、答案板、公開搶答區；學生不用登入，用加入時拿到的通行碼認人
- 前端 `vite.config.js` 加 proxy：前端呼叫 `/api/...` 會轉給本機後端（port 3000）
- `docs/db-todo.md`：資料庫之後可能要改的地方（兩個階段時限不同、拆計時紀錄表、題庫版本紀錄等）

**為什麼：**
- 改版後學生端競賽流程需要後端；資料表依新 ERD 調整

**怎麼跑起來 / 怎麼驗證：**
- `cd backend && nvm use 22 && npm run dev`，再照 `docs/api-student.md` 用 curl 打；每支 API 的正常與錯誤情況都已實際測過
- 前端串接時，前後端都要開（後端 `npm run dev`、前端 `npm run dev`）

**還沒做完 / 下一步：**
- ⚠️ AI 回覆是假的（`backend/Services/aiService.js`），答案「像不像」是暫時的文字比對（`backend/Services/answerMatch.js`），
  等串 AI 的組員接手；API 格式不用變
- 學生端前端（芊穎）照 `docs/api-student.md` 把 `data.js` 的假資料換成呼叫 API
- 分數規則等評分規格（亭慧）定案；結果頁 API 之後再補
- 教師端的開始／暫停／開放階段 API 還沒寫（會改 `competition.status` 等欄位）
- 學生端 demo 也有的問題：同組的人再送一次已經亮過的答案，會被算成搶答成功；後端已改成不計分

### 2026-11-20｜苡瑄（Claude Code 協助）｜teacherNew 合進 trFE_1，跟芊穎的教師端新版首頁整合

- 把 `teacherNew`（教師端深色主題、logo、抽屜側邊欄、頭像選單、拿掉 demo 切換列）合進芊穎開的 `trFE_1`（教師端新版首頁、題庫與版本紀錄、ID 登入註冊、個人帳號管理）。
- 登入／註冊：用芊穎的規則（ID＋姓名、沒有密碼、登入只輸入 ID、註冊完直接登入），畫面改成我們的深色登入框（`screens/TeacherAuth.jsx`，加「（Demo）填入示範帳號 T001」）。我們原本的信箱＋密碼版（`TeacherLogin.jsx`、`data.js` 的 `DEMO_ACCOUNTS`／`verifyTeacherLogin`／`registerTeacher`）刪掉。
- 首頁：用芊穎的新版首頁；側邊欄叫「總覽」（網站的「首頁」是只有學生、教師入口的那一頁），下面是「課程管理」（課程列表）、「題庫管理」，沒有「設定」。
- 右上角：我們的圓形頭像選單，「帳號資訊」開芊穎的個人帳號管理頁（`Account.jsx`），「設定」開設定頁，「登出」先確認再回登入頁。`Settings.jsx` 拿掉我們加的帳號資訊版面。
- `teacher.css`：芊穎新版首頁、題庫、帳號頁原本是淺色寫死的顏色，改成吃深色變數（白底 → `var(--card)`、淡色標籤 → 深色版、亮青底上的白字改深色字）。
- `docs/system-flow.md`「一、登入」以芊穎的教師登入規則為準，補上頭像選單、「總覽」名稱（共用檔，需 review）。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端新增註冊（假資料）

- `TeacherLogin.jsx`：登入框下方加「還沒有帳號？註冊」，切到「教師註冊」表單（姓名、學校信箱、密碼、再輸入一次密碼）；註冊成功回到登入、信箱帶好、顯示「註冊成功，請登入」。
- `teacher/data.js`：新增 `registerTeacher`——每格要填、限 .edu.tw 學校信箱、信箱不能重複、密碼至少 8 碼、兩次密碼要一樣；通過就把新帳號（角色 teacher）加進 `DEMO_ACCOUNTS`，只存在記憶體裡。
- `teacher-theme.css`：登入／註冊切換連結、註冊成功提示樣式。
- `docs/system-flow.md`「一、登入」補上教師註冊（共用檔，需 review）。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端登出移到頭像選單最下面

- `Topbar.jsx`：頭像選單最下面加「登出」（上面一條分隔線、紅字），點了跳「確定要登出嗎？」確認視窗，確認後回到教師登入頁。
- `Settings.jsx`：帳號資訊頁拿掉原本的登出按鈕和確認視窗（搬到 Topbar）。`TeacherApp.jsx`：登出的處理改傳給 Topbar。`teacher-theme.css`：登出選項樣式。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端側邊欄拿掉「設定」

- `Sidebar.jsx`：拿掉「設定」連結，側邊欄只剩課程管理、題庫管理；設定改從右上角頭像選單進去。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端側邊欄改成蓋在畫面上的抽屜

- 側邊欄點漢堡選單後從左邊滑出來蓋在畫面上（像 GitHub 左側選單），後面一層半透明遮罩把畫面調暗、不能點，主畫面版型不再被推開。
- `Sidebar.jsx`：抽屜最上面左邊 logo、右邊叉叉（叉叉放在抽屜裡）；收起時設 `inert`，鍵盤 Tab 不會跑進看不到的選單。
- `TeacherApp.jsx`：新增遮罩，點遮罩、按 Esc、點叉叉、選了任一項都會關閉。`Topbar.jsx`：漢堡鈕只負責打開，不再變成叉叉。
- `teacher-theme.css`：抽屜（固定在左側、寬 280px、滑入動畫）、遮罩、抽屜頭樣式；系統設定減少動態時不跑動畫。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端頭像移到右上角，點開選帳號資訊或設定

- `Topbar.jsx`：右上角新增圓形頭像（登入帳號名字的第一個字），點開小選單：「帳號資訊」「設定」；點選單外面或按 Esc 收起。
- `Sidebar.jsx`：拿掉側邊欄最上面的頭像與名字。
- `Settings.jsx`：分成兩個畫面——`view="account"`（帳號資訊：個人資料卡、帳號設定、登出）和 `view="settings"`（設定：通知、介面效果、競賽預設值）；「確認登出」現在真的會登出、回到教師登入頁。
- `TeacherApp.jsx`：新增 `account` 畫面，頭像名字取自登入的帳號。`teacher-theme.css`：頭像、選單樣式，帳號資訊頁的大頭像也改成圓形。

### 2026-11-20｜苡瑄（Claude Code 協助）｜課程管理頁歡迎卡片的裝飾更明顯、會動

- `TeacherHome.jsx`：歡迎卡片多一圈軌道、每圈軌道上加一顆小星球、多兩顆星星、加一道掃過的光。
- `teacher-theme.css`：卡片底色加紫色、青色光暈和青色邊框；軌道改成亮青／紫色虛線並慢慢旋轉（三圈速度、方向不同），小星球發光跟著繞；星星改成發光、一閃一閃；一道淡淡的斜光每 7 秒從左掃到右。系統設定「減少動態」時全部不動。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端上方列拿掉頁面名稱

- `Topbar.jsx`：上方列只留漢堡選單和 logo，拿掉頁面名稱與副標題（例如「題庫管理／系統提供給競賽使用的商業兩難案例題庫」），跟學生端一樣。
- `TeacherApp.jsx`：刪掉不再用到的 `TITLES` 和標題計算；`teacher-theme.css` 刪掉 logo 旁分隔線。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師入口先登入，驗證是教師帳號才進教師端

- 新增 `teacher/screens/TeacherLogin.jsx`：首頁按教師入口後先到「教師登入」（學校信箱＋密碼），版面跟學生端賽場代碼頁一樣（黑色選單列只有 logo、中間一個框、同一套動態背景）。沒填、帳密錯、學生帳號各有錯誤提示；「（Demo）填入測試教師帳號」方便組員測試。
- `teacher/data.js`：新增假帳號 `DEMO_ACCOUNTS`（一個教師、一個學生）和 `verifyTeacherLogin`（帳密對得上而且角色是 teacher 才通過）。接後端後改成呼叫登入 API。
- `TeacherApp.jsx`：還沒登入時只顯示登入頁。`teacher-theme.css` 加登入頁樣式。
- `docs/system-flow.md`「一、登入」補上教師登入這一步（共用檔，需 review）。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端拿掉最上面的 demo 切換列

- `App.jsx`（共用檔，需 review）：教師端跟學生端一樣不顯示 demo 切換列（首頁／學生端 demo／教師端 demo），只有網站首頁有；並把 `onBack` 傳給 `TeacherApp`。
- `TeacherApp.jsx`：左上角 logo 改用 `onBack` 回首頁，不再整頁重新載入（教師端畫面暫存的狀態不會因為重新載入而清掉的問題也一起解決）；監控台上點 logo 仍會先確認。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端上方列加 logo，側邊欄拿掉「首頁」

- `Topbar.jsx`：上方列改成「漢堡選單 → logo（Prompt Master）→ 頁面名稱」，logo 沿用首頁的 `LogoMark`；點 logo 回網站首頁（只有學生、教師入口的那一頁）。
- `TeacherApp.jsx`：新增 `handleLogoClick`，在監控台點 logo 會先確認，免得競賽中誤點離開；原本叫「首頁」的課程列表頁，上方標題改成「課程管理」。
- `Sidebar.jsx`：拿掉「首頁」，「課程管理」改成最上層（點了回課程列表，箭頭展開各課程），下面是題庫管理、設定。
- `teacher-theme.css`：logo 和頁面名稱之間加一條分隔線。

### 2026-11-20｜苡瑄（Claude Code 協助）｜修正教師端背景蓋住最上面的 demo 切換列

- `teacher-theme.css`：`.teacher-bg` 的 `z-index` 從 0 改成 -1。原本固定定位的背景層畫在沒有定位的 demo 切換列上面，切換列被蓋掉，上方只剩一塊背景。學生端 `.stu-arena-bg` 也是用 -1 解決同一個問題。

### 2026-11-20｜苡瑄（Claude Code 協助）｜教師端換成跟學生端一樣的深色霓虹太空風格

- 新增 `teacher/teacher-theme.css`（在 `TeacherApp.jsx` 裡排在 `teacher.css` 後面載入）：色票換成學生端賽場那組深色版（設在 body 上，彈窗也一起換）；內文 IBM Plex Mono、標題 Tektur；側邊欄近黑、上方列黑色（跟首頁選單列一樣）；卡片、彈窗、提示框、輸入框改深色；監控台倒數改成亮青色發光。
- `TeacherApp.jsx`：原本的彩色星星愛心點綴（`BgDecor`）換成學生端同一套背景：深色格線底＋首頁的星點、方塊、泡泡（`HeroBackground lite`）。
- `teacher.css`：寫死的白色、淡色底改成吃變數（`var(--card)`、`var(--dN-bg)`）；監控台／評分頁原本的萊姆綠強調色改成學生端的亮青色（`Podium.jsx`、`FinalKnowledgeMap.jsx`、`screens/Results.jsx` 裡寫死的顏色一起改）；亮青底上的白字改深色字；標題的 Noto Serif 改 Tektur。
- 學生端結果頁「全班答案」沿用 `FinalKnowledgeMap`，圖例顏色也會跟著變成亮青色。
- 首頁、課程管理（三個分頁）、發起競賽彈窗、題庫管理、設定、監控台、隊伍詳情、評分與總覽都在預覽裡用腳本掃過，沒有剩下的淺色底或看不清楚的字。
### 2026-11-20｜苡瑄（Claude Code 協助）｜結果頁背景跟賽場一致，方框底色填滿

- `StudentApp.jsx`：結果頁（`results-student`）也疊賽場的動態背景（星點、方塊、泡泡），亮度跟賽場一樣調暗。
- `arena-theme.css`：結果頁「各組互評」的折疊方框（`.rs-acc`）在賽場主題改成填滿的 `var(--card)`；全班答案、成績單的方框已經是 `.panel`，上一筆就填滿了。

### 2026-11-20｜苡瑄（Claude Code 協助）｜賽場方框底色改成不透明

- `arena-theme.css`：賽場主題的 `.panel`（AI 列點答案統整、與 AI 對話等方框）底色從半透明＋模糊改成填滿的 `var(--card)`，後面的動態背景不會再透出來。

### 2026-11-20｜苡瑄（Claude Code 協助）｜賽場暫停改成紅色暫停圖示，鎖頭改 SVG

- `Arena.jsx`：教師暫停競賽時，計時器數字左邊多一個紅色、慢慢閃的暫停圖示；上方提示和作答區提示都只留「競賽已暫停」（刪掉「，倒數已凍結，請等待教師恢復。」和「，恢復後才能繼續對話與送出答案。」）。⏸ 和 🔒 表情符號改成 `PauseIcon`、`LockIcon` 兩個 SVG。
- `student.css`：加 `.stu-timer-paused`（紅色、閃爍，減少動態時不閃）和 `.stu-inline-icon`。

### 2026-11-20｜苡瑄（Claude Code 協助）｜賽場「全班的答案」改成仿 Slido 的排版

- `data.js`：新增 `clusterPublicBuzz`，意思相近的搶答（跟「重複不計分」同一個相似度門檻）併成同一個方框；別隊送出相近答案時雖然不計分，但會記一筆（score 0），方框才會變大、標上這一隊；同一隊重複送不再記。demo 多放兩筆別隊答案（其中一筆跟 B 隊相近）。
- `Arena.jsx`：拿掉舊的 `kmapNodePos` 繞圈排法，改成 `layoutKmap`：每行最多 10 個字（中文一字一格、英文單字不拆），越多隊答到方框字越大；從中心往外找不會重疊的位置一個個放；全部放不下畫布時整體縮小。方框上方標隊伍（第一隊帶分數）。下方答案數改成算方框數。
- `student.css`：方框改成深色底＋隊伍標籤，刪掉舊節點樣式，更新註解。

### 2026-11-18｜苡瑄（Claude Code 協助）｜選擇組別拿掉標題下的說明文字

- `TeamForm.jsx`：刪掉「點一個方框就能加入那一組。共 4 組，每組最多 3 人。」；`student.css` 刪掉對應樣式。

### 2026-11-18｜苡瑄（Claude Code 協助）｜選擇組別改成老師預設組別，學生只能選

- `TeamForm.jsx`：拿掉「＋ 發起新組別」；組數和每組人數改成老師發起競賽時設定好的（先用假資料：4 組、每組 3 人），一開始就有 4 個方框，沒人的組顯示「還沒有人」，有人離開後方框也保留。學生點方框加入、點別組換組、或「離開這組」。之後教師端寫好再接起來。
- `student.css`：刪掉發起新組別方框的樣式，加「還沒有人」的樣式。
- `docs/system-flow.md`「選擇組別」改寫成老師預設組別（共用檔，需 review）。

### 2026-11-18｜苡瑄（Claude Code 協助）｜選擇組別拿掉「發起人」和「點擊加入」

- `TeamForm.jsx`：拿掉組裡第一個人的「發起人」標籤，以及方框下方的「點擊加入」字；滿了的組仍顯示「已滿」。`student.css` 刪掉對應樣式。
- `docs/system-flow.md`「選擇組別」同步拿掉「標發起人」的描述。

### 2026-11-18｜苡瑄（Claude Code 協助）｜學生端加「選擇組別」（自行分組）

- 新增 `screens/TeamForm.jsx`：輸入名字後先到「選擇組別」，再進賽場。每組一個方框；「＋ 發起新組別」建立新方框（自己是發起人）；點別人的方框就加入，自己的名字會移過去；可以「離開這組」；一組最多 3 人，滿了不能點；只剩自己的組離開後消失。
- 還沒接後端：其他同學是假資料，每 4 秒模擬一位同學加入或發起新組，demo 看得出會即時更新。分好組後按「（Demo）老師開始競賽 → 進入賽場」。
- `StudentApp.jsx`：名字送出後改到 `team` 畫面，背景沿用賽場代碼頁的動態背景。`student.css`：新增 `.stu-team-*` 樣式。
- `docs/system-flow.md` 學生端新增「選擇組別」一節，並標出跟教師端「老師隨機／手動分組」的規則衝突，待跟教師端、競賽後端討論（共用檔，需 review）。

### 2026-11-18｜苡瑄（Claude Code 協助）｜加入賽場後先輸入名字

- `StudentApp.jsx`：賽場代碼視窗按「加入賽場」後，換成「輸入你的名字」（必填、最多 20 字，空白時「進入賽場」按不了，按 Enter 也能送出；中文輸入法選字時按 Enter 不會誤送），可以按「上一步」回去改代碼。名字存進 `myName`，之後組員名單、互評可以用。
- `student.css`：名字輸入框沿用代碼框樣式，但不用等寬字和加大字距。
- `docs/system-flow.md`「賽前準備」補上這一步（共用檔，需 review）。
- 目前只存在前端，接後端時要把名字跟賽場代碼一起送出。

### 2026-11-18｜苡瑄（Claude Code 協助）｜合併遠端 stuFE_1（芊穎 11/17 的賽場改動）

- 把 GitHub 上 `stuFE_1` 的新 commit（一場 1 題、2 階段；賽場動態背景；倒數跳跳星星；連同 main 的後端骨架）合進本機 11/11～11/16 的改動。
- 倒數長條衝突（`Arena.jsx`、`student.css`）：跟芊穎的跳跳星星二選一，保留太空人走向月球的版本。
- `CHANGELOG.md` 兩邊紀錄都保留，日期新的在上。
- 學生結果頁「全班答案」原本用 `ARENA_CASES[0].tag`，芊穎改成一場 1 題後改名 `ARENA_CASE`，跟著改成 `ARENA_CASE.tag`（不改會整頁白屏）。
### 2026-11-19 · Claude Code（教師端新版首頁：登入註冊、題庫切換與標籤分類、改編與版本紀錄、個人帳號管理）
**做了什麼：**
- 教師登入／註冊（`screens/TeacherAuth.jsx`）：註冊填 ID＋姓名，密碼先不做；登入只輸入 ID。沒登入只顯示這個畫面。
- 新版首頁（`screens/NewHome.jsx`，取代原本 `teacher-home`）：上面是「進行中的競賽」（已建立還沒結束），下面是「我的題庫／共享題庫」切換，
  用標籤分類（不做搜尋），依平均分數由高到低排；右下角「＋」選「新增題庫」或「發起競賽」。
- 題庫（`library.js`、`components/LibraryModals.jsx`）：欄位是標題、內容描述、標籤、是否公開。改別人的公開題庫會另存成自己的改編版本，
  設公開時記進原題庫的版本紀錄；題庫詳細視窗可以看版本紀錄、展開每一版內容。
- 發起競賽視窗：選題庫（我的＋共享）、組別數、每組上限人數、回合數、每回合時間；共享題庫可以「先改編再用」。
- 右上角人像（`components/Topbar.jsx`）→ 個人帳號管理（`screens/Account.jsx`）：改姓名、登出、歷史競賽紀錄。
- 競賽結束接回首頁：監控台結束 → 卡片顯示「待確認評分」→ 按「確認評分」後移到歷史紀錄，平均分數記到題庫上（排序跟著變）。
- 原本的課程首頁移到側邊欄「首頁 › 課程管理」（點「課程管理」進課程列表，箭頭展開各課程）；側邊欄頭像改成顯示登入的人。
- `screens/Arena.jsx`：返回按鈕文字看從哪裡進來（首頁／課程）；顯示組別數；題目沒有「兩難」「角色」時不顯示那兩塊。
- `docs/system-flow.md`：「一、登入」補教師登入；新增「八、教師新版首頁、題庫與版本紀錄」。

**為什麼：**
- 教師端新版首頁需求：要先登入、首頁看進行中的競賽與題庫、題庫可以公開分享並讓別人改編，改編的內容回到原題庫的版本紀錄。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 首頁按 Teacher → 輸入 T001 登入（或切到註冊建新帳號）。
- 首頁切「共享題庫」、點標籤篩選；點一份別人的題庫 →「改編成我的版本」→ 存成公開 →「看原題庫」可以在版本紀錄看到自己的改編。
- 右下角「＋」→ 發起競賽 → 進監控台 → 返回首頁看到這場；右上角人像看歷史競賽紀錄。
- 已用 Playwright 跑過：登入錯誤提示、註冊、改編＋版本紀錄、發起競賽、結束並確認評分後移到歷史紀錄、題庫平均分數更新、手機寬度沒有橫向捲動，console 沒有錯誤。

**還沒做完 / 下一步：**
- 全部是前端假資料（`library.js`），重新整理就回到預設；帳號、題庫、版本紀錄、競賽都要等後端 API。
- 新版首頁的題庫（標題＋內容描述）跟「題庫管理」那套（議題、背景、任務、基準答案）是兩份資料，要不要合併待討論。
- 組別數／每組上限只顯示在監控台，還沒接到實際分組；從首頁發起的競賽不綁課程。
- 版本紀錄目前只能看，原題庫擁有者還不能「採用」別人的改編版本。

### 2026-11-17 · Claude Code（賽場畫面加上動態背景，沿用賽場代碼頁的星點、方塊、泡泡）
**做了什麼：**
- `StudentApp.jsx`：原本只有賽場代碼頁（`join`）會疊 `HeroBackground lite`（首頁的星點、旋轉方塊、漂浮泡泡、底部光線），現在進賽場（`arena-student`）也疊同一層；結果頁不變。沒有改 `landing/HeroBackground.jsx` 本身。
- `arena-theme.css`：賽場上背景透明度 0.5（代碼頁維持 0.7），讓焦點留在作答內容；面板底色從 0.9 降到 0.82 並加一點模糊，背景隱約透過面板也看得到在動、但不影響閱讀文字。

**為什麼：**
- 芊穎希望競賽畫面也有跟賽場代碼頁一樣的動態背景。
- 這等於把 11-11「競賽畫面背景改成簡潔的深色格線，不再用首頁場景」的決定改回來，只是調得比代碼頁更淡。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → Student → 輸入代碼進賽場，看面板四周與面板後方的星點、方塊、泡泡在動。系統開「減少動態效果」時只畫靜態畫面（HeroBackground 原本的行為）。

**還沒做完 / 下一步：**
- 無。

### 2026-11-17 · Claude Code（倒數星星改大、跳更高、加上表情）
**做了什麼：**
- `screens/Arena.jsx`：星星從 18px 放大到 34px，用同色粗描邊＋圓角讓五個角變圓胖；加上表情（有亮點的眼睛、粉紅腮紅、微笑）。
- `student.css`：跳躍改成一次完整的彈跳（落地壓扁 → 起跳拉長 → 最高點約 18px、微微轉一下 → 落下），比原本 7px 的上下晃高很多。長條上方的空間從 -4px 加到 36px，星星跳到最高也不會碰到右上角的「全場剩餘時間」；下方從 14px 減到 8px，整體只往下多佔約 26px。

**為什麼：**
- 芊穎希望星星大一點、跳高一點，要是有表情的可愛星星。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → Student → 輸入代碼進賽場，看倒數長條右端的星星。

**還沒做完 / 下一步：**
- 無。

### 2026-11-17 · Claude Code（學生端賽場倒數長條加一顆跳動的星星）
**做了什麼：**
- `screens/Arena.jsx`：倒數長條尾端加一顆星星，跟著剩餘時間往左移動，一邊移動一邊上下跳。外層 `<span>` 負責移動（`left` 用跟長條寬度同一個百分比），內層 svg 負責跳動；拆兩層是因為移動和跳動都會用到 `transform`，放同一個元素會互相蓋掉。
- `student.css`：新增 `.stu-timebar-star`；顏色跟長條一樣，剩 5 分鐘變黃、剩 1 分鐘變紅。競賽暫停時星星停止跳動；使用者系統設定「減少動態效果」時不跳也不做過場。`.stu-timebar` 拿掉 `overflow: hidden`，星星才不會被切掉。

**為什麼：**
- 讓倒數更有遊戲感。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → Student → 輸入代碼進賽場，看狀態列下方長條右端的星星；按「（Demo）教師暫停競賽」星星停止跳動。

**還沒做完 / 下一步：**
- 無。

### 2026-11-17 · Claude Code（學生端賽場改成一場 1 題、固定 2 個階段：原因、解方）
**做了什麼：**
- `frontend/src/pages/student/data.js`：`ARENA_CASES`（多題）改成單一的 `ARENA_CASE`，`stages` 固定 2 個，各自帶 `type`（`原因`／`解方`），新增 `STAGE_COUNT`、`stageName()`（例如「階段一（原因）」）。原因階段換上一組「原因」類的 demo 基本答案，原本的第三階段（量化財務影響）和第二題（外送勞權兩難）拿掉。
- 賽場 state 不再用 caseId 分好幾份：`currentSubQ`、`unlockedSubQ`、`stages`、`publicBuzz` 直接放在最外層；拿掉 `currentCaseId`、`unlockedCaseIndex`、`setCurrentCase`、`unlockNextCase`、`findArenaCase`。各個 state 函式少了 `caseId` 參數。
- `screens/Arena.jsx`：拿掉「題目列表」與「這一題不是目前進行中的題目」的鎖定；「題目敘述」視窗顯示題目名稱、簡介和兩個階段；對話欄標題、開放階段的提示改用「階段一（原因）／階段二（解方）」；demo 按鈕「教師開放下一階段」改成「教師開放解方階段」，拿掉「教師開放下一題」。
- `docs/system-flow.md`：只改五「競賽－參賽者（學生端）」裡題目／階段的描述。

**為什麼：**
- 團隊討論決定一場競賽 1 題、每題 2 個階段，跟已經建好的資料庫（`competition` 對一個 `issue`、`question.type` 只有原因／解方、`current_stage` 0/1/2）一致，之後串 API 才對得上。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 首頁按 Student → 輸入任意代碼進賽場 → 打開「題目敘述」，看到階段一（原因）可以點、階段二（解方）鎖住 → 按「（Demo）教師開放解方階段」→ 解方可以作答，切回原因只能查看。

**還沒做完 / 下一步：**
- 教師端還是「N 回合」的設計（`teacher/screens/Arena.jsx`），要請苡瑄改成原因／解方兩個階段，老師的按鈕也要從「開始第 N 回合」改成「開放解方階段」。
- `docs/system-flow.md` 六（教師端）和五後面「一回合結束」「回合數」還是回合的說法，牽涉到跨角色流程，要等大家一起確認再改。
### 2026-11-16｜苡瑄（Claude Code 協助）｜集體知識地圖「沒提到」的格子不能點

- 沒提到的小灰點沒有答案可看，維持原本的點、不做成按鈕；只有「有具體做法／帶過／幻覺不計」的圓圈可以點開看答案。拿掉不會再用到的「整場都沒有提到」提示。

### 2026-11-16｜苡瑄（Claude Code 協助）｜集體知識地圖點圓圈看各隊答案

- `FinalKnowledgeMap` 每個圓圈改成按鈕，點了在那一列下面展開該隊在這個面向每回合的答案（評分 AI 摘的引文），再點一次或按 ✕ 收起，同時只開一格；沒提到的顯示「整場都沒有提到」，幻覺不計的顯示被標出的那句話。
- 隊伍自創面向目前假資料只有評分 AI 認定的理由，先標「評分 AI 認定為新面向」顯示；之後接後端時建議存隊伍原文。
- `scoring.js` 的 `buildFinalMap` 每格多帶 `answers`（各回合 level／引文），原有欄位不變。教師端結果頁和學生端「全班答案」都會有這個功能。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 賽後集體知識地圖（`FinalKnowledgeMap`，教師端結果頁和學生端「全班答案」共用）的標籤欄，一列可以同時顯示兩個標籤：隊伍自創的面向如果只有一隊做到，會同時標「隊伍自創」和「獨家・X 隊」。
- `rowTag` 改成 `rowTags` 回傳陣列；`teacher.css` 新增 `.fk-tags` 排列多個標籤。

**為什麼：**
- 「隊伍自創」（不在官方清單）和「獨家」（只有一隊做到）是兩件不同的事，可能同時成立；原本只取第一個符合的，獨家的自創面向會看不出是自創。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，看教師端結果頁「集體知識地圖」或學生端結果頁「全班答案」，「消費者輿情監測」那列有兩個標籤。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 學生端競賽結果頁「各組互評」改成教師端評分作業的格式：每隊一個可折疊區塊（標題、覆蓋率・留言數、展開箭頭），留言用教師端的隊名標籤＋文字清單。預設展開第一隊。
- 原本的內容都保留：各隊完整解方、覆蓋率說明、既有留言、留言輸入框和送出（含不當字詞檢查）。
- 拿掉學生端用不到的舊卡片樣式（`.stu-peer-card`、`.stu-peer-comment` 等）。

**為什麼：**
- 師生兩邊結果頁的呈現一致。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，學生端賽場按「（Demo）結束本場競賽」→「各組互評」，展開／收合、送出留言。

**注意：**
- 一樣依賴 `teacher.css` 的 `.rs-acc`、`.rs-comments`、`.rs-peer-from` 樣式（同上一則的說明）。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 學生端「全班的答案」視窗中間基本答案框的「基本答案」標題改成置中。

**為什麼：**
- 跟下面兩排星星對齊，看起來比較整齊。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場點上方「全班的答案」。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 學生端「全班的答案」視窗中間的基本答案框，標題旁的「只有自己隊看得到進度」標籤拿掉，只留「基本答案」。框變矮，`CENTER_H_PX` 從 146 調成 126。
- 同一個視窗底下的隊伍圖例（B 隊、C 隊…）和「N 個答案」改成排在同一列、垂直置中對齊（原本答案數在上一列右邊）。

**為什麼：**
- 畫面更簡潔。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場點上方「全班的答案」。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 學生端競賽結果頁第一個分頁「集體知識地圖」改名「全班答案」，內容改成直接用教師端結果頁的 `FinalKnowledgeMap`（面向 × 隊伍的深度表格、統計數字、各隊貢獻），資料先用教師端的 `RESULT_TEAMS` demo。
- `FinalKnowledgeMap` 新增 `showPresent`（預設 true），學生端傳 false 拿掉「投影模式」按鈕；教師端不受影響。
- 拿掉學生端舊的六格面向卡片（`KMAP_CARDS`）和對應的 CSS。

**為什麼：**
- 師生看到同一份賽後地圖，呈現一致；學生不需要投影。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，學生端賽場按「（Demo）結束本場競賽」，結果頁第一個分頁是「全班答案」。

**注意：**
- 學生端現在依賴教師端的元件和 `teacher.css` 的 `.fk` 樣式（`App.jsx` 會同時載入教師端，所以樣式一定在）；之後若拆成不同網址載入，要把 `.fk` 樣式搬到共用的地方。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 學生端賽場「全班的答案」視窗中間的基本答案 1～6 格改成星星（星星裡有編號），跟狀態列的星星同一套：沒答出是空心，答出就亮起金黃色並彈一下，滑鼠移上去一樣看得到答案。
- 地圖節點閃避用的中間框高度 `CENTER_H_PX` 從 134 調成 146（星星比原本的格子高）。

**為什麼：**
- 跟狀態列的得分星星一致，一看就知道是同一件事。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場按「（Demo）示範答對一格基本答案」，再點上方「全班的答案」看星星亮起。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 修正賽場「全班的答案」地圖節點疊在中間「基本答案」框上的問題：上方打開的視窗畫布比較矮（約 290px），正上方放不下節點；`kmapNodePos` 在上下、左右都閃不開時，改成往左右兩側閃開。

**為什麼：**
- 原本的備案是把節點推到畫布上緣，但畫布太矮時仍然會壓到中間框。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場點上方「全班的答案」，B 隊的節點在中間框旁邊、不重疊。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 學生端賽場狀態列的基本答案進度，從小圓圈改成星星：還沒答出是空心星星，答出一格就亮起一顆（金黃色＋光暈），亮起時會彈一下。

**為什麼：**
- 呼應太空視覺主題，得分時更有感。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場按「（Demo）示範答對一格基本答案」，看隊名旁邊的星星亮起。

### 2026-11-15 · 苡瑄
**做了什麼：**
- 學生端賽場的倒數長條改成太空主題：左邊出發的太空人拿著旗子，隨時間往右走，時間到剛好抵達右邊的月球；走過的路會亮起來。剩 5 分鐘變黃、剩 1 分鐘變紅（旗子、路線一起變色）。
- 賽場三欄高度多扣 60px，給比較高的長條空間。

**為什麼：**
- 呼應首頁的太空視覺主題，也比單純一條線更好看懂「離時間到還有多遠」。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場看計時器下方；按「（Demo）教師加時 +2 分鐘」太空人會往回退一點。

**待辦：**
- 目前一進賽場就開始倒數；之後要改成等老師在教師端按「開始」才開始倒數，等教師端串接時再改。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端賽場拿掉左邊收合窄邊。「全班的答案／題目敘述＆題目列表／教師提示」改成狀態列正中間（隊名分數和計時器之間）的三顆低調小按鈕。
- 點其中一顆，作答區中間打開對應內容的視窗，後面的候選清單和 AI 對話欄調暗、不能操作；再按同一顆、點暗的地方、按 ✕ 或 Esc 關閉。點另一顆直接切換內容。
- 作答區只剩兩欄：候選清單＋AI 對話（1.2fr／2fr）。

**為什麼：**
- 這三個是輔助資訊不是主畫面，平常不佔版面，需要時才打開。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場，點上方中間的三顆按鈕打開、關閉。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端賽場左欄（全班的答案／題目敘述＆題目列表／教師提示）展開時改成「抽屜」：從左邊滑出、蓋在另外兩欄上面，後面的候選清單和 AI 對話欄調暗、不能操作。
- 收回方式：按抽屜右上角「‹」、點調暗的地方，或按 Esc。版面寬度不再因為展開而改變。

**為什麼：**
- 想看全班答案時能看清楚，但不打亂原本打 prompt 的版面。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場點左邊窄邊展開，再點暗掉的地方收回。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 入口首頁最上面加回 demo 切換列（首頁／學生端 demo／教師端 demo），跟教師端共用同一個 `DemoBar`；學生端競賽畫面一樣不顯示。

**為什麼：**
- 開發、展示時要能從首頁直接切到學生端或教師端。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，首頁最上面有切換列，「首頁」是灰的，另外兩個可以點。

**注意：**
- `App.jsx` 是共用檔案，merge 前要請相關的人 review。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端賽場的計時器底下加一條橫跨整個寬度的倒數長條，跟著剩餘時間慢慢縮短；剩 5 分鐘變黃、剩 1 分鐘變紅。暫停時長條也停住。
- 賽場狀態新增 `matchTotalSeconds`（整場總時間），老師加時會一起加，長條比例才算得對。

**為什麼：**
- 只有數字不容易一眼看出還剩多少，長條比較直覺。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進賽場看計時器下方的長條；按「（Demo）教師加時 +2 分鐘」長條會變長。

**注意：**
- 之後接後端時，競賽 API 也要回傳整場總時間（或開始／結束時間），長條才算得出比例。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端「輸入賽場代碼」頁的背景，在深色格線上加回一部分首頁元素：星點、底部光線、漂浮的泡泡和立體方塊（有動畫、調淡）；不放大球、光環和兩側儀表面板。賽場、結果頁維持只有格線。
- `HeroBackground` 新增 `lite`，只畫上面那幾種元素。

**為什麼：**
- 只有格線的代碼頁看起來太空；保留大球那些會太像首頁、搶走視窗的焦點。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，首頁點 Student 看代碼頁背景，按加入賽場後背景回到只有格線。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端（競賽畫面）拿掉最上面的 demo 切換列（首頁／學生端 demo／教師端 demo），回首頁改用左上角 logo。
- 入口首頁的 Teacher 按鈕接上事件：回彈完進教師端 demo。教師端暫時保留上方切換列，用來回首頁或切到學生端。
- `system-flow.md` 入口首頁那行同步更新。

**為什麼：**
- 競賽畫面要簡潔，切換列是開發用的。拿掉之後教師端只能從首頁進，所以 Teacher 按鈕要接上。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，首頁點 Student 看不到切換列；回首頁點 Teacher 進教師端，上方有切換列。

**注意：**
- `App.jsx`、`system-flow.md`、`Landing.jsx` 的入口行為是共用的，merge 前要請相關的人 review。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端「輸入賽場代碼」畫面整頁固定不捲動（進這個畫面時鎖住頁面捲動，離開時還原）。
- 代碼視窗後面拿掉暗色遮罩和往下的黑色陰影，只留青色光暈；遮罩不再擋滑鼠，左上角 logo 可以點回首頁。

**為什麼：**
- 原本滾滑鼠時背景會動、視窗不動，看起來像兩層分開的東西。原因是上方 demo 切換列讓頁面比視窗高一點，視窗又是固定在畫面上的。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，首頁點 Student，在代碼畫面滾動滑鼠，畫面不會動。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端賽場左欄（全班的答案／題目敘述＆題目列表／教師提示）可以收合，**預設收合**：只剩左邊一條窄邊，點了展開；展開後右上角有「‹」可以再收起來。
- 收合時三欄比例改成窄邊／候選清單／AI 對話（52px／1.2fr／2fr），AI 對話欄最寬。

**為什麼：**
- 競賽進行中的主畫面應該是學生跟 AI 打 prompt 的介面。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，首頁點 Student → 加入賽場，左邊是收合的窄邊，點了展開、按「‹」收合。

**注意：**
- 收合時看不到題目敘述，要展開才看得到；教師推播提示一樣會跳右下角通知。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端「輸入賽場代碼」視窗拿掉說明文字（「老師是本次競賽的發起人……」），只留標題、代碼輸入框和按鈕。

**為什麼：**
- 畫面更簡潔，直接看到要輸入代碼。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，首頁點 Student，看輸入賽場代碼視窗。

### 2026-11-11 · 苡瑄
**做了什麼：**
- 學生端競賽畫面（賽場代碼、賽場、結果）拿掉首頁的球、方塊、兩側面板，背景改成深色底＋很淡的格線＋上方一點紫色光暈（只用 CSS，`arena-theme.css` 的 `.stu-arena-bg`）。
- `HeroBackground` 拿掉上一版加的 `still`，回到只給首頁用。

**為什麼：**
- 首頁的圖是首頁的東西，競賽畫面要簡潔，讓使用者一眼看到現在要做的事。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，首頁點 Student，看賽場代碼和賽場畫面的背景。

### 2026-11-06 · 苡瑄
**做了什麼：**
- 學生端競賽畫面（賽場代碼、賽場、結果）改成入口首頁的深色霓虹風格：新增 `pages/student/arena-theme.css`，用 `data-theme="arena"` 換色票，按鈕、輸入框、字型一起調整。
- 背景沿用首頁場景：賽場代碼畫面是動畫；賽場和結果頁只畫一張調暗的靜態圖（`HeroBackground` 新增 `still`）。
- 競賽畫面上方加黑色選單列和 logo，點 logo 回首頁；賽場中會先跳「離開賽場？」確認。
- `system-flow.md` 補上 logo 回首頁的流程。

**為什麼：**
- 首頁和競賽畫面風格要一致。賽場要長時間作答，用靜態底圖才不會干擾閱讀，也不會一直耗電腦效能。
- 比賽進度只存在畫面 state，還沒接後端，回首頁就沒了，所以要先確認。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，首頁點 Student → 加入賽場 → 頁面下方「（Demo）結束本場競賽」看結果頁。
- 只在 `COMPETITION_ONLY = true` 時套用；改成 false 會回到原本的淺色／深色主題。

**注意：**
- 分工調整：學生端介面改由苡瑄和芊穎一起負責，`CLAUDE.md` 的負責範圍表還沒更新。
- `system-flow.md` 是共用檔案，merge 前要請相關的人 review。

### 2026-11-06 · 苡瑄
**做了什麼：**
- 入口首頁左上角 logo 放大（圖示 32×28、文字 18px），整個 logo 變成回首頁的連結。
- 拿掉選單裡的「首頁」，選單只剩「學習指南」。

**為什麼：**
- 點 logo 就能回首頁，選單不用再放一個。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，看左上角 logo 大小，點 logo 會回到首頁。

### 2026-11-05 · 苡瑄＋ Claude Code（入口首頁：按鈕改成按壓回彈）
**做了什麼：**
- `frontend/src/pages/landing/Landing.jsx`、`landing.css`：拿掉上一則的左右震動，Teacher、Student 改成實體按鈕的手感：平常有下緣厚度，按住往下陷、紫色框和光暈亮起，放開後回彈 0.42 秒。Student 等回彈結束才進賽場代碼畫面。

**為什麼：**
- 苡瑄說的震動是指按下去框有顏色、像真實按鈕一樣回彈，不是左右搖晃。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 按住 Teacher 看下陷，放開看回彈；點 Student 回彈完進代碼畫面。

**還沒做完 / 下一步：**
- 無。

### 2026-11-05 · 苡瑄＋ Claude Code（入口首頁：按鈕放大、點擊震動）
**做了什麼：**
- `frontend/src/pages/landing/Landing.jsx`、`landing.css`：Teacher、Student 按鈕放大（190×52，手機 150×48），點擊時震動 0.4 秒。Student 等震動結束才進賽場代碼畫面；Teacher 只有震動，還沒有事件。

**為什麼：**
- 苡瑄要按鈕大一點，點擊時有回饋。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 點 Teacher 看震動；點 Student 震完進代碼畫面。

**還沒做完 / 下一步：**
- 無。

### 2026-11-05 · 苡瑄＋ Claude Code（入口首頁：背景做成動態、精簡版面）
**做了什麼：**
- `frontend/src/pages/landing/HeroBackground.jsx`：背景從 SVG 改成 canvas，每一格重畫：球體和網路 3D 旋轉、訊號沿連線跑、光環上有亮點繞行、方塊和寶石旋轉漂浮、泡泡上下飄、星星閃爍、底部光線流動。兩側面板改成獨立 SVG 貼齊左右，用 CSS 動畫（窄於 900px 隱藏）。離開首頁會停止動畫；系統開「減少動態效果」時只畫靜態畫面。
- `Landing.jsx`、`landing.css`：選單列改實心黑底，背景不再透上來；拿掉 SIGN UP 和整個頁尾（說明文字、版權、社群圖示）；主視覺改成填滿選單列以下的畫面。

**為什麼：**
- 苡瑄要選單列不透背景、拿掉不相關的內容，背景元素要動起來。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 打開首頁看動畫，點 Student 進代碼畫面。

**還沒做完 / 下一步：**
- 畫布解析度上限 1.5 倍，預覽視窗裡每格約 21ms；還沒在組員的筆電上實測順暢度。

### 2026-11-05 · 苡瑄＋ Claude Code（入口首頁背景改成自己畫、代碼畫面加返回鈕）
**做了什麼：**
- 新增 `frontend/src/pages/landing/HeroBackground.jsx`：背景改用 SVG 自己畫（網路球體、光環、玻璃方塊、寶石、泡泡、兩側儀表面板），不再連 Wix 的圖，已完成上一則「背景圖要放進 repo」的待辦。
- `frontend/src/pages/student/StudentApp.jsx`、`frontend/src/App.jsx`：輸入賽場代碼視窗加「返回」鈕，點了回入口首頁。

**為什麼：**
- 苡瑄要的是模仿 Wix 首頁的元素自己做，不是直接用那張圖；從首頁進到代碼畫面也要能回上一頁。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 點 Student → 按「返回」回首頁；再點 Student → 「加入賽場」進賽場。

**還沒做完 / 下一步：**
- `App.jsx` 是共用檔案，`StudentApp.jsx` 是芊穎的範圍，merge 前要請相關的人 review。

### 2026-11-05 · 苡瑄＋ Claude Code（新增入口首頁）
**做了什麼：**
- 新增 `frontend/src/pages/landing/`（`Landing.jsx`、`landing.css`）：照 Wix 的 Prompt Master 首頁做入口畫面。目前只有 Student 按鈕有事件，Teacher、SIGN UP、首頁、學習指南都只有外觀。
- `frontend/src/App.jsx`：打開網站預設是入口首頁，首頁不顯示 demo 切換按鈕；切換按鈕多一顆「首頁」可以回來。
- `frontend/src/pages/student/StudentApp.jsx`：賽場代碼預填測試用的 `000000`，按「加入賽場」就能進賽場。
- `docs/system-flow.md`：「一、登入」補上入口首頁這一步。

**為什麼：**
- 苡瑄要網站入口長得跟 Wix 首頁一樣，點 Student 就能進競賽測試。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 點 Student → 代碼已是 000000 → 按「加入賽場」進賽場。
- 要看教師端：點 Student 後，用上方的「教師端 demo」。

**還沒做完 / 下一步：**
- `App.jsx`、`system-flow.md` 是共用檔案，`StudentApp.jsx` 是芊穎的範圍，merge 前要請相關的人 review。
- 背景圖目前直接連 Wix 上的圖，要放進 repo 再改 `Landing.jsx` 的 `HERO_IMAGE`；Logo 文字用 Tektur 字型排出來，不是原本的 Logo 字形。
- 代碼檢查還沒改：輸入其他代碼一樣能進賽場，等接後端再驗證。
- 頁尾社群圖示只有外觀，沒有連結。

### 2026-11-05 · 苡瑄＋ Claude Code（學生端先只顯示競賽畫面）
**做了什麼：**
- `frontend/src/pages/student/StudentApp.jsx`：新增開關 `COMPETITION_ONLY = true`：學生端只有「輸入賽場代碼 → 賽場 → 結果」，不顯示側邊欄、上方列、賽場入口／出口；輸入代碼視窗不能取消。練習題、我的課程、競賽紀錄、個人資料、設定的程式都保留，改成 `false` 就恢復。

**為什麼：**
- 這學期主線改成競賽，先做學生端的找原因 module（會議記錄 11/4、11/5），沿用學生端樣式，其他功能先不要。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 點「學生端 demo」→ 輸入任意代碼 → 加入賽場。

**還沒做完 / 下一步：**
- 這是芊穎負責的範圍（`pages/student/`），merge 前要請芊穎 review。
- 結果頁目前沒有返回鈕，要再玩一次得重新整理頁面。
### 2026-11-15 · Celine-MuMu ＋ Claude Code（後端骨架＋競賽 9 張資料表，已建進 AWS 資料庫）

**做了什麼：**
- `backend/` 建立可以跑的骨架：Node.js 22 + Express，資料夾照 `architecture.md`（`Controllers/`、`Models/`、`Services/`、`Routes/`、`Middleware/`、`index.js`）。
- 連上 AWS Aurora PostgreSQL `database-1`（`ap-southeast-2`）：用 **IAM 身分驗證**（程式自動換 15 分鐘的臨時 token，沒有固定密碼），並開啟完整的 TLS 憑證檢查。
- 新增 `GET /api/v1/health`：回傳後端與資料庫是否連得上。錯誤格式照 `api-teacher.md` 的 `{ error: { code, message } }`。
- 新增 migration 機制（`backend/migrations/` + `npm run migrate`），資料表可以一個檔案一個檔案慢慢加。
- 新增 `backend/migrations/001_create_competition_tables.sql`，已建進 AWS 資料庫：`professor`、`competition`、`issue`、`question`、`basic_ans`、`student`、`message`、`score_4d`、`stu_ans`（依新版 ERD；欄位、型態長度、主鍵／外鍵、必填、不重複、可填值、預設值都寫在檔案裡）。
  - 命名：PostgreSQL 會轉小寫、名字不能數字開頭，所以 ERD 的 `4D_score` 改叫 `score_4d`（`4DScore_id` → `score_4d_id`），其他照 ERD 改小寫。
  - 已刪除 AWS 上舊 PR #73 的 4 張題庫表（裡面沒有資料）。
- `backend/.env.example` 列出要填的設定；`backend/README.md` 寫怎麼跑起來與常見錯誤。

**為什麼：**
- 取代已關閉的 PR #73：那個 PR 的題庫資料表是舊的資料庫設計，競賽改版後（原因／解方兩個階段、基本答案板、公開搶答）資料庫重新設計，所以只把跟設計無關的後端骨架搬過來。

**怎麼跑起來 / 怎麼驗證：**
- 見 `backend/README.md`：`nvm use 22` → `cd backend && npm install` → `cp .env.example .env` 填端點 → `aws login` → `npm run dev` → 打開 http://localhost:3000/api/v1/health 看到 `"ok": true`。

**還沒做完 / 下一步：**
- 資料庫擋不住、要在後端檢查：學生的 `group_id` 不能超過該場的 `grp_num`；`stu_ans.basic_ans_id` 必須是同一個 `q_id` 底下的格子。
- 4D 分數範圍、公開搶答計分等規格待亭慧補，確定後再調整 `score` 的型態或加限制。
- ⚠️ **後端技術棧（Node + Express）還沒在 CLAUDE.md 定案**，請教學後端（筠靈）與競賽後端（芷琳）確認。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（過往競賽紀錄：組 4D 總分改回粗黑字）
**做了什麼：**
- `teacher.css`：前三名的組 4D 總分拿掉藍色膠囊，改回粗黑字；D1～D4 維持各維度顏色。

**為什麼：**
- 苡瑄比較喜歡總分用粗黑字。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「過往競賽紀錄」點一場競賽。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（過往競賽紀錄：各隊 4D 分數加上顏色）
**做了什麼：**
- `CourseDetail.jsx`、`teacher.css`：前三名底下的組 4D 分數改成彩色膠囊：總分藍色，D1～D4 用各維度的代表色（`--d1`～`--d4` 與淺色底 `--d1-bg`～`--d4-bg`，跟教師端其他 4D 畫面一致）。

**為什麼：**
- 原本都是灰字，不好分辨。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「過往競賽紀錄」點一場競賽。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（改回分開的兩個分頁；過往競賽紀錄前三名加上各隊 4D 分數）
**做了什麼：**
- 用 `git revert` 退回下一則「4D 能力成長併入過往競賽紀錄」（課程詳情恢復「學生名單／4D 能力成長／過往競賽紀錄」三個分頁，`system-flow.md` 那行也恢復）；下一則紀錄因 revert 被刪，已原樣補回。
- `CourseDetail.jsx`：「過往競賽紀錄」展開後，解方排名、4D 排名的前三名每一隊底下多一行「組 4D 總分＋D1～D4」。
- `data.js`：過往競賽假資料的前三名加上 `fourD`（`D1`～`D4`、`total`）；`Results.jsx` 公布結果時用 `fourDLevels` 取各組 4D 平均一起寫進過往紀錄。
- `teacher.css`：新增 `.pc-rank-4d`；展開區塊高度上限 400px → 800px（多了 4D 分數那一行，避免被切到）。

**為什麼：**
- 苡瑄決定維持分開的分頁，只要在前三名看得到各隊的 4D 分數。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「過往競賽紀錄」點一場競賽。

**還沒做完 / 下一步：**
- `docs/api-teacher.md` 的 `GET /courses/:courseId/competitions` 前三名要分解方、4D 兩個排名並多回各隊 `fourD`；會改到 API 回傳格式，要先跟芷琳確認。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（「4D 能力成長」併入「過往競賽紀錄」）
**做了什麼：**
- `CourseDetail.jsx`：課程詳情只剩「學生名單」「過往競賽紀錄」兩個分頁。過往競賽紀錄改成表格：每一列一場競賽（由新到舊），顯示全班 4D 平均與跟上一場比的進退；點一列展開解方排名、4D 排名的前三名（含分數，兩欄並排）與完整 4D 統計表。拿掉 `openPc`／`togglePc`。
- `data.js`：過往競賽假資料的前三名加上 `score`；`Results.jsx` 公布結果寫入過往紀錄時一併記下分數（該排名的最終分數）。
- `teacher.css`：刪掉舊的 `.past-comp`、`.pc-detail` 等樣式，新增 `.pc-ranks`、`.pc-rank-score` 等。
- `docs/system-flow.md`：教師端那行改成「過往競賽紀錄」（只動教師端畫面描述）。

**為什麼：**
- 苡瑄想在同一個地方看到前三名的分數與全班平均。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「過往競賽紀錄」，點一場競賽展開。

**還沒做完 / 下一步：**
- `docs/api-teacher.md` 還沒改：`GET /courses/:courseId/competitions` 的前三名要分解方、4D 兩個排名並多回 `score`，`GET /courses/:courseId/fourd-stats` 可以併掉；會改到 API 回傳格式，要先跟芷琳確認。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（4D 能力成長拿掉說明文字）
**做了什麼：**
- `CourseDetail.jsx`：「4D 能力成長」分頁拿掉「每場競賽結束後，系統會把這個題目的平均…點一場可以看完整統計。」說明；`teacher.css` 刪掉 `.growth-note`，表格上方補 12px 間距。

**為什麼：**
- 說明多餘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「4D 能力成長」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（4D 統計表：「平均」欄內容置中）
**做了什麼：**
- `teacher.css`：4D 統計表（`.fds`，課程 4D 能力成長展開、結果頁總覽都用）的「平均」欄，長條＋數字改成在欄位裡置中，對齊上方「平均」標題；數字固定寬度，每一列的長條起點對齊。

**為什麼：**
- 原本長條和數字靠左、標題置中，看起來「平均」偏右。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「4D 能力成長」點一場競賽展開統計表。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（首頁拿掉「N 門課程」，開設課程靠右）
**做了什麼：**
- `TeacherHome.jsx`：課程管理標題右邊拿掉「3 門課程」，「＋ 開設課程」移到最右邊（跟課程卡片右緣對齊）。
- `teacher.css`：刪掉 `.course-count`。

**為什麼：**
- 課程數一眼就看得出來，不需要另外顯示。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 首頁課程管理區塊。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（首頁課程卡片：待審核移到右上角、進入課程對齊）
**做了什麼：**
- `TeacherHome.jsx`：拿掉卡片下方「N 個加入申請待審核」那一條，改成在學期標籤那一列的最右邊顯示「待審核 N」小標籤（數字用紅色圓點）；卡片寬度不夠時，小標籤換到學期標籤下一行。
- `teacher.css`：新增 `.course-card-tags`、`.course-pending-badge`，刪掉 `.course-pending`；修正「進入課程」沒有貼在卡片底部的問題（`.course-card-meta + .course-card-footer` 的固定間距蓋掉了 `margin-top:auto`），同一排卡片的「進入課程」都在同一個位置。

**為什麼：**
- 每張卡片的格式要固定；待審核那一條會讓有申請的卡片「進入課程」位置不一樣。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 首頁課程卡片，「資訊管理專題研究」右上有「待審核 2」，三張卡片的「進入課程」對齊。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（下拉選單箭頭往右靠一點）
**做了什麼：**
- `teacher.css`：教師端下拉選單的自訂箭頭從離右邊框 18px 改成 12px，右側留白從 42px 改成 34px（學生名單的「全部系級」一起改）。

**為什麼：**
- 上一則改完後箭頭離右邊框太遠、跟文字中間空太多。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」的「全部系級」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（課程詳情：沒選中的書籤加上淡藍色）
**做了什麼：**
- `teacher.css`：書籤樣式分頁中，沒選中的標籤從灰底改成淡藍底、淡藍框、藍字，滑鼠移上去顏色再深一點；選中的維持白底接在區塊上。

**為什麼：**
- 灰底跟頁面背景太像，看起來合在一起。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 進任一門課看分頁標籤。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（教師端所有下拉選單改用自訂箭頭）
**做了什麼：**
- `TeacherApp.jsx`：教師端最外層加上 `teacher-app` class（只影響教師端，不會改到學生端）。
- `teacher.css`：原本只有發起競賽、題庫表單的下拉選單有自訂箭頭；改成 `.teacher-app select` 全部套用（不用瀏覽器預設箭頭，箭頭離右邊框 18px），以後新增的下拉選單也會自動套用。學生名單的「全部系級」篩選一併修正（原本 `background:#fff` 會蓋掉箭頭）。

**為什麼：**
- 瀏覽器預設的箭頭太貼右邊框，看起來很奇怪。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」的「全部系級」、題庫管理新增題目的難度／分類選單。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（課程詳情分頁改成書籤樣式）
**做了什麼：**
- `CourseDetail.jsx`：課程詳情的分頁（學生名單／4D 能力成長／過往競賽紀錄）加上 `folder` class。
- `teacher.css`：新增 `.res-tabs.folder`：分頁標籤直接接在下面的第一個區塊上，不再是分開的一條；選中的標籤白底、往下蓋住區塊上框線，看起來在最前面，沒選中的灰底在後面；區塊左上角改成直角接住標籤。

**為什麼：**
- 想要像書籤一樣，點哪一個就是哪一個在前面。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 進任一門課，切換三個分頁。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單欄寬：信箱 28%、其他各 18%）
**做了什麼：**
- `CourseDetail.jsx`、`teacher.css`：學生名單改成固定欄寬（`.roster-table.even-cols`，`table-layout:fixed`）：信箱 28%，姓名、系級、累積 4D 平均、出席次數各 18%；拿掉上兩則的 `.fit` 與比例設定。
- `.student-email` 改用一般字體、字小一點；畫面太窄放不下時以「…」截斷，滑鼠移上去（`title`）看完整信箱。

**為什麼：**
- 苡瑄想要五欄平均；但各 20% 時信箱放不完整，所以信箱 28%、其他四欄一樣寬。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單：系級與數字欄再縮小）
**做了什麼：**
- `CourseDetail.jsx`：系級欄也改用 `.fit`（只佔內容需要的寬度），姓名改 22%、信箱改 36%；系級、累積 4D 平均、出席次數三欄靠在一起。

**為什麼：**
- 系級跟兩個數字欄之間的距離太大。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單欄位間距調整）
**做了什麼：**
- `CourseDetail.jsx`、`teacher.css`：學生名單欄寬改成「姓名 18%、信箱 30%、系級分剩下的空間」，兩個數字欄（累積 4D 平均、出席次數）改用 `.fit` 只佔內容需要的寬度（取代上一則姓名、信箱用 `.fit`）。

**為什麼：**
- 姓名、信箱、系級之間的間距要大一點；數字欄不需要那麼寬。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單拿掉「新加入」標籤）
**做了什麼：**
- `CourseDetail.jsx`：學生名單拿掉新加入學生名字後面的「新加入」標籤（`isNew`）；批次匯入完成的提示改成「已從「檔名」匯入 N 位學生。」。
- `teacher.css`：刪掉 `.new-student`。

**為什麼：**
- 標籤多餘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」加入一位學生，名字後面不會有標籤。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單：信箱對齊、系級不被推遠）
**做了什麼：**
- `CourseDetail.jsx`：信箱從姓名格子裡移到名字後面的獨立「信箱」欄（仍用橢圓底色框），每個人的信箱開頭對齊。
- `teacher.css`：新增 `.roster-table .fit`（姓名、信箱兩欄只佔內容需要的寬度），系級緊接在信箱後面；`.student-email` 拿掉左邊距。

**為什麼：**
- 信箱放在名字後面時，名字長短不同所以信箱沒對齊；而且姓名欄被撐寬，系級被推到很遠。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單：信箱直接顯示在名字後面）
**做了什麼：**
- `CourseDetail.jsx`：學生名單每位學生的信箱直接顯示在名字後面，用橢圓底色框包住（`.student-email`）；拿掉原本「點一位學生展開看信箱」的功能（`expandedStudent`）。
- `teacher.css`：新增 `.student-email`（圓角膠囊、淺灰底、細框、等寬字）。

**為什麼：**
- 不用點開就看得到信箱。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（修正：「加入學生」的錯誤訊息跑進待審核視窗）
**做了什麼：**
- `CourseDetail.jsx`：待審核視窗改用自己的錯誤訊息 `pendingError`（只有「人數已滿，不能再核准加入」），每次打開時清空；不再跟「加入學生」的 `rosterError` 共用。

**為什麼：**
- 兩邊共用同一個錯誤狀態：在「加入學生」沒填好按加入後，再打開待審核視窗，「請填學生姓名與正確的信箱」會出現在視窗底下。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 私人課程（資訊管理專題研究）的「學生名單」：空白按「加入」出現紅字，再打開待審核視窗，視窗裡不會有紅字。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（待審核視窗拿掉說明）
**做了什麼：**
- `CourseDetail.jsx`：待審核的加入申請視窗拿掉「私人課程的學生用代碼加入後要你核准才算加入。」，保留「目前人數 N / 上限（已滿，不能再核准）」。

**為什麼：**
- 說明多餘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 私人課程（資訊管理專題研究）的「學生名單」按待審核按鈕。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單拿掉「下面列出 N 位學生…」說明）
**做了什麼：**
- `CourseDetail.jsx`：學生名單表格上方拿掉「下面列出 12 位學生（示意資料，只列出部分學生）・點一位學生可以看信箱」；只在有搜尋或篩選時顯示「符合條件 N 人」。

**為什麼：**
- 說明多餘；篩選時的人數仍有用。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」；輸入搜尋字或選系級時才出現「符合條件 N 人」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（批次匯入視窗拿掉操作說明）
**做了什麼：**
- `CourseDetail.jsx`：批次匯入學生視窗標題下拿掉「選一個 CSV 檔，先預覽每一位學生能不能加入，確認後才會加入課程。」，保留「目前人數 N / 上限，還可以加入 M 位」。

**為什麼：**
- 說明多餘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」按「批次匯入（CSV）」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單標題加上人數上限）
**做了什麼：**
- `CourseDetail.jsx`：「學生名單（18 人）」改成「學生名單（18 / 30 人）」，人數滿了顯示「（30 / 30 人，已滿）」；取代上一則拿掉的「人數 18 / 30」說明。

**為什麼：**
- 人數上限照舊保留，老師要看得到目前人數與上限。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」分頁。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（「老師直接加入學生」改成「加入學生」）
**做了什麼：**
- `CourseDetail.jsx`：學生名單分頁的「老師直接加入學生」標籤改成「加入學生」。

**為什麼：**
- 文字精簡。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」分頁。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（學生名單拿掉公開／私人課程說明與人數）
**做了什麼：**
- `CourseDetail.jsx`：「邀請學生加入」下方拿掉「這是私人／公開課程：…人數 18 / 30。」這行；`teacher.css` 刪掉沒用到的 `.course-join-hint`。

**為什麼：**
- 說明多餘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情「學生名單」分頁，邀請學生加入區塊。

**還沒做完 / 下一步：**
- 無。人數上限（`capacity`）功能照舊保留（開設課程表單、已滿不能加入／匯入／核准），只是這裡不顯示人數。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽的完成按鈕上方間距縮小）
**做了什麼：**
- `CourseDetail.jsx`：按鈕靠左後，上方間距從 24px 改成 12px。

**為什麼：**
- 靠左時不需要離上面那麼遠。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，捲到最下面。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽的完成按鈕改回靠左）
**做了什麼：**
- `CourseDetail.jsx`：「完成並進入監控台」按鈕從置中改回靠左（取代前兩則的靠右、置中）；上方間距維持 24px、文字維持「完成並進入監控台」。

**為什麼：**
- 苡瑄比較過靠右、置中後，決定靠左。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，捲到最下面。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽的完成按鈕往下移）
**做了什麼：**
- `CourseDetail.jsx`：「完成並進入監控台」按鈕上方間距從 8px 改成 24px。

**為什麼：**
- 按鈕跟上面的「分組」那一列太近。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，捲到最下面。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽的完成按鈕改到中間、改名「完成並進入監控台」）
**做了什麼：**
- `CourseDetail.jsx`：發起競賽的完成按鈕從靠右改成置中（取代上一則的靠右）；文字「完成並開始監控 →」改成「完成並進入監控台」（拿掉箭頭）；排程發布時仍是「完成（排程發布）」。

**為什麼：**
- 苡瑄看過靠右後決定改成置中，文字更清楚。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，捲到最下面。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽的完成按鈕移到右邊）
**做了什麼：**
- `CourseDetail.jsx`：「完成並開始監控／完成（排程發布）」按鈕改成靠右。

**為什麼：**
- 跟其他視窗（例如調整分組的「完成」）一樣，主要按鈕放右下角。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，捲到最下面。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽拿掉「選擇題目」小標題）
**做了什麼：**
- `CourseDetail.jsx`：拿掉「選擇題目」這一行，標題「發起競賽」下面直接是分類按鈕；分類按鈕上方間距調成 14px。
- `teacher.css`：刪掉沒用到的 `.pick-label` 樣式。

**為什麼：**
- 分類與題目卡片一看就知道是選題目，小標題多餘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽標題與「選擇題目」之間的空白縮小）
**做了什麼：**
- `CourseDetail.jsx`：「選擇題目」區塊上方間距從 16px 改成 8px。

**為什麼：**
- 原本的間距是留給副標題的，副標題拿掉後中間多出一段空白。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（文件：拿掉組內投票與最終回答，改成時間內一直上傳答案）
**做了什麼：**
- `docs/system-flow.md`、`docs/scoring-design.md`、`docs/api-teacher.md`：拿掉組內匿名投票（含平手重投、棄票規則）與「最終回答」。
- 改成：回合進行中每位同學可以在時間內一直上傳答案，評分 AI 判斷有提到新面向或新答案且合理就加分，會影響最終評分。
- 回合流程改成「進行中 → 評分 → 改善建議 → 回合結束」；「結束第 N 回合」直接進入評分。
- api-teacher：`phase` 拿掉 `voting`，隊伍詳情與評分明細拿掉 `finalAnswer`；`submittedCount` 改成至少上傳過一次的人數。

**為什麼：**
- 2026-10-24 決定不做投票；老師端最後要呈現什麼樣的答案還沒決定，所以先拿掉最終回答。
- 組內已達成共識，所以直接寫在 syuan，不另外開 review 分支（原本放在 `syuan-docs-no-vote`）。

**怎麼跑起來 / 怎麼驗證：**
- 純文件改動；`grep -n "投票\|最終回答" docs/*.md` 看剩下的地方（都已標成待定，或留給亭慧改評分細節）。

**還沒做完 / 下一步：**
- 亭慧補上傳答案加分的規格（加多少分、即時或回合結束評、怎麼併進排名分數），並改 scoring-design 三（評分 AI 輸入、B 公式的「最終回答」）、盡-4（「投票前」）、十一（完整版知識地圖的依據）。
- 芊穎：學生端拿掉投票畫面、「提交」改成可以一直上傳。芷琳：競賽後端拿掉投票階段。
- 老師端要呈現什麼樣的答案（取代最終回答）待討論。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽的分組拿掉「N 組・每組 M 人」）
**做了什麼：**
- `CourseDetail.jsx`：發起競賽「分組」那一列拿掉「4 組・每組 3 人」小字；只在手動分組還有同學沒分組時，顯示紅字「還有 N 位同學未分組」。排程清單的分組摘要保留。

**為什麼：**
- 已經有「N 人一組」與「查看分組」，摘要文字多餘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 發起競賽，看「分組」那一列。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（調整分組：不能再把同學拖回「未分組」）
**做了什麼：**
- `CourseDetail.jsx`：拿掉「拖到這裡取消分組」——拖拉中不再出現「未分組」區；「未分組」只在還有同學沒分組時顯示（手動分組一開始、或分組後才加入課程的同學），只能從這裡拖進小組，不能把已分組的同學拖回來。
  一併拿掉 `showDropNone` 與拖回未分組的邏輯（同日「修正：調整分組沒辦法拖拉」那則的延遲顯示也不需要了）。

**為什麼：**
- 競賽一定要分組才能進行，不會把有組別的同學移到沒有組別的地方。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 發起競賽 →「查看分組」拖拉同學換組，下方不會出現「未分組」；「手動分組」一開始所有同學在「未分組」，全部拖進小組後消失。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（文件：分組改成跟著競賽走、賽場代碼建立後才顯示）
**做了什麼：**
- `docs/system-flow.md`：分組改成每場競賽在發起競賽視窗選「隨機分組（N 人一組）」或「手動分組」，課程不再固定一份分組；「學生與小組」改名「學生名單」，不顯示小組。
- `docs/api-teacher.md`：拿掉 `GET`／`PUT /courses/:courseId/groups`；`POST /courses/:courseId/competitions` 多送 `grouping`（`mode`、`groupSize`、`groups[{name,memberIds}]`）；排程清單多回 `groups`；
  賽場代碼改成建立競賽後由 API 回傳即可（發起競賽視窗不再先顯示代碼）。

**為什麼：**
- 2026-10-25 決定分組跟著競賽走，組內已達成共識，所以直接寫在 syuan，不另外開 review；教師端已改好（見下方同日紀錄）。

**怎麼跑起來 / 怎麼驗證：**
- 純文件改動。

**還沒做完 / 下一步：**
- 競賽後端（芷琳）：每場競賽存分組、建立競賽時收 `grouping`；代碼建立後才產生。
- 學生端（芊穎）：顯示的組別改成看這場競賽的分組。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（首頁「課程總覽」改名「課程管理」）
**做了什麼：**
- `TeacherHome.jsx`：首頁課程區塊標題「課程總覽」改成「課程管理」，跟側邊欄一致。

**為什麼：**
- 統一用詞。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 首頁課程區塊標題。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽小標題往右縮、首頁拿掉副標題）
**做了什麼：**
- `teacher.css`：發起競賽視窗的小標題（選擇題目、回合數、每回合時間、發布時間、其他說明、分組）往右縮 14px，不跟視窗標題「發起競賽」對齊。
- `TeacherApp.jsx`：首頁上方拿掉副標題「你開設的所有課程」；`Topbar.jsx` 副標題空白時不顯示。

**為什麼：**
- 視覺層次：小標題跟大標題分開；首頁副標題多餘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 首頁上方只剩「首頁」；課程詳情按「發起競賽」看小標題位置。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（分組改成跟著競賽走：課程拿掉小組，發起競賽可選隨機／手動分組）
**做了什麼：**
- `CourseDetail.jsx`：
  - 課程的「學生與小組」改名「學生名單」，拿掉小組欄、小組篩選、「N 組・系統隨機分組」與「調整分組」按鈕。
  - 發起競賽視窗的「分組」改成兩個選項：
    - **隨機分組**：設定「N 人一組」（2～6，預設 3），系統把名單打亂後平均分組，顯示「4 組・每組 3 人」；可按「查看分組」，拖拉調整後會變成手動分組。
    - **手動分組**：照每組人數開好空的小組，所有同學在「未分組」，拖拉分好後按「完成」，顯示「N 組・每組 X～Y 人」；之後按「調整分組」可以再改。
  - 組數＝人數 ÷ 每組人數（無條件進位，每組不會超過設定人數），各組人數最多差 1 人。
  - 還有同學沒分組時，顯示「還有 N 位同學未分組」，「完成並開始監控／排程發布」按不了。
  - 分組放進競賽設定（`config.groups`、`config.groupMode`）；排程清單也顯示這場的分組。下一場競賽重新分組。
- `TeacherApp.jsx`、`data.js`：拿掉課程共用的分組狀態與 `COURSE_GROUPS`。
- `teacher.css`：刪掉沒用到的 `.group-tag`、`.group-mode`、`.roster-head-right`，新增 `.setup-group-line`。
- 修正上一則（發起競賽拿掉賽場代碼）留下的錯誤：`resetSetup` 還呼叫已刪掉的 `setQrUrl`，排程發布時會出錯。

**為什麼：**
- 決定分組方式跟著每一場競賽走，不是課程固定一份。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情：分頁是「學生名單」，沒有小組欄。按「發起競賽」：分組預設隨機，改「N 人一組」組數跟著變；按「手動分組」拖拉分組；排程發布後排程清單顯示分組。

**還沒做完 / 下一步：**
- 文件（system-flow「學生與小組」、api-teacher 的 `/courses/:courseId/groups`、建立競賽時送分組）要改，會影響學生端與競賽後端，另外開給芊穎、芷琳 review。
- 監控台、結果頁的隊伍目前還是假資料（A～E 隊），接後端後改用這場競賽的分組。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽：點題目卡片任何地方都能收起）
**做了什麼：**
- `CourseDetail.jsx`：發起競賽視窗的題目卡片，原本點卡片只會展開、要按「收起 ▲」才收得起來；改成點卡片任何地方都能展開／收起（沒選的題目點下去仍是選取並展開）。

**為什麼：**
- 展開後內容很長，要找「收起」按鈕不方便。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，點題目卡片展開，再點卡片內任何地方收起。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽視窗拿掉副標題）
**做了什麼：**
- `CourseDetail.jsx`：「發起競賽」標題下拿掉「設定題目、回合與發布時間；建立後會在監控台產生賽場代碼」。

**為什麼：**
- 精簡發起競賽視窗的說明文字。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，標題下直接是「選擇題目」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽「選擇題目」拿掉說明）
**做了什麼：**
- `CourseDetail.jsx`：「選擇題目」標題後面拿掉小字「先選分類，再從該分類挑一題」。

**為什麼：**
- 精簡發起競賽視窗的說明文字。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，看「選擇題目」標題。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽「回合數」拿掉說明）
**做了什麼：**
- `CourseDetail.jsx`：「回合數」加減鈕後面拿掉「同一個題目重複練習、找新的答案解方；預設 2 回合」。

**為什麼：**
- 精簡發起競賽視窗的說明文字。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，看「回合數」那一列。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽「每回合時間」說明精簡）
**做了什麼：**
- `CourseDetail.jsx`：「每回合時間」的說明拿掉「這是一回合的時限，預設 20 分鐘；」，只留「競賽中仍可在監控台加時」，跟加減鈕排在同一行。

**為什麼：**
- 說明太長會換到下一行；精簡後跟「回合數」那列一樣排在同一行。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，看「每回合時間」那一列。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（發起競賽視窗拿掉賽場代碼）
**做了什麼：**
- `CourseDetail.jsx`：發起競賽視窗拿掉「賽場代碼」那一列（代碼、複製代碼、QR Code、加入連結），以及用不到的 `qrUrl`、`qrShown`、`copyToast` 狀態；副標題改成「建立後會在監控台產生賽場代碼」。
- `teacher.css`：刪掉只有這一列在用的 `.code-display`、`.code-col`、`.code-actions`、`.qr-panel`、`.qr-link` 樣式。
- 代碼仍在開視窗時先產生（監控台、排程清單要用），只是不在比賽建立前顯示；比賽建立後在監控台「分享代碼」看得到。

**為什麼：**
- 賽場代碼應該在比賽建立後才出現。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，最後一列是「分組」；按「完成並開始監控」，監控台的「分享代碼」看得到代碼。

**還沒做完 / 下一步：**
- 接後端時，代碼改成由「建立競賽」API 回傳，前端不用先產生。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（修正：調整分組沒辦法拖拉）
**做了什麼：**
- `CourseDetail.jsx`：修正上一則「未分組 0 人時不顯示」造成的問題——未分組 0 人時，一開始拖就拖不動。
  改成拖拉開始後（`setTimeout` 下一輪）才顯示未分組放置區（`showDropNone`）；拖拉開始／結束的處理整理成 `startDrag`、`endDrag`。

**為什麼：**
- 在 `dragstart` 當下就插入新的區塊、改動版面，Chrome 會立刻取消這次拖拉（馬上觸發 `dragend`），所以要等拖拉真的開始後才改畫面。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「調整分組」，把同學拖到別組；全部分好組時，拖一個名字，下方會出現「未分組・拖到這裡取消分組」，放開後消失。

**還沒做完 / 下一步：**
- 無。

### 2026-10-25 · 苡瑄（教師端）＋ Claude Code（調整分組：未分組 0 人時不顯示）
**做了什麼：**
- `CourseDetail.jsx`：調整分組視窗的「未分組」區塊，0 人時不顯示；拖拉同學的名字時才出現（提示「拖到這裡取消分組」），才能把同學拖回未分組。

**為什麼：**
- 所有人都分好組時，空的「未分組」區塊佔位置又沒用；但它也是「取消分組」的放置區，所以拖拉中保留。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「調整分組」：全部分好組時看不到未分組；開始拖一個名字，下方出現未分組區。

**還沒做完 / 下一步：**
- 無。

### 2026-10-24 · 苡瑄（教師端）＋ Claude Code（調整分組視窗拿掉說明文字）
**做了什麼：**
- `CourseDetail.jsx`：「調整分組」視窗標題下拿掉「分組方式：…調整後，下一場競賽會使用新的分組。」這段說明，只留標題「調整分組（N 組・M 位同學）」。

**為什麼：**
- 說明太長，拖拉分組的操作看畫面就懂。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「調整分組」，或發起競賽視窗按「查看／調整分組」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-24 · 苡瑄（教師端）＋ Claude Code（發起競賽的「分組」列精簡）
**做了什麼：**
- `CourseDetail.jsx`：發起競賽視窗的「分組」列拿掉「（系統隨機分組），這場競賽會用這份分組」，只留「N 組・M 位同學」；
  `teacher.css` 的 `.setup-group-btn` 拿掉 `margin-left:auto`，「查看／調整分組」按鈕緊接在文字後面。

**為什麼：**
- 說明文字太長，按鈕離太遠。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 課程詳情按「發起競賽」，看「分組」那一列。

**還沒做完 / 下一步：**
- 無。

### 2026-10-24 · 苡瑄（教師端）＋ Claude Code（「老師直接加入學生」的加入按鈕改成白色）
**做了什麼：**
- `CourseDetail.jsx`：「加入」按鈕從藍色主按鈕改成白色（`hint-btn ghost sm`），跟旁邊的「批次匯入」「複製代碼」「QR Code」「調整分組」一致。

**為什麼：**
- 同一個區塊只有它是藍色，看起來不一致。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 進任一門課 →「學生與小組」分頁，「加入」跟「批次匯入（CSV）」同樣式。

**還沒做完 / 下一步：**
- 無。

### 2026-10-24 · 苡瑄（教師端）＋ Claude Code（課程詳情拿掉「課程大綱」分頁）
**做了什麼：**
- `CourseDetail.jsx`：拿掉「課程大綱」分頁（課程簡介、學習目標、評分方式、課程設定），點進課程預設顯示「學生與小組」；`teacher.css` 刪掉沒用到的 `.syllabus-block`。

**為什麼：**
- 每堂課的課程大綱用不到，先拿掉讓課程詳情更精簡。

**怎麼跑起來 / 怎麼驗證：**
- `npm run dev` → 首頁點任一門課，分頁只剩「學生與小組／4D 能力成長／過往競賽紀錄」，預設在「學生與小組」。

**還沒做完 / 下一步：**
- `docs/api-teacher.md` 的 `GET /courses/:courseId` 還有 `syllabus{…}` 欄位，教師端已不用；之後改 API 文件時一起拿掉（共用文件，要請芷琳確認）。

### 2026-10-24 · 苡瑄（教師端）＋ Claude Code（拿掉組內投票與最終回答）

**做了什麼：**
- **不再有組內投票**：學生在回合時間內可以一直上傳答案，有提到新面向或新答案、評分 AI 判斷合理就加分，會影響最終評分。
  教師端跟著改：
  - 監控台（`Arena.jsx`）：拿掉投票階段，回合時間到（或老師按「結束第 N 回合」）直接進入 AI 評分；
    拿掉「結束投票（測試用）」按鈕（10/20 的 TODO 一併完成）；提示文字裡的「投票」都改掉。
  - 「**最終回答**」先拿掉（老師端最後要呈現什麼樣的答案還沒決定）：隊伍詳情的「最終回答」頁籤、
    評分作業的「小組最終回答」區塊與各回合卡片裡的最終回答、`data.js` 的 `finalAnswer` 假資料。
- 前一個 commit 把 10/22「投票改成可複選」的教師端顯示 revert 掉（那個做法已經不用了）。

**為什麼：**
- 團隊決定改掉投票：讓每位學生都能持續貢獻新面向，而不是只選一份最終回答。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過；瀏覽器實際操作：開始競賽 → 結束第 1 回合（提示「會直接進入評分」）→ 直接 AI 評分、沒有投票 →
  改善建議 → 隊伍詳情只剩「對話紀錄」「已談到的面向」→ 評分作業沒有最終回答區塊，console 沒有錯誤。

**還沒做完 / 下一步：**
- 上傳答案怎麼評分、怎麼加分（即時還是回合結束後）、監控台要不要顯示每次上傳的加分，等亭慧補評分規格。
- 規則文件（`scoring-design.md`、`system-flow.md`、`api-teacher.md`）的投票說明要改，另開文件分支請亭慧、芊穎、芷琳確認。
- 老師端要呈現什麼樣的答案（取代原本的最終回答）待決定。
### 2026-11-04 · 芊穎（學生端）＋ Claude Code（中欄候選清單加「全選」＋每項加刪除鈕）

**做了什麼：**
1. **候選清單上方加「全選」**：位置在清單（會捲動的區域）跟手動輸入框之間，是固定的一列，
   不會跟著候選清單一起捲動——清單捲到很下面時，全選鈕還是在同一個位置找得到。勾選範圍只算
   「還沒送出的項目」（已經送出過的本來就不能再勾，不算在全選的計算範圍內）；三態顯示：全部
   還沒勾時顯示未勾選，部分勾選時顯示「部分選取」的樣式（用瀏覽器原生 checkbox 的
   `indeterminate`），全部都勾了才顯示打勾。點一下的行為是「切換」：目前沒有全選就勾滿，
   已經全選了就全部取消，不是只能單向勾選。
2. **候選清單每一項最右邊加叉叉刪除鈕**：點了直接把這一項從候選清單上整個移除，不是只是取消
   勾選。候選清單本身不是一份獨立存著的資料，是即時從 AI 回覆訊息裡的列點彙整出來的，所以刪除
   要新增一個 `removeCandidateText`（`data.js`）回頭把文字從來源（AI 訊息的 `points` 陣列）
   拿掉，不能只改畫面上的本地狀態（不然重新渲染時又會從訊息裡長回來）。已經送出過的項目不能
   刪（叉叉停用），避免使用者誤以為「刪除」等於「取消已經送出、已經算過的分數」。

畫面結構上，原本每一列是一整個 `<label>`（勾選框＋文字都包在裡面，點哪裡都會切換勾選），這次
拆成外層 `.stu-candidate-row`（純排版的 flex 列）包著 `.stu-candidate-row-main`
（勾選框＋文字的 `<label>`）跟獨立的叉叉按鈕兩個手足元素——叉叉是另一個獨立的互動元件，混在
同一個 `<label>` 裡點擊容易行為曖昧（到底是要勾選還是要刪除），拆開就不會有這個問題。

**為什麼：**
候選清單項目一多，一個一個勾選很花時間，全選可以一次搞定「這幾則我全部都要送」的情境；候選
清單裡難免有 AI 回覆或自己打字想法裡使用者根本不想要的內容，之前只能選擇不勾（留著不管），
這次讓使用者可以直接把不要的內容從清單上拿掉，清單更乾淨好讀。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 用 Playwright 驗證：
  - 候選清單是空的時候「全選」不會顯示（沒東西可選，顯示出來也沒意義）。
  - 點「全選」：確認所有還沒送出的候選項目的勾選框一次全部打勾，「送出答案」鈕的「共 N 項」
    數字正確反映；取消其中一項後，「全選」checkbox 正確進入 `indeterminate`（部分選取）
    狀態；再點一次「全選」，確認是「全部重新勾上」（不是維持原狀或變成全部取消）；再點一次，
    確認是「全部取消」（驗證切換行為是依照目前的全選/非全選狀態決定方向，不是寫死只能單向）。
  - 候選清單真的夠長、需要捲動的情況下，捲動清單到底部，量測「全選」這一列的螢幕座標，確認
    捲動前後完全沒有變化（證明真的是固定位置，不是剛好清單不夠長才看起來像固定）。
  - 每一項的叉叉：點擊後確認該項目正確從候選清單上消失（不是只是變灰），且不會意外連動勾選
    框的勾選狀態（驗證拆開 `<label>`／按鈕兩個手足元素確實避免了點擊行為曖昧的問題）。已經
    送出過的項目（灰階、標「地圖上已存在」那種）的叉叉鈕正確停用，強制點擊也不會真的刪除。
  - 重跑整套既有回歸測試（心智圖節點碰撞／裁切、圖例固定底部、版面寬度、示範按鈕、隊伍名稱
    歸屬、基本答案格編號顯示、「送出答案」鈕同時認勾選框跟手動輸入、送出後輸入框焦點不會跑掉、
    三種檢視切換、暫停鎖定、換階段動態格數、Dojo／課程列表／成績頁），在全新啟動的 dev server
    上結果跟上一輪一致，console 全程無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 無。

### 2026-11-04 · 芊穎（學生端）＋ Claude Code（修正：用按鈕送出答案後，輸入框焦點會跑掉，要重新點擊才能繼續打字）

**做了什麼：**
使用者回報：中欄（手動輸入候選答案）跟右欄（跟 AI 對話）這兩個輸入框，如果打完字是按 Enter
送出，送出後可以直接繼續打字；但如果是點畫面上的按鈕送出（「送出答案」鈕／對話框的送出箭頭
鈕），送出後就沒辦法直接繼續打，要重新點擊一次輸入框。

根因：點擊一個按鈕，瀏覽器預設會把鍵盤焦點移到那顆按鈕上（不是留在原本的輸入框）；按鈕送出
後通常也會因為內容被清空、沒有東西可以再送而變成 disabled，瀏覽器會把一個「已經被禁用」的
已聚焦元素的焦點整個移開到 `<body>`——這就是只有「按按鈕」這條路徑才會發生焦點跑掉的原因，
按 Enter 的時候輸入框本身從頭到尾都還是目前的輸入框，沒有這個問題。

上一輪（2026-11-04 稍早那則紀錄）其實已經做過一套「全域鍵盤監聽，偵測到打字時沒有任何輸入框
被選取，就自動把焦點轉送回上一個用過的輸入框」的機制，想解決同一類「送出後要重新點擊」的問題
——但那套做法是「被動等下一次按鍵才去偵測、轉送焦點」，而且只認「看起來像一般字元」的按鍵
（`e.key.length === 1`）。中文注音／拼音輸入法在合成（拼字選字）過程中，瀏覽器收到的
`keydown.key` 常常是 `"Process"` 這種特殊值，不是真的打出來的那個字——會被這個判斷式過濾掉，
導致輸入法合成期間的按鍵沒辦法正確觸發自動轉送焦點，這條路徑對中文輸入不夠可靠。

這次改成更直接、不依賴「猜測下一次按鍵」的做法：在 `handleSubmitAll`（中欄）跟
`sendPrompt`（右欄）這兩個送出函式的最後，不管是被 Enter 鍵觸發還是被按鈕點擊觸發，統一都
主動呼叫一次 `inputRef.current?.focus()`，送出完就直接把焦點點名移回輸入框本身，不是被動
等偵測。原本那套全域鍵盤監聽的機制留著當作其他情境（例如點擊畫面空白處之後又改變主意、沒有
重新點輸入框）的備援，不衝突。

**為什麼：**
使用者希望「送出後還是能繼續打，不論送出的方法」，點按鈕這條路徑目前是唯一還會讓輸入框失焦
的情況。比起繼續在「偵測下一次按鍵再轉送」這條路上補強（例如額外處理 `"Process"` 這種輸入法
事件，但沒辦法真的確定在所有瀏覽器／輸入法組合下都可靠），直接在送出的當下就主動把焦點移回去
是更直接、更不會受瀏覽器或輸入法細節影響的做法——不用去猜使用者接下來會按什麼鍵、用什麼語言
輸入，送出完當下焦點就已經備好了。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 用 Playwright 驗證：
  - 中欄手動輸入框打字後點「送出答案」鈕（不按 Enter），送出完直接檢查
    `document.activeElement`，確認就是這個輸入框本身（不是 body、不是按鈕），不用靠打字
    才能間接驗證有沒有轉送成功。
  - 右欄對話框打字後點送出箭頭鈕（不按 Enter），同樣直接檢查 `document.activeElement` 確認
    就是該 textarea 本身；等 AI 的 700ms 模擬回覆跑完之後再檢查一次，確認焦點全程沒有跑掉
    （不是暫時對、回覆跑完又不對）。
  - Enter 鍵送出的路徑一樣驗證 `document.activeElement` 正確（回歸測試，確認沒有改壞原本就
    正常的那條路徑）。
  - 重跑整套既有回歸測試（心智圖節點碰撞／裁切、圖例固定底部、版面寬度、示範按鈕、隊伍名稱
    歸屬、基本答案格編號顯示、「送出答案」鈕同時認勾選框跟手動輸入、三種檢視切換、暫停鎖定、
    換階段動態格數、Dojo／課程列表／成績頁），在全新啟動的 dev server 上結果跟上一輪一致，
    console 全程無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 無。

### 2026-11-04 · 芊穎（學生端）＋ Claude Code（修正「送出答案」按鈕對手動輸入沒反應的問題）

**做了什麼：**
使用者回報中欄「送出答案」按鈕按不了。來回確認後發現：這不是按鈕本身壞掉（勾選 AI 列點候選
項目、按下按鈕送出的那條路徑本來就是通的），而是使用者實際的操作方式是**在手動輸入框打字**，
預期打完字可以直接按「送出答案」鈕送出——但上一輪把「加入清單」按鈕拿掉、改成手動輸入框按
Enter 直接送出評分之後，「送出答案」鈕的邏輯沒有跟著更新，它仍然只認「有沒有勾選候選清單
裡的項目」，完全不會去看手動輸入框裡打了什麼字。所以只要使用者是透過手動輸入框打字（而不是
先勾選 AI 列點候選項目），這顆鈕就會一直維持灰階停用的樣子，看起來就像「按不了」。

修法：把兩條原本分開的送出邏輯（`handleManualSubmit` 處理手動輸入框按 Enter、
`handleSubmitChecked` 處理勾選候選項目後按鈕送出）合併成一條 `handleSubmitAll`：

- 「送出答案」鈕的 disabled 判斷改成 `已勾選的候選項目數 + 手動輸入框目前是否有打字`，
  只要兩者其中之一有內容，鈕就會亮起來、可以按。
- 按下去（不管是按鈕本身，還是在手動輸入框按 Enter）會把「目前勾選的候選項目」跟「手動輸入框
  裡的文字（如果有打字的話）」合併成一批，一次送出評分，不是只送其中一種。
- 按鈕文字從「送出答案（已勾選 N 項）」改成「送出答案（共 N 項）」，因為現在計入的不只是勾選
  框，手動輸入框打的字也算一項，原本的「已勾選」字眼不準確了。

**為什麼：**
上一輪把「加入清單」按鈕拿掉、改成手動輸入框按 Enter 直接送出，是為了讓使用者打完字能一步
送出、不用多一道「先加進清單、再勾選」的手續；但當時沒注意到畫面上同時留著一顆「送出答案」
按鈕，使用者看到這顆按鈕會直覺以為打完字按它也能送出，結果它只認勾選框、對手動輸入框的內容
完全沒反應，兩個入口（Enter／按鈕）的行為不一致，才會被誤以為是「壞掉」。這次讓兩個入口統一
做同一件事，使用者不管用哪一種方式都能送出，不用特別記得「手動輸入只能按 Enter、按鈕只認
勾選框」這種內部實作細節。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 用 Playwright 驗證：
  - 在手動輸入框打字（不按 Enter），確認「送出答案」鈕即時從停用變成可按，文字顯示
    「送出答案（共 1 項）」；按下按鈕，確認分數正確增加、toast 正確顯示、輸入框正確清空。
  - Enter 直接送出仍然正常運作（沒有因為合併邏輯而壞掉）。
  - 同時勾選一項 AI 列點候選項目、又在手動輸入框打字，按「送出答案」鈕，確認按鈕文字正確顯示
    「送出答案（共 2 項）」、送出後兩項都正確記到 `submittedTexts`（候選清單裡勾選過的那項
    變灰色停用）、分數正確累加、手動輸入框正確清空。
  - 什麼都沒勾選、手動輸入框也是空的時候，按鈕正確維持停用狀態、不顯示「共 N 項」字樣。
  - 在診斷這個問題的過程中，為了先排除「真的是按鈕互動層級壞掉」的可能性，用 Playwright 測過
    直接點 checkbox、點候選項目文字、縮小視窗（<1180px 單欄版面）、正式 build（`vite preview`
    而不是 dev server）、先操作心智圖縮放拖曳再點、中斷一半的拖曳動作等好幾種情境，確認
    「勾選候選項目→按送出」這條路徑本身在所有情境下都是通的，問題只在手動輸入框那條路徑完全
    沒接上按鈕，排除了其他方向的懷疑才鎖定根因。
  - 重跑整套既有回歸測試（心智圖節點碰撞／裁切、圖例固定底部、版面寬度、示範按鈕、輸入框免
    重複點擊的全域聚焦邏輯、隊伍名稱歸屬、基本答案格編號顯示、三種檢視切換、暫停鎖定、換階段
    動態格數、Dojo／課程列表／成績頁可以正常打開），在全新啟動的 dev server 上結果跟上一輪
    一致，console 全程無錯誤。
  - `grep` 確認沒有殘留引用已經拿掉的 `handleManualSubmit`／`handleSubmitChecked` 函式名稱。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 無。

### 2026-11-04 · 芊穎（學生端）＋ Claude Code（同一輪調整：答案改記在隊伍名下、基本答案格改顯示編號）

**做了什麼：**
同一輪（`stuFE` 分支，上一則紀錄之後）的追加調整：

1. **送出的答案統一記在使用者所屬的隊伍名下，不是記成「你」**：公開搶答區的紀錄（`publicBuzz`
   裡的每一筆）原本不管誰送出的，一律寫死 `team: '你'`；狀態列顯示的隊名也是另外寫死在 JSX
   裡的 `C 隊` 字串，兩邊各自寫死、互不相干。這次在 `freshArenaState()` 加一個
   `myTeam: 'C 隊'` 欄位當單一事實來源，`submitArenaAnswer` 送出公開搶答內容時改記
   `state.myTeam`，狀態列也改成讀 `{state.myTeam}`，不再各自寫死。效果：心智圖下方的顏色
   圖例現在只會列出像「A隊」「B隊」「C隊」這種隊伍名稱（不會再混進「你」），因為圖例本來就是
   直接從 `publicBuzz` 紀錄裡每一筆的 `team` 欄位取不重複值列出來的，上游資料一致了，圖例
   自然就對了，不用額外改圖例自己的程式碼。分數（`myScore`）跟基本答案格的命中進度
   （`stage.revealed`）本來就是記在整個 `state` 底下（不是切到個別使用者），這個 demo
   架構裡一個瀏覽器工作階段本來就代表「這一隊」的視角，所以「分數是隊伍共享」這件事不用
   額外加程式碼，是資料結構本來就有的性質，這次只是把團隊*名稱*的顯示／記錄統一好。
2. **基本答案格框框太小放不下文字，改成固定顯示編號（1、2、3……），命中後用顏色「亮燈」，
   滑鼠移上去才顯示完整答案文字**：原本命中後會顯示「答案前 4 個字＋刪節號」，格子那麼小
   根本看不清楚在寫什麼，索性拿掉文字預覽，格子固定顯示自己的編號（`{i + 1}`，不管有沒有
   命中都顯示，編號本身不會透露任何答案內容）；有沒有命中改成完全交給既有的
   `.stu-basic-chip-revealed` 樣式（背景色、邊框色變化）來區分，也就是使用者講的「只亮燈」；
   原本就有的 hover 顯示完整內容的 tooltip（`.stu-basic-chip-tip`）邏輯完全沒動，一樣只有
   命中過的格子才有 tooltip 可以看，不會因為滑鼠移到還沒命中的格子上就先偷看到答案內容。

**為什麼：**
使用者指出每個使用者送出答案時系統邏輯上應該是整隊共享的行為（答案歸隊伍、分數歸隊伍），但
畫面上圖例卻混雜「你」這種以個人視角命名的標籤，跟其他隊伍的「B 隊」這種隊伍命名不一致，看
起來像是不同層級的東西混在一起；基本答案格子本身設計得很小（這樣才放得下 6 格在一排），塞進
文字預覽反而擠壓、看不清楚，不如乾脆不要塞文字，用純數字編號取代，想看完整內容再 hover。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 用 Playwright 驗證：
  - 狀態列隊名正確顯示「C 隊」（來自 `state.myTeam`，不是寫死在 JSX 裡）；手動輸入一則不會
    命中基本答案的內容送出後，心智圖圖例正確列出「B 隊」（demo 預先放的別隊紀錄）跟
    「C 隊」（自己剛送出的那筆），確認圖例裡完全沒有「你」這個字樣。
  - 基本答案格：命中前後格子上顯示的文字都是編號 1～6（不會因為命中就變成截斷的答案文字）；
    命中前沒有 tooltip 元素；命中 1 格後該格正確變成「亮燈」樣式、對應 tooltip 元素出現但
    預設 `opacity:0`（滑鼠還沒移上去看不到），滑鼠移上去後 `opacity` 變 1 且顯示完整的
    基本答案原文。
  - 重跑整套既有回歸測試（心智圖節點碰撞／裁切、圖例固定底部不用捲動、版面寬度、示範按鈕、
    輸入框免重複點擊的全域聚焦邏輯、三種檢視切換、AI 候選清單勾選送出流程、暫停鎖定、換
    階段動態格數、Dojo／課程列表／成績頁可以正常打開），在全新啟動的 dev server 上結果
    跟上一輪一致，console 全程無錯誤。
  - `grep` 確認沒有殘留引用已經拿掉的東西（`answer.slice` 截斷文字的寫法、寫死的 `'你'`
    team 標籤）。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- `myTeam: 'C 隊'` 目前還是寫死在 `freshArenaState()` 裡的 demo 值，之後應該要改成由登入／
  分隊資料決定這個使用者實際是哪一隊，不是永遠都是「C 隊」。

### 2026-11-04 · 芊穎（學生端）＋ Claude Code（PR #84 merge 後的後續調整：示範按鈕、輸入框免重複點擊、心智圖圖例固定底部）

**做了什麼：**
PR #84（賽場畫面大改版）已經 merge，這是 merge 之後的新一輪調整（新開分支/PR，不是延續
已經關掉的 #84）。使用者體驗過賽場畫面之後提出三個調整：

1. **新增「（Demo）示範答對一格基本答案」按鈕**：讓使用者可以直接看到「命中基本答案」的效果，
   不用自己想一句跟題庫裡的基本答案很像的句子去試。拿這個階段還沒亮起來的基本答案原文（陣列
   裡下一個 `!stage.revealed.includes(i)` 的項目），直接呼叫 `submitArenaAnswers`——跟使用者
   自己打字送出走同一套邏輯，不是另外寫一條假的「直接把格子點亮」捷徑，所以示範出來的效果
   （基本答案板那一格從 ? 變亮、心智圖中間框更新、加 2 分、跳 toast）跟真正命中時完全一樣。
   這個階段的基本答案全部亮完之後按鈕自動停用（`nextBasicIndex === -1`）。
2. **對話框／候選清單輸入框不用每次都重新點擊**：
   - 根因：AI 對話框的 `<textarea>` 原本有 `disabled={aiPending}`——送出訊息後等 AI
     「思考」回覆的那 700ms 期間輸入框會被停用，瀏覽器會自動把焦點移開，700ms 後輸入框雖然
     恢復可用，但焦點已經不在上面了，所以每次要再打字都得重新點一下。拿掉這個 `disabled`，
     讓使用者可以在等待回覆的同時繼續打字（按 Enter 送出仍然會被 `sendPrompt` 內部的
     `aiPending` 判斷擋下，不會真的連續送出兩次，只是輸入框本身不會被停用、焦點不會跑掉）。
   - 比根因修復更進一步：使用者的要求是「除非使用者親自點擊網頁空白處，否則打字一定能輸入到
     中間或右邊的輸入框」，不只是解決「AI 回覆期間」這一種情況。做法：用一個 `useRef`
     （`lastActiveInputRef`，不放進 state，純粹給下面的鍵盤監聽查，不需要為了它觸發重新渲染）
     記住「使用者上一次點進去打字的是哪一個輸入框」（AI 對話框還是中欄手動輸入），在 `window`
     上掛一個全域 `keydown` 監聽：按下的是看起來像打字的鍵（不是 Ctrl/Cmd/Alt 組合鍵、不是
     Enter／Backspace／方向鍵這些非單一字元的控制鍵）、而且目前沒有任何輸入框被選取時，就
     同步呼叫 `lastActiveInputRef` 記錄的那個輸入框的 `.focus()`——因為是同步呼叫，瀏覽器
     接著處理這個按鍵本身「把字元打進去」的預設動作時，焦點已經換好了，字元會正確落進新聚焦
     的輸入框，不會憑空消失或跑錯地方。點擊網頁空白處（沒點中任何 `input`／`textarea`／
     `button`／`a`／`label`／`select`／`svg`／`[role="tab"]` 的地方）會把這個記錄清掉，之後
     打字才不會又被搶走焦點，直到使用者重新點一次某個輸入框。
3. **心智圖下面的「{N} 個答案」＋顏色圖例固定在左欄底部，不用捲動，縮放心智圖也不會動到它們**：
   原本圖例跟心智圖畫布包在同一個會捲動的容器裡，畫布本身（原本固定 430px 高）加上圖例的
   高度常常超過左欄可視範圍，圖例會被擠到要捲軸才看得到。改成外層 `.stu-kmap-view` 是 flex
   直向排列，畫布 `flex:1` 吃掉扣掉圖例之後剩下的空間，圖例 `flex:none` 固定排在最後面、
   是跟畫布平行的手足元素，不是包在畫布的捲動容器裡——畫布縮放只套用 CSS `transform` 在畫布
   內部的那一層，本來就不會影響圖例這個獨立元素的版面位置。
   - 連帶發現的問題：畫布高度從寫死的 430px 改成用 flex 彈性撐出來之後，原本拿「中間基本答案
     框／節點卡片的固定 px 尺寸佔畫布高度的百分比」寫死成常數（`CENTER_HALF_H_PCT`／
     `NODE_HALF_H_PCT`）的算法又對不上了——跟上一輪候選清單欄變寬、畫布跟著變窄導致節點重疊
     是同一類問題，只是這次换成高度在變。與其每次版面一調整就要重新手動校正一次常數，這輪
     直接把這個「用百分比常數」的設計換掉：`kmapNodePos` 改成吃 `canvasW`／`canvasH` 兩個
     參數，現場用傳進來的畫布實際寬高去算百分比；畫布實際尺寸則是用 `ResizeObserver` 即時
     量 `.stu-kmap-canvas` 的 `clientWidth`／`clientHeight`（這兩個不受 `--ui-zoom` 那層
     `transform:scale` 影響，量到的就是未縮放前的 CSS 邏輯像素）存進 `kmapCanvasSize`
     state，畫布之後不管因為版面怎麼調整而變寬變窄變高變矮，都會自動重新量測、自動適應，不用
     再回來手動調一次常數。中間框／節點的 CSS 寬度也從上一輪用的 `cqw`（container query
     單位）改回單純的固定 px（160px／112px）——因為百分比換算現在整個搬到 JS 那邊現場算，
     CSS 這邊不再需要自己也是百分比，改回固定 px 反而更單純好懂。

**為什麼：**
使用者想先看看「答對基本答案」實際長什麼樣子，不想自己湊一句夠像的話去試；對話框跟候選清單
反覆要重新點擊輸入框，操作上很煩，而且造成這個煩的根本原因（`disabled={aiPending}`）解決後，
使用者進一步明確定義了想要的完整行為（除非點空白處，否則打字一定有地方可以進）；圖例被捲動
擋住、放大心智圖時又擔心圖例被影響，所以要求固定在底部又要跟縮放脫鉤。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 用 Playwright 驗證：
  - 示範按鈕：點「（Demo）示範答對一格基本答案」確認基本答案板對應格子正確變亮、分數
    正確 +2、toast 正確顯示命中的那句基本答案原文；連點 6 次（這個階段共 6 格）後按鈕正確
    停用。
  - 輸入框焦點：送出第一則聊天訊息後，在 AI「思考」的 700ms 期間確認 `document.activeElement`
    仍然是該 `<textarea>`（不是被 disabled 踢掉）；等回覆完成後不重新點擊、直接打字，確認
    文字正確進到 textarea 裡。中欄手動輸入框按 Enter 送出後，同樣不重新點擊直接打字，確認
    文字正確進到該輸入框（驗證 `lastActiveInputRef` 正確記住「上一個用過的輸入框」）。點擊
    畫面空白處（例如左欄的 eyebrow 文字）之後再打字，確認兩個輸入框的內容都沒有變化、
    `document.activeElement` 維持在 `BODY`（驗證沒有東西搶走焦點）。
  - 心智圖圖例固定：量測左欄 `.stu-kmap-view` 的 `scrollHeight`／`clientHeight` 相等（不需要
    捲動）；量測圖例 `.stu-kmap-footer` 的位置，確認在縮放按鈕點 3 次「放大」前後完全沒有
    變化（證明縮放不會牽動圖例）。
  - 心智圖節點碰撞：改用動態量測之後，重新驗證 5 個節點（手動輸入＋ AI 列點混合送出）在新的
    （彈性高度的）畫布尺寸下，中間基本答案框跟節點彼此、節點跟左欄邊界，全部零重疊零裁切。
  - 原本賽場互動的整套測試（狀態列圓點數、三種檢視切換、AI 候選清單勾選送出流程、暫停鎖定、
    換階段動態格數）、版面寬度（候選清單欄約 376px、賽場出口按鈕間距約 14px）全部重新跑過
    一輪，結果跟上一輪一致，console 全程無錯誤。
  - 跑過一輪更大範圍回歸檢查（Dojo／課程列表／成績頁可以正常打開），確認沒有牽連壞掉其他
    畫面。
  - `grep` 確認沒有殘留引用已經拿掉的東西（例如舊的百分比常數名稱、`.stu-kmap-dot`）。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 全域打字自動聚焦的行為目前只處理了「看起來像可見字元」的按鍵（`e.key.length === 1`），
  沒有處理 Backspace／貼上（Ctrl+V）等情況——使用者點空白處之後如果直接按 Ctrl+V 貼上，
  不會自動聚焦進輸入框（這是刻意的，貼上通常是要貼到特定位置，自動搶焦點反而可能貼錯地方），
  但如果之後使用者覺得這種情況也該自動聚焦，需要再討論要不要擴大涵蓋範圍。
- 「點擊空白處」的判定目前是「沒點中任何互動元件」，包含點到一般文字內容（例如聊天泡泡裡的
  文字、狀態列的隊名文字）也會被當成空白處、清掉焦點記錄——這跟使用者原本講的「網頁空白處」
  字面上不完全一樣，但實際行為上差異很小（反正那些地方本來就不是輸入框），先採用這個比較
  容易維護的判定方式，如果之後使用者覺得有感覺不對的地方再調整判定範圍。

### 2026-11-04 · 芊穎（學生端）＋ Claude Code（同一輪 PR #84：心智圖加縮放拖曳、中欄加寬、手動輸入改 Enter 直接送出）

**做了什麼：**
使用者看過心智圖版本後提出三個調整，同樣是 PR #84 這一輪的追加修正：

1. **心智圖可以像地圖一樣縮放／拖曳**：`.stu-kmap-canvas` 變成固定大小的「視窗」
   （`overflow: hidden`），原本直接放在裡面的 SVG 連接線／基本答案板／節點，現在全部包進
   一層新的 `.stu-kmap-zoom-layer`，縮放／拖曳都是對這一整層做 CSS `transform`
   （`translate(pan) scale(zoom)`），不是去改每個節點自己的座標——這樣節點彼此的相對位置、
   連接線永遠對得上，不用縮放時重新算一次 `kmapNodePos`。操作方式：滾輪縮放（原生
   `wheel` 事件，`{ passive: false }` 手動掛，不用 React 的 `onWheel`——那個預設是被動監聽，
   裡面呼叫不了 `preventDefault()`，滾動心智圖時會連帶把外層頁面也捲動，還會噴 console
   警告）；拖曳平移（`pointer` 系列事件，滑鼠／觸控都支援，用 `setPointerCapture` 讓拖曳中
   途滑出畫布範圍還是能繼續追蹤）；右上角 ＋／－／⟲（重置）三顆按鈕，給沒有滾輪或想要精確
   操作的人用；雙擊畫布也會重置視角。換題目／換階段時縮放跟平移會自動重置（不留在上一題的
   視角）。
2. **中間候選清單欄加寬，整個版面跟著往右邊賽場出口按鈕靠近**：發現 `.stu-arena-layout-v2`
   原本的 `max-width: calc(100% - 90px)` 是多留的——右邊留白給賽場出口按鈕這件事，
   `.stu-main` 這個共用容器本身的 110px 右邊留白早就已經夠用了（程式裡原本的註解其實也這樣
   寫，只是當初 CSS 沒有真的照著做），這個額外的 90px 純粹是浪費版面空間，拿掉後直接讓三欄
   整體變寬；再把三欄比例從 `2.6fr 1fr 1.55fr` 調成 `2.2fr 1.6fr 1.5fr`，加寬候選清單欄（原本
   最窄，裡面要放 AI 列點＋輸入框，太窄很擠）的佔比。兩個改動加起來，候選清單欄從原本約
   221px 寬到變成約 376px。
3. **候選清單欄自己打字輸入的想法，改成按 Enter 直接送出評分，拿掉「加入清單」按鈕**：原本
   手動輸入要先按「加入清單」把文字丟進候選清單、再勾選、再按「送出答案」才算數；現在改成
   按 Enter 直接呼叫 `submitArenaAnswers` 送出評分（不經過候選清單／勾選那一步），跟 AI 列點
   那批「先進候選清單、勾選後按送出答案」的流程分開。AI 列點那邊的候選清單＋勾選＋送出流程
   完全沒動。

**為什麼：**
使用者覺得心智圖節點一多會擠在小小的畫布裡不好看清楚，希望能像地圖那樣放大局部細看；版面上
三欄右邊留白明顯比賽場出口按鈕本身還大一截，是多餘的空間，中間候選清單欄又是三欄裡最窄、內容
卻最多（AI 列點＋輸入框）的一欄，理應優先分到多出來的寬度；手動輸入答案這件事使用者覺得「打完
就是要送出」，不需要像 AI 列點那樣要先勾選再按送出按鈕，多一道手續。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場，左欄預設「全班的答案」心智圖右上角就有縮放按鈕。
- 用 Playwright 驗證：
  - 心智圖縮放：點右上角＋／－按鈕確認 `.stu-kmap-zoom-layer` 的 `transform` 數值正確變化
    （`scale` 隨之增減）；滾輪縮放（`mouse.wheel`）同樣確認 `transform` 變化，且 console
    沒有「Unable to preventDefault inside passive event listener」這類警告；拖曳
    （`mouse.down` → `move` → `up`）確認 `transform` 的 `translate` 值正確跟著滑鼠位移；
    點擊⟲重置按鈕確認 `transform` 變回單位矩陣（`matrix(1, 0, 0, 1, 0, 0)`）。
  - 版面寬度：量測 `.stu-arena-layout-v2` 右邊界跟 `.stu-mascot-wrap`（賽場出口按鈕）左邊界
    的距離，從原本 117px 左右縮到 13.9px（剛好留一點呼吸空間，不會貼在一起），確認兩者沒有
    重疊；候選清單欄寬度從約 221px 變成約 376px。
  - 手動輸入：確認畫面上已經找不到「加入清單」按鈕；在輸入框打字按 Enter，確認分數立刻更新、
    toast 正確顯示搶答結果、輸入框清空，且這則內容正確出現在心智圖節點裡。
  - 候選清單欄變寬、整欄位置跟著右移之後，連帶心智圖畫布的實際寬度也變了（原本量測約
    523px，現在約 464px）——這讓上一輪用固定 px 校準的「節點閃開中間框」安全半徑公式
    （`kmapNodePos` 的 `CENTER_HALF_W_PCT`／`NODE_HALF_W_PCT` 等常數）又對不起來，重新出現
    節點跟中間基本答案框重疊的 bug。根因是中間框／節點的寬度原本寫死 px（160px／112px），
    欄位變窄後這兩個固定寬度佔畫布的比例就變大了，常數卻沒有跟著變。改成用 CSS container
    query 單位 `cqw`（在 `.stu-kmap-canvas` 開 `container-type: inline-size`，中間框跟節點
    改用 `cqw` 當寬度單位，不是一般的 `%`——節點那層巢狀在沒有設寬度的
    `.stu-kmap-node-wrap` 裡面，一般 `%` 寬度會因為「容器寬度本身也取決於內容」的循環依賴算
    不出正確值，`cqw` 不受這層巢狀影響，直接以 `.stu-kmap-canvas` 的寬度為準）取代固定 px，
    讓這兩個框永遠佔畫布固定比例，不管欄寬怎麼變都跟公式假設的常數對得上；量測確認中間框、
    節點量出來的「佔畫布寬度百分比」跟常數完全一致（17.80%／12.50%），5 個節點全部不重疊、
    不裁切。
  - 原本賽場互動的整套測試（狀態列圓點數、三種檢視切換、AI 列點候選清單勾選送出、暫停鎖定、
    換階段動態格數）全部重跑一遍，結果跟改版前一致，console 無錯誤。
  - 跑過一輪更大範圍回歸檢查（Dojo／課程列表／成績頁可以正常打開），確認沒有牽連壞掉其他
    畫面。
  - `grep` 確認「加入清單」字樣、`addManualCandidate` 的 import 都已經沒有殘留引用。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- `cqw` 是比較新的 CSS 語法（container query），這次用的是本地預裝的 Chromium 測試，沒有
  特別跨瀏覽器驗證過；如果之後要支援比較舊的瀏覽器，要留意這個相容性。
- 縮放範圍目前寫死在 0.6～2.5 倍（`KMAP_ZOOM_MIN`／`KMAP_ZOOM_MAX`），沒有特別跟畫面稿或
  使用者再確認這個範圍是否剛好；如果之後節點數量變得很多（例如全班人數很多、搶答很踴躍），
  可能需要重新評估縮放上限夠不夠看清楚每個節點。
- 候選清單欄的 `addManualCandidate`／`manualCandidates` 這個資料層函式跟欄位還留在
  `data.js` 裡（`stage.manualCandidates` 現在永遠是空陣列，沒有任何地方還會寫入），因為
  這次只拿掉「加入清單」這個操作本身，沒有進一步清掉底層資料結構，避免動到範圍以外的地方；
  之後如果確定不會再用到，可以一起清掉。

### 2026-11-03 · 芊穎（學生端）＋ Claude Code（修正同一輪 PR #84：公開搶答區改回真正的心智圖，有連接線）

**做了什麼：**
使用者看完上一則的 Slido 式有機排列版本後說「算了，直接改成心智圖這樣好了」——推翻上一則
的改法，要求公開搶答區改回最原始設計：中間一個虛線框住的「基本答案」板，四周散落全班的公開
搶答紀錄，中間跟每個節點之間用依隊伍上色的 SVG 線連起來。這是同一輪 PR（#84）的第三次追加
修正：

1. **拿掉 Slido 式卡片牆，改回 SVG 連接線心智圖**：`Arena.jsx` 的「全班的答案」檢視改成
   `.stu-kmap-canvas`（固定高度、`position: relative`），裡面疊三層：SVG `<line>`
   （`viewBox="0 0 100 100"`，每條線依隊伍顏色＋每 4 條夾一條虛線）、中間的基本答案板
   （`.stu-kmap-center`，虛線框＋小格子，邏輯不變：命中顯示前 4 字＋刪節號、hover 看完整
   內容、只有自己隊看得到進度）、四周散落的答案節點（`.stu-kmap-node-wrap`）。拿掉上一輪的
   `.stu-slido-grid`／`.stu-slido-card` 等 class，JSX／CSS 都已 `grep` 確認沒有殘留引用。
2. **節點位置改用算出來的座標，不是隨機或正圓等距**：`kmapNodePos(index, total)` 從正上方
   開始繞一圈分佈角度，半徑依索引小幅錯開，不是機械式等距的正圓。
3. **修掉過程中發現的三個 CSS bug（都是這次新加的心智圖畫面才會踩到，不影響其他畫面）：**
   - 節點文字被壓成一行一個字：絕對定位的節點卡片只設 `max-width`、沒有明確 `width`，
     瀏覽器 shrink-to-fit 算寬度失準（巢狀在另一個 `position:absolute` 的 wrap 裡更明顯），
     中文又沒有空白可以斷行，整塊看起來變成直的一條。加上 `width: max-content` 解決。
   - 四周節點被裁到畫面外、看不到／點不到：節點用索引算出的半徑（`rx`/`ry`）太大，加上
     邊緣節點的錨點是貼齊卡片邊緣（`translate(-100%, ...)` 之類），卡片本身的寬度又會讓
     它更往外延伸，超出左右欄位的捲動範圍（`overflow` 容器滾動起點是 0，延伸到負值的部分
     完全看不到也點不到）。
   - 節點卡片蓋住中間的基本答案板：兩者都是固定大小、節點又沿橢圓分佈，角度接近水平時 x
     方向怎麼加大半徑都會跟中間框的左右邊界重疊，角度接近垂直時換成 y 方向又會卡到——不是
     單純加大半徑能解決的問題。
4. **改成一套會算「要不要閃開中間框」的定位邏輯，而不是調半徑數字硬試**：`kmapNodePos` 針對
   每個節點的角度，分別算出「只要 x 方向夠遠就不會重疊」跟「只要 y 方向夠遠就不會重疊」各自
   所需的最小半徑，挑兩者裡**在畫布範圍內還做得到**、而且比較小的那一個套用，節點才不會被迫
   全部擠在很遠的同一圈、也不會真的跟中間框疊在一起。同時把節點文字改成 CSS
   `-webkit-line-clamp` 固定只顯示 2 行＋刪節號（`title` 屬性顯示完整內容），因為文字長度
   不一（AI 列點、手動輸入都可能很長）會讓節點高度變動太大，算法假設的「節點半高」常數才站
   得住腳。拿掉原本貼在節點位置上的小圓點（`.stu-kmap-dot`）：節點改成正中心對齊連接線端點
   後，小圓點會疊在節點文字正中間變成一個奇怪的符號，而 SVG 線本身在節點下方畫出來，視覺上
   線本來就會「插進」節點卡片，不需要額外的圓點當連接點。

**為什麼：**
使用者在看過「拿掉連接線、改成 Slido 卡片牆」的版本後，覺得還是比較喜歡原始的心智圖設計（有
連接線、中心放射狀散落答案），直接要求整個改回去，優先度高於上一輪的修正。過程中三個 CSS bug
都是因為心智圖這種「用百分比座標疊加絕對定位元素＋SVG 線」的畫法比較少見，踩到瀏覽器版面計算
的邊角案例（shrink-to-fit、捲動容器負座標裁切、矩形碰撞只看半徑不看畫布邊界），用
`getBoundingClientRect()` 量測＋寫一支純函式先離線驗證過 2～14 個節點都不會重疊／裁切，確定
公式本身沒問題後才套回畫面，不是改一次測一次用肉眼賭運氣。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場，左欄預設就是「全班的答案」檢視。
- 用 Playwright 驗證：
  - 用一支純 Node 腳本（不開瀏覽器）把 `kmapNodePos` 的公式搬出來跑，對 2～14 個節點全部檢查
    「跟中間框是否重疊」「是否超出畫布邊界」，全部通過才套回 `Arena.jsx`。
  - 實際畫面：加 4 個手動候選＋AI 列點共 7 項勾選送出（扣掉跟預設資料重複的，最後是 5 個
    節點），量測每個 `.stu-kmap-node` 的 `getBoundingClientRect()`，確認沒有一個節點跟左欄
    捲動容器邊界重疊（不會被裁掉）、也沒有一個節點跟中間基本答案板的框重疊。
  - 節點文字改成長文字（示範用的長列點文字）後，確認固定顯示 2 行＋刪節號，不會撐爆高度。
  - 原本賽場互動的整套測試（狀態列圓點數、三種檢視切換、候選清單勾選送出、暫停鎖定、換階段
    動態格數）全部重跑一遍，結果跟改版前一致，console 無錯誤。
  - 跑過一輪更大範圍回歸檢查（Dojo／課程列表／成績頁可以正常打開），確認沒有牽連壞掉其他
    畫面；`Dojo.jsx` 共用的 `.stu-chat-conv` 樣式沒有被動到。
  - `grep` 確認被拿掉的 `.stu-slido-*`、`.stu-kmap-dot` 在 JSX 跟 CSS 都沒有殘留引用。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- `kmapNodePos` 裡中間基本答案板、節點卡片的「半寬／半高佔畫布百分比」是用目前這組
  CSS 尺寸（字級、padding、chip 格數排版）量出來的常數，不是即時量測 DOM 算出來的——如果
  之後有人改動這幾個 class 的尺寸（例如基本答案格數上限、字級），要記得重新用腳本驗證一次
  2～14 個節點是否還會重疊，不能只憑肉眼看單一個案例覺得「好像沒問題」。
- 畫布寬度假設是以 1440px 寬的 demo 測試視窗量出來的比例，螢幕寬度差異較大時（例如縮到
  1180px 斷點附近，三欄會整個改成單欄堆疊版面）沒有特別驗證過這組心智圖常數還準不準，之後
  有時間可以針對那個斷點前後的寬度也跑一次驗證腳本。

### 2026-11-03 · 芊穎（學生端）＋ Claude Code（修正同一輪 PR #84：公開搶答區拿掉太整齊的表格排版，改成 Slido 文字雲式的有機排列）

**做了什麼：**
使用者澄清：當初說「把心智圖改掉」，意思是拿掉節點之間的連接線、改成 Slido 那種答案區的樣子
（連線拿掉、卡片自然散落），不是要變成我做的那種每格一樣寬、對得整整齊齊的表格。這是同一輪 PR
（#84）的追加修正：

1. **公開搶答區的色塊卡片拿掉強制等寬排版**：原本 `.stu-slido-card` 是 `max-width: calc
   (33.33% - 6px)`（固定三欄表格），改成 `flex: 0 1 auto; max-width: 230px;`——每張卡片的
   寬度跟著自己的文字內容走，不是被切成相同寬度的格子，排起來會有長短不一的自然感。
2. **每張卡片加上依序交錯的小角度（`rotate`）**：用卡片在清單裡的索引算出一個 -1 到 +3 度
   之間交錯的角度（寫在行內 `style`，不是隨機、每次重新渲染都一樣，不會畫面閃爍跳動），讓
   整排卡片看起來像是隨手貼上去的，不是機械式水平對齊的格子，呼應 Slido 文字雲「有機排列」
   的感覺。
3. **補回原本心智圖設計（圖二）裡有、但這次改版沒有保留的兩個細節**：
   - 「{N} 個答案」數量徽章，放在「公開搶答區」標題同一行的右邊（`.stu-lpanel-subhead-row`
     ＋ `.stu-slido-count`）。
   - 色塊顏色對照的小圖例（`.stu-slido-legend`）：拿掉連接線之後，單靠卡片顏色不容易記住
     「這個顏色是哪一隊」，補一排「顏色圓點 ＋ 隊名」在搶答區卡片下方，只列出目前實際出現在
     搶答區裡的隊伍（不是固定寫死四隊）。

**為什麼：**
使用者指出「把心智圖改掉」這句話的原意被誤解了：要拿掉的是「連接線」，不是要把原本心智圖裡
那種卡片大小不一、位置分散的有機排列方式也一起換成現在這種對得很整齊的表格排版。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場 → 透過候選清單自己打字加入幾筆不同長度的想法並送出，觀察公開搶答區的卡片排列。
- 已用 Playwright 驗證：
  - 送出 5 筆長度不一的候選內容後，公開搶答區正確顯示 6 張卡片（含 demo 預先放的 1 筆），
    卡片寬度隨文字長短不同（不是固定等寬），且畫面上每張卡片都帶有一點點旋轉角度。
  - 「6 個答案」數量徽章正確顯示在「公開搶答區」標題右側。
  - 圖例正確列出目前出現在搶答區裡的隊伍（「你」與 demo 資料裡的「B 隊」），顏色跟卡片本身
    的底色一致。
  - 重新跑過前兩輪已經測過的所有賽場互動（三欄比例、候選清單彙整／手動加入／送出、暫停鎖定、
    階段與題目動態鎖定、基本答案與狀態列小圓點數量依題目動態）確認都還正常，全程 console
    無錯誤。
  - 跑過一輪更大範圍回歸檢查（dojo → 課程 → 重新進賽場 → 結束競賽看結果頁），沒有牽連壞掉
    其他畫面。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 沒有。純粹是公開搶答區卡片排版的視覺調整，沒有動到任何資料邏輯或計分規則。

### 2026-11-03 · 芊穎（學生端）＋ Claude Code（修正同一輪 PR #84：三欄比例改照畫面稿量，修掉中欄被擠出框外的 bug）

**做了什麼：**
使用者看過上一版後指出：三欄比例要直接照畫面稿的樣子改，不要去遷就我自己原本抓的比例。這是
同一輪 PR（#84）的追加修正：

1. **三欄比例改成直接量畫面稿算出來的比例**：原本給的是 `.85fr 1fr 1fr`（知識地圖欄最窄），
   但重新比對畫面稿量出來的實際比例是知識地圖欄最寬、候選清單欄最窄、AI 對話框居中，比例大約
   `2.6 : 1 : 1.55`，改成 `.stu-arena-layout-v2 { grid-template-columns: 2.6fr 1fr 1.55fr; }`。
2. **修正比例沒套用的 bug**：改完比例後量測發現實際渲染出來的寬度比例是 `1.49 : 1 : 1.11`，
   跟設定的 `2.6:1:1.55` 對不起來——根因是 CSS Grid 的格子預設不會縮到比裡面內容的
   min-content 還窄（`min-width: auto`），候選清單／對話框裡的按鈕、輸入框這些「正常情況下
   不會再縮」的內容把自己的格子撐寬，吃掉了知識地圖欄該有的比例。幫三個欄位都加上
   `min-width: 0`，比例才真的照 fr 設定渲染出來。
3. **連帶修掉一個因此才冒出來的真正版面 bug**：知識地圖欄變寬、候選清單欄變窄（＋上面
   `min-width:0` 讓格子真的會縮）之後，候選清單欄裡「自己打字提出想法…」輸入框＋「加入清單」
   按鈕那一排（`.stu-candidate-manual-row`）因為 `<input>` 的 flex 預設最小寬度（約 170px
   上下）比這欄現在的寬度還寬，整排被擠出候選清單欄的框框，跑到右邊 AI 對話框的範圍裡，連
   點擊都會被對話框的內容擋住點不到。修法：`input` 加 `min-width: 0` 讓它可以真的縮到比
   170px 窄，同時 `.stu-candidate-manual-row` 加 `flex-wrap: wrap`，欄位真的太窄時改成輸入
   框和按鈕各佔一行，不會硬擠出框外。
4. **公開搶答區的 Slido 色塊卡片寬度改成彈性排版**：原本寫死 `width: calc(50% - 4px)`（固定
   兩欄），改成 `flex: 1 1 170px; max-width: calc(33.33% - 6px);`，知識地圖欄變寬之後可以
   自然排成三欄，不會因為欄位變寬而顯得留白過多。

**為什麼：**
上一版雖然有縮窄知識地圖欄、把其他兩欄往左移留出賽場出口按鈕的空間，但比例抓錯了方向——畫面
稿裡知識地圖本來就是三欄中最寬的，不是最窄的；重新量過畫面稿後照實際比例改。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 已用 Playwright 驗證：
  - `getComputedStyle` 量測 `.stu-arena-layout-v2` 的 `grid-template-columns`，確認三欄實際
    渲染寬度比例正確是 `2.6 : 1 : 1.55`（`500.91px : 192.663px : 298.628px`，相除後完全吻合
    設定值），不是加 `min-width:0` 之前那組跟設定值對不起來的比例。
  - 候選清單欄的「自己打字提出想法…」輸入框＋「加入清單」按鈕，量測結果都完全落在候選清單
    這一欄自己的邊界內（不再超出到右邊對話框的範圍），且仍然可以正常打字、加入候選清單、
    勾選、送出，整個候選清單流程（AI 列點彙整、手動加入、送出變灰但不消失）重新跑過一次
    確認沒有因為這次版面調整而壞掉。
  - 重新跑過前兩輪已經測過的所有賽場互動（暫停鎖定、非當前階段唯讀、題目與階段動態鎖定、
    基本答案與狀態列小圓點數量依題目動態）確認都還正常。
  - 跑過一輪更大範圍回歸檢查（dojo → 課程 → 重新進賽場 → 結束競賽看結果頁），沒有牽連壞掉
    其他畫面，全程 console 無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 沒有。純粹是版面比例與對應的 CSS flex/grid 最小寬度調整，沒有動到任何資料邏輯。

### 2026-11-03 · 芊穎（學生端）＋ Claude Code（賽場畫面大改版：仿組員畫面稿，狀態列＋三欄版面）

**做了什麼：**
組員提供一張畫面稿（狀態列 + 集體知識地圖/候選清單/AI對話框三欄），照稿大改賽場畫面，取代前
幾輪「側邊欄 + 題目說明框 + 階段分頁 + 對話框內建勾選」的版面：

1. **拿掉左側題目列表／教師提示區側欄，也拿掉頂部題目說明框與階段分頁**：改成左欄裡可以切換
   的三種檢視，取代原本分散在側欄跟頂部的這幾塊內容（這個決定是跟使用者確認過的：階段切換併入
   「題目敘述＆題目列表」檢視，不再保留獨立的分頁按鈕列）。
2. **「集體知識地圖」改名「參賽者已送出的答案」，新增三種切換檢視**（`leftView` 狀態）：
   - 「全班的答案」（預設）：上半「基本答案板」（`.stu-basic-board`，虛線框住一排小格子）—
     還沒命中是問號，命中後顯示答案前 4 字＋刪節號，滑鼠移上去框框下方跳出完整答案，**只有
     自己隊看得到自己隊的進度**；下半「公開搶答區」改成 Slido 式色塊卡片（`.stu-slido-card`，
     用既有的 `avatarColorFor` 依隊伍決定顏色），不是之前的清單列或心智圖。
   - 「題目敘述＆題目列表」：案例簡介文字＋這一題的階段清單＋題目（案例）清單，階段／題目的
     鎖定／半透明／可回看邏輯沿用之前就做好的規則，只是從獨立的分頁按鈕列、側邊欄，改成這個
     檢視裡的列表項目（重用 `.stu-case-item` 系列樣式）。
   - 「教師提示」：原本側欄的教師提示區內容搬過來。
   - 切換按鈕是一排 `.stu-lpanel-toggle-btn`，檢視名稱（`eyebrow`）會跟著切換的檢視改變
     （`LEFT_VIEWS` 對照表）。
3. **狀態列重做**：`.stu-arena-status-row` 顯示隊名 + 一排小圓點（`.stu-status-circle`，數量
   等於這個階段的基本答案格數，答對一格亮一顆，數量依題目而定不是寫死）+ 總分，跟計時器左右
   排開，不疊在一起。
4. **送出答案的流程改成「候選清單」制**：AI 回覆不再是每則訊息自帶勾選框，改成中間欄一個統一
   的候選清單（新增 `data.js` 的 `stage.submittedTexts`／`stage.manualCandidates` 與
   `addManualCandidate`／`submitArenaAnswers` 的對應調整）——
   - 這個階段所有 AI 回覆的列點，自動彙整進候選清單（去重複，同一句文字只留一筆）。
   - 使用者也可以自己打字（「自己打字提出想法…」輸入框 ＋「加入清單」按鈕）把想法加進候選
     清單，不是只能選 AI 給的。
   - 候選清單每一項前面有勾選框，勾選後按清單底部「送出答案」才會一次送出；已經送出過的項目
     留在清單裡、變灰色、不能再勾（標「地圖上已存在」），不會整筆消失。
   - 右欄的 AI 對話框因此變回純聊天（AI 列點只唯讀顯示，不再內建勾選框），勾選動作統一在中欄
     進行。
5. **版面比例調整**：左欄（知識地圖）比中右兩欄窄（`.85fr 1fr 1fr`），整個三欄區域右邊留
   `calc(100% - 90px)` 的空間，確保跟 `.stu-mascot-wrap`（固定在右下角的賽場出口按鈕）不會
   疊在一起。
6. **整頁不用捲動的高度算法沿用前一輪手法**：`.stu-arena-layout-v2` 一樣用 `calc()` 給自己
   一個固定高度（這次常數改成 `100vh / var(--ui-zoom, 1) - 220px`，因為拿掉了題目說明框跟
   階段分頁，上面佔用的高度變少了），三欄用 `align-items:stretch` 撐滿同一個高度，各自內部再
   用 `.stu-lpanel-scroll` 分開捲動。

**為什麼：**
組員提供手繪／設計畫面稿，希望賽場畫面照稿大改：集體知識地圖改成 Slido 式色塊、基本答案用虛線
框住的小格子呈現、新增三種切換檢視取代原本分散的側欄與題目說明框、頂部狀態列加上基本答案小圓點
與總分、送出答案改成候選清單勾選制（含自己打字加入）、版面比例調整讓賽場出口按鈕有獨立空間。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 已用 Playwright 驗證：
  - 狀態列正確顯示隊名、6 顆小圓點（對應階段一的 6 格基本答案）、總分 0 分，計時器在右邊。
  - 左欄預設是「全班的答案」檢視，`eyebrow` 正確顯示「參賽者已送出的答案」；切換到「題目敘述
    ＆題目列表」`eyebrow` 正確變成「題目敘述與題目列表」，內容正確顯示案例簡介＋3 個階段項目
    （階段一可點、階段二／三鎖住）＋2 個題目項目（供應鏈勞動爭議可點、題目 2 鎖住）；切換到
    「教師提示」`eyebrow` 正確變成「教師提示」，正確顯示 1 筆 demo 提示。
  - 基本答案板正確顯示 6 個問號格子，沒有被包在卡片框裡。
  - 送出訊息給 AI 後：聊天泡泡裡的列點正確沒有勾選框（0 個）；中欄候選清單正確出現 3 筆
    （對應 AI 回覆的 3 個列點）；自己打字加入一筆後正確變成 4 筆；勾選 2 筆（1 筆 AI 列點 +
    1 筆自己打的）按「送出答案」後 toast 正確顯示彙總結果，這 2 筆正確變成灰色、停用勾選框、
    標「地圖上已存在」，但沒有從清單消失。
  - 暫停競賽後：對話框消失換成鎖頭提示、候選清單的「送出答案」按鈕正確停用；恢復後正確還原。
  - 切到階段二後：基本答案格數與狀態列小圓點數量都正確變成 4 格（階段二的格數跟階段一的 6
    格不一樣，確認真的是動態算的）。
  - 量測 `.stu-root` 高度（901.4px，1440×900 視窗下）幾乎完全貼齊視窗；三欄區域右邊界
    （x=1210）跟賽場出口按鈕左邊界（x=1327）之間有 117px 的清楚間距，不會疊在一起。
  - 重新驗證 `Dojo.jsx` 練習題聊天室的 `.stu-chat-conv` 高度公式完全沒被動到（453.913px，
    跟改動前一樣），確認這次改動有確實限定在賽場畫面、沒有波及共用樣式。
  - 跑過一輪更大範圍回歸檢查（dojo → 課程 → 重新進賽場 → 結束競賽看結果頁），沒有牽連壞掉
    其他畫面，全程 console 無錯誤。
  - `grep` 確認被取代的舊 class（`.stu-arena-shell`／`.stu-arena-side-left`／`.stu-subq-tab`
    系列／`.stu-accordion-*`／`.stu-answers-panel`／`.stu-buzz-item` 系列等）在 JSX 跟 CSS
    都沒有殘留引用。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。
- 同步更新 `docs/system-flow.md`「競賽正式開始」「競賽中」兩節的流程說明，補齊之前幾輪賽場
  調整（題目鎖定機制、基本答案動態格數等）一直沒有回頭更新進文件的部分，一併寫進這次的說明裡。

**還沒做完 / 下一步：**
- 跟前幾輪一樣：案例／階段／基本答案／教師提示都還是寫死在 `data.js` 的 demo 資料，AI 回覆的
  列點內容也是固定示範文字，文字相似度比對只是粗略估計，正式版都要換成由 AI／題庫資料決定。
- `docs/system-flow.md`「一回合結束」「競賽結束」兩節提到的舊版「最終回答」互評規則，跟現在
  這套計分方式還沒有對應上，上一輪留的待確認備註這次沒有再處理，還需要團隊一起討論。

### 2026-10-28 · 芊穎（學生端）＋ Claude Code（修正同一輪 PR #83：答案區固定高度不受內容影響、對話框過短的 bug、左欄分隔線加長）

**做了什麼：**
這是同一輪 PR（#83，賽場版面調整）的追加修正，使用者看過上一版後指出四點問題，直接改在同一個
分支、同一個 PR 裡：

1. **AI 對話框／答案區改成固定高度，不受內容多少影響，且彼此不互相決定高度**：上一版用
   `.stu-arena-layout { align-items: stretch }` 讓左右兩欄互相撐高，等於「誰內容比較高，另一
   邊就跟著變那麼高」——因為那時候刻意把賽場對話框的高度公式調小（`26vh/260px`，為了讓整頁
   塞進一個螢幕），答案區也跟著被拉低，變成使用者看到的「對話框過短」的 bug（原因正是我自己
   分析的：對話框內容公式太小，答案區又跟著對話框矮，形成「配合最矮的那邊」而不是「配合可以
   用的最大高度」）。這次改成：`.stu-arena-layout` 本身直接給一個用 `calc()` 算出來的固定
   高度（`calc(100vh / var(--ui-zoom, 1) - 356px)`，這個常數是在案例說明收合的情況下，於
   1440×900 視窗反覆量測調出來的），兩欄各自的 `.stu-chat-conv`／`.stu-answers-panel` 都是
   `flex:1` 撐滿這個固定高度，不是互相參照。這樣兩邊永遠一樣高，而且是「在不造成頁面捲動的
   前提下可以用的最大高度」，不會因為搶答紀錄筆數、基本答案命中數變動而忽大忽小——超出的內容
   在 `.stu-basic-section`／`.stu-buzz-list` 各自的範圍內捲動（這部分上一版就已經做好，這次
   沒有改）。
2. **對話框高度的 bug 根源已經在第 1 點修掉**：原本賽場對話框另外套用的
   `.stu-arena-chat-panel .stu-chat-conv { height: min(calc(26vh / var(--ui-zoom, 1)), 260px) }`
   固定 vh 公式整個拿掉，改成 `flex: 1; min-height: 0;`，讓它跟著 `.stu-chat-panel` 被 grid
   撐出來的高度走（而不是自己算一個可能比答案區矮的高度）。
3. **左側題目列表／教師提示區的分隔線加長**：`.stu-arena-shell` 的 `align-items` 從 `start`
   改成 `stretch`，左欄（含那條鉛垂的分隔線）現在會跟右邊整欄（頭部＋案例說明＋對話框／答案
   區＋demo 按鈕列）撐成同一個高度，不會只到題目列表＋教師提示區自己內容的高度就停住。
4. **展開案例說明不應該影響對話框／答案區高度，可以讓畫面捲動**：因為第 1 點改成
   `.stu-arena-layout` 有自己的固定 `calc()` 高度（不是用 `flex:1` 跟其他區塊分配剩下空間），
   展開案例說明時，`.stu-accordion-body-open` 只會讓案例說明本身變高，不會讓
   `.stu-arena-layout` 跟著縮小──整個 `.stu-arena-main` 欄位自然變長，超出視窗的部分讓整個
   頁面捲動，對話框／答案區的高度完全不受影響。

**為什麼：**
使用者看過前一版本（PR #83 原本的版本）後，指出答案區應該固定在「不造成頁面捲動的前提下最大
的高度」，不該被對話框的高度反過來拖矮；對話框本身過短是個 bug，要修掉；左側分隔線應該跟著
右邊整欄一樣長；案例說明展開造成的頁面捲動可以接受，不需要為了避免捲動而犧牲對話框／答案區
的高度。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 已用 Playwright 驗證：
  - 對話框跟答案區高度量測結果完全一致（490.59375px vs 490.59375px），比修正前（307.59px）
    明顯變高，不再是被答案區拖矮的短版本。
  - 左欄（含分隔線）高度量測結果跟右欄（`.stu-arena-main`）完全一致（829.484375px vs
    829.484375px），確認分隔線確實拉長跟右邊一樣高。
  - `.stu-root` 本身的高度量測結果剛好等於視窗高度（900px，1440×900 視窗下），確認在案例
    說明收合的情況下，賽場畫面本身不會造成額外捲動（頁面上殘留的極小捲動量，跟前一輪已經
    確認過的原因一樣，來自畫面最上方「學生端demo／教師端demo」開發階段專用切換列，不屬於
    賽場畫面本身，正式版用路由取代後不會有）。
  - 展開「完整案例說明」後：對話框／答案區高度量測結果完全沒變（還是 490.59375px），但
    `.stu-root` 的高度正確變高（900px → 1090.1875px），確認「展開說明造成頁面捲動，但不會
    犧牲其他區塊高度」這個行為符合預期；收合回去後恢復原狀。
  - 重新驗證前幾輪已經測過的賽場互動（暫停鎖定對話、非當前階段唯讀、題目鎖定、自動 focus
    代碼輸入框等）在這次版面調整後仍然正常運作。
  - 另外確認 `Dojo.jsx` 練習題聊天室的 `.stu-chat-conv` 高度公式完全沒被動到（量測結果跟
    改動前一樣是 `min(58vh/1.15, 560px)` 算出來的 453.913px），確認這次改動有確實限定在賽場
    畫面（`.stu-arena-chat-panel` 這個 class），沒有波及共用的聊天室樣式。
  - 跑過一輪更大範圍回歸檢查（dojo → 課程 → 重新進賽場 → 結束競賽看結果頁），沒有牽連壞掉
    其他畫面，全程 console 無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- `.stu-arena-layout` 的固定高度 `calc()` 裡那個 `356px` 常數，是針對「案例說明收合、
  1440px 寬視窗、階段分頁跟 demo 按鈕列都還沒換行」這個常見情境調出來的；如果之後某個案例
  的階段數特別多（分頁換行）、或某個狀態下 demo 按鈕特別多（按鈕列換行兩行以上），這個常數
  可能就不夠精準，會多出一點點捲動，需要再微調。這是用 calc() 固定高度（換取「不跟著內容
  忽大忽小」）必然要付出的代價，之後如果團隊想要更穩固的做法，可以考慮把賽場頭部／demo
  按鈕列也改成固定高度（犧牲一點彈性，換取 calc() 公式更精準）。

### 2026-10-28 · 芊穎（學生端）＋ Claude Code（賽場版面調整：隊名總分移到計時器旁、基本答案併入搶答區、整頁不用捲動）

**做了什麼：**
延續前幾輪賽場畫面調整，再處理三點版面問題：

1. **「第幾隊」「目前總分」移到計時器右邊**：原本是垂直疊在計時器上面（隊名／總分／計時器／
   倒數文字由上到下排成一欄），現在改成計時器一欄＋隊名與總分另外一欄並排（新增
   `.stu-arena-head-right` 包住兩欄、`.stu-arena-head-stats` 讓隊名跟總分垂直靠右對齊），
   計時器不再被疊在下面。
2. **基本答案併入公開搶答區同一個框框**：拿掉原本基本答案自己獨立的區塊，改成跟公開搶答區
   共用同一個 `panel`（新增 `.stu-answers-panel`，取代原本的 `.stu-buzz-panel`），基本答案
   在上面、公開搶答區在下面，中間用一條底線隔開（`.stu-basic-section` 的
   `border-bottom`）。兩塊各自有自己的 `overflow-y: auto`，可以分開捲動，不會互相影響——
   基本答案固定 `max-height: 190px`，公開搶答區則用 `flex: 1` 撐滿剩下的高度。
3. **整個賽場頁面不用捲動**：
   - `.stu-arena-layout` 的 `align-items` 從 `start` 改成 `stretch`：左邊 AI 對話框跟右邊
     「基本答案＋公開搶答區」的 panel 現在會自動撐成同一個高度，不用再手動算 px 去兜（上一輪
     是靠公開搶答區自己套用跟對話框一樣的高度公式，這次改成兩欄互相撐高，哪邊內容天生比較
     高、另一邊就跟著一樣高）。
   - AI 對話框的高度調小：新增 `.stu-arena-chat-panel` 這個額外的 class（只加在賽場的對話框
     上，`Dojo.jsx` 練習題的對話框沒有這個 class，兩邊共用的 `.stu-chat-conv` 樣式不會互相
     影響），把賽場專用的對話框高度從原本 `練習題也在用的 58vh` 降到 `26vh`，讓整個賽場版面
     矮一點，比較容易塞進一個螢幕高度。
   - **順便修了一個既有的 bug**：`.stu-root`（整個學生端的外層容器）原本的 `min-height: 100vh`
     沒有除掉 `--ui-zoom`，套用「畫面大小」放大（預設「標準」就是 1.15 倍）時，`100vh` 本身
     也會被放大、變得比實際視窗還高，底下會多出一段空白——這個問題在其他畫面因為內容本來就
     比一個視窗還高、本來就要捲動，所以不容易發現；這次把賽場畫面刻意做成「整頁不用捲動」
     的固定版面之後，這段多餘的空白就會露出來、變得很明顯。做法比照 `.stu-sidebar` 既有的
     算式，改成 `min-height: calc(100vh / var(--ui-zoom, 1))`，讓所有畫面放大後都能剛好貼齊
     視窗，不只是賽場畫面受益。

**為什麼：**
使用者指出「第幾隊」「目前總分」疊在計時器上面看起來很擠；希望基本答案跟公開搶答區合併成同一
個框框、但保留各自獨立捲動；並且希望整個賽場頁面在正常瀏覽時不需要捲動頁面，AI 對話框跟答案
區的大小可以視需要調整，但兩邊高度要一致。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 已用 Playwright 驗證：
  - 隊名／總分兩個標籤正確出現在計時器右邊（量測 x 座標確認在計時器右側，不再是疊在計時器
    正上方）。
  - 基本答案（`.stu-basic-section`）跟公開搶答區（`.stu-buzz-section`）確認是同一個
    `.stu-answers-panel` 底下的兩個子區塊，`overflow-y` 都正確是 `auto`，各自獨立捲動。
  - AI 對話框（`.stu-chat-panel`）跟答案區（`.stu-answers-panel`）量測高度完全一致
    （307.59375px vs 307.59375px）。
  - 追查「為什麼整頁還是要捲動」這個問題，確認根因是 `.stu-root` 的 `min-height:100vh` 沒
    除掉縮放倍率（修前在 1440×900 視窗下整頁高度 1091px，比視窗多 191px；單獨修正這一行後
    降到 956px，`.stu-root` 本身的高度量測結果剛好就是 900px，跟視窗完全一致）；剩下約
    56px 的差距來自畫面最上方「學生端demo／教師端demo」那條開發階段專用的切換列（量測確認
    切換列本身高度約 55.875px，不屬於賽場畫面或 `.stu-root` 的一部分，正式版用路由取代這條
    切換列之後就不會有這段）。
  - 切到首頁（內容本來就比一個視窗高的畫面）確認 `.stu-root` 高度正常跟著內容變高（量測
    1392px），不是被錯誤地限制在一個視窗高度——`min-height` 只是下限，不會壓縮本來就比較
    長的頁面。
  - 回頭重新驗證前幾輪已經測過的賽場互動（暫停鎖定對話、非當前階段唯讀、題目鎖定等）在這次
    版面調整後仍然正常運作。
  - `grep` 確認被取代的舊 class（`.stu-arena-main-col`／`.stu-buzz-panel`／
    `.stu-buzz-list-tall`／`.stu-basic-compact`）在 JSX 跟 CSS 都沒有殘留引用。
  - 跑過一輪更大範圍回歸檢查（dojo → 課程 → 設定頁 → 重新進賽場 → 結束競賽看結果頁），沒有
    牽連壞掉其他畫面，全程 console 無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 賽場頁面目前在 1440×900 這個常見視窗大小下已經不用捲動；視窗再更矮一點（例如筆電瀏覽器
  可視範圍壓得很小）仍然可能需要捲動，這是 viewport 高度本身的物理限制，沒有再進一步處理。
- `.stu-root` 的 `min-height` 修正是全站性的（不只賽場受益），但這次只驗證了賽場畫面跟首頁；
  其他畫面理論上同樣受益（原本放大後底部會多一段空白捲動，現在修掉了），沒有逐一畫面重新
  截圖驗證，之後如果有人發現其他畫面的捲動行為看起來怪怪的，可以先想到這個改動。

### 2026-10-28 · 芊穎（學生端）＋ Claude Code（賽場畫面再微調：題目鎖定、暫停/非當前階段禁止互動、總分顯示、答案格樣式、側欄樣式）

**做了什麼：**
延續上一輪賽場畫面微調，再處理八點細節：

1. **競賽暫停時不能跟 AI 對話**：新增 `interactive` 判斷（`Arena.jsx`）——`state.isArenaPaused`
   為 `true` 時一律不能互動；暫停時原本的對話框／勾選送出列整個換成一條鎖頭提示
   （`.stu-chat-readonly-note`，補回這個 class，上一輪重新設計時誤刪掉了），恢復後自動還原。
2. **進入下一階段後，之前的階段只能檢視**：`interactive` 同時檢查 `subqId === caseState.
   unlockedSubQ`——不是目前最新開放的那個階段，一樣只顯示鎖頭提示、沒有對話框跟勾選送出列，
   AI 回覆的列點也從有勾選框的 `<label>` 換成純文字的唯讀列點（`.stu-point-row-readonly`），
   但訊息紀錄跟已經命中的基本答案格還是看得到。
3. **題目列表也要有一樣的鎖定機制**：新增 `unlockedCaseIndex`（`data.js`，demo 初始值 0，只
   開放第一題）與 `unlockNextCase`（教師開放下一題，對應新的 Demo 按鈕「（Demo）教師開放下
   一題」）。還沒開放的題目完全不顯示題目標題，只顯示「題目 N 🔒」（`.stu-case-item-locked`），
   不能點；已經開放過、現在不是最新那一題的題目可以點回去看（答過的內容都還在），但套用跟
   階段分頁同一套「半透明遮罩」樣式（`.stu-case-item-dim`）。`interactive` 再加一個條件：
   `caseIndex === state.unlockedCaseIndex`——不是目前最新那一題，也只能檢視、不能對話。
4. **題目列表／教師提示區／公開搶答區各自固定高度、內部捲動**：`.stu-case-list` 固定
   `max-height: 180px`、`.stu-hint-list` 固定 `max-height: 240px`，都加 `overflow-y: auto`；
   公開搶答區（`.stu-buzz-list-tall`）上一輪就已經是固定高度，這次沒有再調整。這三個區域是
   目前畫面上唯一可能因為內容變多而一直增高的地方，固定住之後整個賽場頁面本身就不會因為
   題目／提示／搶答紀錄變多而越拉越長。
5. **新增「目前總分」顯示**：賽場頭部右上角、隊名跟計時器中間新增 `.stu-score-pill`，顯示
   `目前總分：{state.myScore} 分`（`myScore` 欄位上一輪就已經存在，只是之前沒有顯示出來）。
6. **基本答案格樣式調整**：
   - 拿掉外層的 `panel` 卡片（圓角長方形框框），`基本答案` 這個標題跟格子直接鋪在對話框
     上面，不用卡片包起來。
   - 每一格命中後顯示「答案前 4 個字＋刪節號」（`answer.slice(0,4)+'…'`），不再只是打勾；
     格子加寬（`min-width:52px`）容納文字。滑鼠移到命中的格子上，框框下方會跳出一張小卡片
     顯示完整答案內容（`.stu-basic-chip-tip`，用 CSS `:hover` + 絕對定位做出來的提示框，不是
     只靠瀏覽器原生的 `title`），滑開就消失。
7. **左側題目列表／教師提示區改用分隔線，不用卡片框**：`.stu-arena-side-left` 拿掉兩個
   `panel`，整個左欄改成跟右邊內容之間用一條比平常 `--line` 深一點的直線分隔
   （`border-right: 1.5px solid #CBC8BA`），「題目列表」跟「教師提示區」兩節之間則用一條
   較淺的水平線分隔（`.stu-side-section:not(:first-child) { border-top: 1px solid var(--line); }`）。
8. **賽場代碼輸入框自動 focus**：`StudentApp.jsx` 的 `.stu-code-input` 加上 `autoFocus`——
   因為這個 `<input>` 本來就是條件渲染（`{codeModalOpen && (...)}`），彈窗打開時這個元素是
   全新掛載，`autoFocus` 會正確生效，使用者不用再自己點一下輸入框才能打字。

**為什麼：**
使用者看過前兩輪賽場重新設計後，指出競賽暫停／已經做完的階段或題目竟然還能繼續對話送出答案
是個漏洞；題目列表的鎖定邏輯忘了跟階段分頁做成一樣的規則；題目／提示／搶答區內容一多會把整
個頁面拉得很長；缺少總分顯示讓人看不到目前進度；基本答案格子跟左側側欄的視覺風格要再簡化。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場（確認彈窗打開時游標已經在輸入框裡，不用先點一下）。
- 已用 Playwright 驗證：
  - 點「（Demo）教師暫停競賽」：對話框與勾選送出列消失，換成鎖頭提示「競賽已暫停…」；點
    「（Demo）教師恢復競賽」後對話框正確恢復。
  - 點「（Demo）教師開放下一階段」後點回階段一：對話框消失、換成「這個階段已經不是目前最
    新開放的階段…」提示；點回階段二（目前最新）對話框正確恢復。
  - 一開始題目列表只有「供應鏈勞動爭議」可點，「外送勞權兩難」正確顯示「題目 2 🔒」且不可
    點；點「（Demo）教師開放下一題」後，原本的題目變成半透明但可以點回去看，點回去後正確
    顯示「這一題不是目前進行中的題目…」提示、沒有對話框。
  - `.stu-case-list`／`.stu-hint-list` 的 `overflow-y` 正確是 `auto`。
  - 頭部正確顯示「目前總分：0 分」。
  - 基本答案區塊的外層 class 正確不含 `panel`。
  - 跑過一輪更大範圍回歸檢查（dojo → 課程 → 重新進賽場 → 結束競賽看結果頁），沒有牽連壞掉
    其他畫面，全程 console 無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 跟前兩輪一樣：案例／階段／基本答案／教師提示都還是寫死在 `data.js` 的 demo 資料，之後要
  跟著題庫讓老師設定，教師端監控台也還沒有實際接上這些鎖定開關（目前都是前端 Demo 按鈕）。

### 2026-10-28 · 芊穎（學生端）＋ Claude Code（賽場畫面微調：階段遮罩、動態階段／答案數、勾選送出、題目列表與教師提示區、版面調整）

**做了什麼：**
上一輪賽場重新設計之後的六點小細節修正：

1. **初始只開放階段一**：`freshArenaState()` 每個案例的 `unlockedSubQ` 初始值從 2 改成 1；
   階段分頁的樣式也拆成兩種：`stu-subq-tab-dim`（半透明遮罩，套用在所有「不是目前最新開放
   階段」的分頁，不管是還沒開放的未來階段還是已經做過的過去階段）＋`stu-subq-tab-locked`
   （只有還沒開放的未來階段才加，額外擋掉點擊、顯示🔒）。已經開放過的階段只有遮罩、沒有鎖
   （`gotoStage` 判斷式只擋 `n > unlockedSubQ`，不擋 `n < unlockedSubQ`），可以點回去看。
2. **階段數量不寫死**：拿掉原本 `SUBQ_IDS = [1,2,3]` 固定陣列，改成 `ARENA_CASES` 每個案例
   自己的 `stages` 陣列，階段分頁／階段標題都用 `caseDef.stages.length`／`caseDef.stages.map`
   動態算，demo 故意讓兩個案例的階段數不一樣（供應鏈勞動爭議 3 階段、外送勞權兩難 2 階段）
   來驗證真的不是寫死。
3. **基本答案格數不寫死**：拿掉原本固定 6 筆的 `BASIC_ANSWERS` 物件，改成每個階段自己的
   `basicAnswers` 陣列（定義在 `ARENA_CASES` 底下，跟著案例走），畫面照陣列長度動態畫幾個
   格子，demo 故意讓不同階段的格數不一樣（6／4／5 格）來驗證真的不是寫死。
4. **列點各自勾選送出**：AI 回覆不再是一整塊文字，改成 `points` 陣列（示範固定的幾個列點），
   `Arena.jsx` 每個列點前面都有勾選框（`.stu-point-row`），可以只挑幾點勾起來；對話框下方
   新增一條「已勾選 N 項／送出勾選的答案」的列（`.stu-checked-submit-bar`），按下去才會把
   勾選的列點一次送出（新增 `submitArenaAnswers`，一次套用好幾筆、彙總命中基本答案／搶答
   成功／重複不計分的筆數與分數，組成一則 toast 顯示），不是整份答案一起送出；送出後自動
   清空這個階段已經勾選的狀態。
5. **補回「題目列表」「教師提示區」側欄**：畫面稿左邊一直都有畫這兩塊，但上一輪漏掉沒做。
   - 題目列表：教師一次發起競賽可能指派不只一個案例，所以 `ARENA_CASES` 現在是兩筆案例的
     陣列（之前是單一案例），新增 `currentCaseId`／`setCurrentCase`，左側列出所有案例標題，
     點了可以切換正在處理哪個案例（各自的階段進度、基本答案、公開搶答區都是獨立的）。
   - 教師提示區：原本只有「按鈕重播」才看得到的 toast，現在额外存進 `state.hints` 陣列
     （新增 `pushHint`），左側常駐列出所有收到過的提示，不用再點「重播提示」才看得到；
     推播當下畫面右下角還是會跳一次原本那個「來自教師」樣式的提示條（`onReplayHint`，沿用
     StudentApp.jsx 既有的那個比較好看的樣式，沒有改用普通 toast），只是看過之後提示仍然
     留在左側清單裡。把 `StudentApp.jsx` 裡原本寫死的 `TEACHER_HINT_TEXT` 改成從
     `data.js` 匯入 `DEMO_HINT_TEXT`，避免同一句示範文字在兩個檔案各自寫一份。
6. **版面調整**：基本答案區塊從右側移到 AI 對話框「上面」（同一欄，從上到下排），而且縮小
   版面——從原本一格一格的大方塊改成一排小圓角方塊（`.stu-basic-chip-row`），沒命中是灰底
   問號，命中後變色打勾，答案文字收進 `title`（滑鼠移上去才看得到），不像之前整塊鋪開佔
   很大版面。公開搶答區留在右側，高度改成跟左邊 AI 對話框一樣高（`.stu-buzz-list-tall`
   直接套用跟 `.stu-chat-conv` 一樣的 `height: min(calc(58vh / var(--ui-zoom, 1)), 560px)`
   算式，確保兩邊視覺對齊、畫面放大時也不會跑掉）。

**為什麼：**
使用者看過上一輪的重新設計後，指出六點要再調整的細節：初始只該開放第一階段、已經做過的階段
要有別於鎖住的未來階段（半透明但可回看）、階段與基本答案的數量都該依題目彈性決定而不是寫死、
送出答案應該是逐列點勾選而不是整份送出、畫面稿左側的題目列表與教師提示區忘了做、基本答案跟
搶答區的版面比例要再調整。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 已用 Playwright 驗證：
  - 一進賽場只有階段一是亮的、可點；階段二／三正確顯示半透明遮罩＋🔒＋`disabled`。
  - 點「（Demo）教師開放下一階段」後，階段一變成「半透明但可以點」（不是 `disabled`），
    階段二變成目前最新開放（不透明、active），階段三仍然遮罩＋鎖住；點回階段一正確能看到
    內容（確認「已做過的階段可以回去看」）。
  - 切換到「外送勞權兩難」案例，階段分頁數量正確是 2（供應鏈勞動爭議是 3），基本答案格數
    在不同階段正確顯示不同數量（6 格 vs 4 格），確認階段數與答案格數都不是寫死。
  - AI 回覆正確拆成好幾個列點、各自有勾選框；勾兩點後下方正確顯示「已勾選 2 項」；按「送出
    勾選的答案」後正確送出、toast 正確彙總顯示（例如「送出 2 項：搶答成功 2 項（+2 分）」），
    公開搶答區正確新增紀錄，送出後勾選框自動清空。
  - 「題目列表」「教師提示區」兩個面板都正確顯示；按「（Demo）教師推播提示」後教師提示區
    清單正確多一筆，畫面右下角也正確跳出原本「來自教師」樣式的提示條。
  - 基本答案面板正確出現在 AI 對話框「上面」（量到的 y 座標比對話框小）；公開搶答區的高度
    量測結果跟 AI 對話框的 `.stu-chat-conv` 高度一致（609px vs 609px）。
  - 跑過一輪更大範圍的回歸檢查（dojo → 課程 → 重新進賽場 → 結束競賽看結果頁），確認沒有
    牽連壞掉其他畫面，全程 console 無錯誤。
  - `grep` 確認舊版 `SUBQ_TITLES`／`BASIC_ANSWERS`／`.stu-basic-grid`／`.stu-basic-box` 這些
    已經被取代的名稱在其他地方都沒有殘留引用。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 跟上一輪一樣：案例／階段／基本答案都還是寫死在 `data.js` 的 demo 資料，之後要跟著題庫讓
  老師設定；AI 回覆的列點內容也是固定示範文字，文字相似度比對也只是粗略估計，正式版都要換
  成由 AI／題庫資料決定。
- 教師提示區目前的「推播」還是前端示範按鈕（固定重複推播同一句提示文字），正式版應該要接
  教師端監控台實際送出的提示內容與時間。

### 2026-10-28 · 芊穎（學生端）＋ Claude Code（賽場畫面重新設計：階段鎖定、基本答案板、公開搶答區）

**做了什麼：**
照組員提供的手繪畫面稿（題號題目框＋階段分頁＋AI對話框＋基本答案板＋公開搶答區＋右下賽場出口）
整個重做賽場畫面，取代原本「個人草稿→AI整合差異卡→代表對話→提交」的四步驟流程：

- `frontend/src/pages/student/data.js`：
  - `freshArenaState()` 整個重寫：拿掉 `isRep`／`draftText`／`draftSubmitted`／`sharedChat`／
    `submissions`，改成 `currentSubQ`（目前選的階段）、`unlockedSubQ`（教師目前開放到第幾階
    段，demo 先設 2，階段三鎖住）、`stages`（每個階段各自的 AI 對話紀錄與已經答出的基本答案
    格）、`publicBuzz`（每個階段各自的公開搶答紀錄，demo 先放幾筆其他隊伍的紀錄）、`myScore`
    （目前隊伍總分）。
  - 新增 `BASIC_ANSWERS`：每個階段固定 6 格的基本答案 demo 資料（之後應該要跟著題庫一起讓
    老師設定，現在先寫死）。
  - 新增文字相似度比對（`matchBasicAnswer`／`isDuplicateInPublicBuzz`／`publicBuzzScore`）：
    正規化文字後算共同字元比例的粗略估計，不是真的語意判斷（code 裡有註解寫明，正式版要換
    成由 AI 判斷）；`submitArenaAnswer` 把「送出一則內容」的完整判斷邏輯包成一個純函式——先
    比對基本答案（比對到就亮格、+2 分、算私下計分，別組看不到），比對不到才檢查公開搶答區
    有沒有人已經搶過很相似的內容（有就 0 分），都沒有才算搶答成功（+1～3 分，分數高低看跟
    基本答案組的相似度）。
  - 新增 `pushArenaUserMessage`／`resolveArenaAIReply`：每個階段自己的 AI 對話（送出訊息→
    AI 回覆），做法跟 `Dojo.jsx` 練習題聊天室一樣的 pending/resolve 模式，只是改成存在某一
    階段底下，不是整題只有一份對話。
- `frontend/src/pages/student/screens/Arena.jsx`：整個重寫版面，對照畫面稿：
  - 頂部：題號＆題目內容（案例標籤＋階段標題）＋右上角隊名／倒數計時，跟原本一樣沒有大改。
  - 階段分頁（階段一／二／三）：超過 `unlockedSubQ` 的階段用 `disabled` 按鈕＋半透明＋🔒圖
    示鎖住，點了沒反應；已經開放過的階段可以隨時點回去查看（`unlockedSubQ` 只會往上加，不
    會把前面的階段重新鎖住）。
  - 左側大面板：跟 AI 的對話框，樣式／互動（Enter 送出、Shift+Enter 換行、pending「思考
    中…」訊息）都跟練習題一樣；每則 AI 回覆下面多一顆「送出這個答案」按鈕，點了就呼叫
    `submitArenaAnswer` 判斷這則內容算命中基本答案、進公開搶答區、還是重複不計分，並用
    toast 告訴使用者結果（例如「命中基本答案「...」！+2 分」「搶答成功！+1 分」「這個答案
    已經有人搶先一步了，這次不計分。」）。
  - 右側：「基本答案」區塊（2 欄 × 3 列的格子，還沒亮是灰底問號，亮起來後顯示答案文字、換
    色，旁邊標「只有自己隊看得到進度」）＋「公開搶答區」區塊（列出這個階段目前所有搶答紀
    錄，含隊名／內容／分數，標「全班都看得到，先搶先贏」）。
  - Demo 按鈕列新增「（Demo）教師開放下一階段」（`unlockedSubQ` 已經是最後一階段時不顯示這
    顆按鈕），拿掉原本「（Demo）切換身份：代表／隊員」（整個「代表制」概念已經被拿掉，每個
    人都是自己跟 AI 對話，沒有「代表」跟「唯讀隊員」的分別了）。
  - 拿掉原本右側「本隊完整解方覆蓋率」「其他隊伍目前進度」「即時集體知識地圖」三個面板（畫
    面稿沒有這些，改成基本答案板＋公開搶答區）。
- `frontend/src/pages/student/student.css`：新增 `.stu-subq-tab-locked`（鎖住的階段分頁樣
  式）、`.stu-basic-grid`／`.stu-basic-box`／`.stu-basic-box-revealed`（基本答案板）、
  `.stu-buzz-list`／`.stu-buzz-item`／`.stu-buzz-team`／`.stu-buzz-text`／`.stu-buzz-score`
  （公開搶答區）；同時刪掉舊版步驟流程專用、現在已經確認沒有其他地方在用的樣式（`.stu-
  diff-block`、`.stu-shared-chat`、`.stu-chat-msg*`、`.stu-chat-input-row`、`.stu-chat-
  readonly-note`、`.stu-arena-submit-row`、`.stu-arena-submitted-banner`、`.stu-cov-mini`、
  `.stu-other-teams`、`.stu-pillmini`、`.stu-kmap-live*` 等）。
- `docs/system-flow.md`「五、競賽－參賽者（學生端）」的「競賽正式開始」「競賽中」兩節改寫成
  符合新設計的流程說明（拿掉匿名投票、改成基本答案＋公開搶答），並在「競賽中」節末加一條
  待確認備註：下面「一回合結束」「競賽結束」還提到舊版「最終回答」互評規則，跟新設計的計分
  方式（基本答案格數＋搶答分數，沒有單一的最終回答）需要團隊一起確認怎麼對應，這部分先保留
  原文、沒有動，等團隊討論後再更新。

**為什麼：**
組員提供手繪畫面稿，要求照畫面稿改版賽場畫面：基本答案命中即給分（組間互相看不到彼此的基本
答案進度）、基本答案以外的內容進公開搶答區（全班都看得到、先搶先贏、重複或很相似不給分、分
數高低看跟基本答案的相似度）。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場。
- 已用 Playwright 跟一支單獨的 Node 腳本（直接 import `data.js` 測試純函式）驗證：
  - 一進賽場是階段一，階段三（`unlockedSubQ` demo 值是 2）正確被鎖住：按鈕是 `disabled`、
    半透明、帶 🔒，force-click 也點不動（連 `onClick` 內的保護也確認過），基本答案板顯示
    6 格全部是問號，公開搶答區顯示 demo 預先放的 1 筆其他隊伍紀錄。
  - 送出一則訊息、AI 回覆、點「送出這個答案」：不命中基本答案的示範文字正確進公開搶答區、
    +1 分、toast 顯示「搶答成功！+1 分」；對同一則內容再點一次「送出這個答案」正確判定為
    重複、toast 顯示「這個答案已經有人搶先一步了，這次不計分。」。
  - 直接測 `data.js` 的 `submitArenaAnswer`：送出跟基本答案完全相同的文字正確命中、亮格、
    +2 分；送出跟基本答案相近（非完全相同）的文字也正確命中另一格；送出完全不相關的內容
    正確判定為 `public`（進搶答區）；對已經在公開搶答區的內容送出相近文字正確判定為
    `duplicate`（0 分）。
  - 點「（Demo）教師開放下一階段」：階段三正確解鎖，變成可以點的分頁；`unlockedSubQ` 到達
    最後一階段後這顆 Demo 按鈕自動消失。
  - 跑過一輪更大範圍的回歸檢查（dojo 解題 → 返回題目列表 → 我的課程 → 重新進賽場 → 結束
    本場競賽看結果頁），確認沒有因為這次改動牽連壞掉其他畫面，全程 console 無錯誤。
  - `grep` 確認所有被刪掉的舊版 CSS class（`stu-diff-block`／`stu-shared-chat`／
    `stu-chat-msg` 等）在其他畫面都沒有被用到，刪掉後不會影響別的地方。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 「基本答案」目前是寫死在 `data.js` 的 demo 資料，之後應該要跟著題庫（教學後端／競賽後端負
  責的共用模組）一起讓老師在出題時設定，不是前端寫死；文字相似度比對目前也只是字元重疊比例
  的粗略估計，正式版應該要換成由 AI 判斷語意相似度。
- `docs/system-flow.md`「一回合結束」「競賽結束」兩節提到的「最終回答」互評規則，跟這次改版
  後的計分方式（基本答案格數＋搶答分數）還沒有對應上，需要團隊（尤其是負責 `scoring-design.md`
  的亭慧、競賽後端的芷琳）一起討論怎麼把互評、老師評分接到新的計分方式上，目前文件裡先留了
  一條待確認備註，還沒有實際改寫那兩節。
- 公開搶答區的分數、基本答案的 +2 分都還是前端示範用的固定數值，正式評分規則要等
  `docs/scoring-design.md` 定案後再對齊。

### 2026-10-28 · 芊穎（學生端）＋ Claude Code（帳號設定儲存後改回檢視模式）

**做了什麼：**
- `frontend/src/pages/student/screens/Settings.jsx` 的「顯示名稱」「Email」兩個欄位，改成
  跟 `Profile.jsx` 個人簡介一樣的「檢視／編輯」兩種模式：
  - 新增 `editingName`／`editingEmail` 兩個布林狀態，預設都是 `false`（檢視模式）：畫面上
    只顯示目前存的值（純文字）＋一個鉛筆圖示的編輯按鈕（重用 `Profile.jsx` 已經在用的
    `.stu-bio-edit-btn` 樣式跟 `icons.jsx` 的 `IconPencil`，不用另外寫 CSS 或圖示）。
  - 按鉛筆圖示（`enterEditName`／`enterEditEmail`）才會換成輸入框＋「儲存」按鈕（編輯模式），
    輸入框會自動 focus（`autoFocus`），不用額外點一下。
  - `handleSaveName`／`handleSaveEmail` 存成功後多了一行 `setEditingName(false)`／
    `setEditingEmail(false)`，換回檢視模式，直接看到剛剛存好的值——不論是按 Enter 儲存
    （上一輪加的快捷鍵）還是點「儲存」按鈕，存完都會回到檢視模式。

**為什麼：**
- 使用者反應：儲存前後畫面長得一樣（都是「輸入框 + 儲存按鈕」），使用者看不出來「有沒有
  真的存到」，容易誤以為沒存到、重複點儲存或懷疑系統壞掉。改成存完跳回檢視模式、直接顯示
  剛存好的值，才有明確的「已完成」訊號。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 右上角齒輪圖示 → 設定。
- 已用 Playwright 驗證：
  - 一進設定頁：「顯示名稱」「Email」都是檢視模式（純文字 + 鉛筆圖示），畫面上沒有輸入框。
  - 點鉛筆圖示：正確換成輸入框（自動 focus）。
  - 改名稱後按 Enter：跳出「已儲存顯示名稱」toast，畫面正確換回檢視模式、顯示新名稱；
    右上角 Topbar 的使用者名稱（跟設定頁共用同一份 `myName` 狀態）也同步更新。
  - 改 Email 後點「儲存」按鈕（不是按 Enter）：一樣正確換回檢視模式。
  - 鉛筆圖示大小正常（不是之前遇過的「SVG 沒設定 width/height 導致過大」那種問題，因為
    重用的是 `.stu-bio-edit-btn svg` 既有的 15px 尺寸規則）。
  - 全程 console 無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 沒有。純粹是這兩個欄位的互動模式調整，沒有動到儲存邏輯本身（`onSaveName`／`onSaveEmail`
  呼叫的時機、驗證規則都沒變）。

### 2026-10-28 · 芊穎（學生端）＋ Claude Code（打字處按 Enter 直接儲存／加上進場動畫／背景小裝飾）

**做了什麼：**
一次處理三個使用者體驗相關的要求：

1. **能打字的地方按 Enter 直接儲存，不用移動游標去點畫面上的按鈕**：
   - `frontend/src/pages/student/screens/Settings.jsx`：「顯示名稱」「Email」兩個輸入框加
     `onKeyDown`，按 Enter 直接呼叫原本按鈕也是呼叫的 `handleSaveName`／`handleSaveEmail`。
   - `frontend/src/pages/student/screens/Arena.jsx`：Step 3 共用對話框（代表跟 AI 對話）的
     輸入框加 `onKeyDown`，按 Enter（沒按 Shift）直接送出，呼叫既有的 `handleChatSend`；
     按 Shift+Enter 則是正常換行不送出——這個「Enter 送出／Shift+Enter 換行」的規則，跟
     `Dojo.jsx` 練習題聊天室、`Results.jsx` 同儕留言框本來就已經有的做法完全一致，這次只是
     把 Arena 這個漏掉的地方補齊，統一成同一套規則，不是發明新規則。
   - 沒有動到草稿／個人簡介這類長文字內容的 `<textarea>`（Arena Step 1 個人草稿、
     `Profile.jsx` 個人簡介、`Dojo.jsx` 提交成果彈窗）——這些是使用者會打好幾行的長文字，
     Enter 應該要能正常換行，不應該被攔截去觸發送出／儲存，不然打字打到一半按 Enter 換行
     會整個被送出，反而更難用。

2. **進站／切換畫面的動畫效果（仿照教師端）**：
   - `frontend/src/pages/student/student.css` 新增 `.stu-screen-pop`／`@keyframes
     stuScreenPop`，做法跟教師端 `teacher.css` 的 `.screen-pop`／`screenPop` 完全一樣
     （淡入＋從下面 10px 輕微上滑＋從 98.5% 縮放回 100%，0.3s），但 keyframe 另外取名
     `stuScreenPop`，不叫 `screenPop`——因為教師端跟學生端的 CSS 會一起打包進同一份
     bundle，`@keyframes` 沒有被 class 名稱保護住，兩邊同名會互相覆蓋。
   - `frontend/src/pages/student/StudentApp.jsx`：`<main className="stu-main">` 裡面包一層
     `<div className="stu-screen-pop" key={screen}>`，用 `key={screen}` 讓每次切換畫面
     （首頁／練習題／課程／設定…）都是全新的 DOM 節點，動畫才會每次都重新播放一次，
     做法跟教師端 `TeacherApp.jsx` 的 `<div className="screen-pop" key={screen}>` 一樣。

3. **背景小裝飾（仿照教師端，但換一套風格，不要一樣）**：
   - `frontend/src/pages/student/StudentApp.jsx` 新增 `StuBgDecor` 元件與 `STU_BG_DECO`
     資料陣列，做法跟教師端 `TeacherApp.jsx` 的 `BgDecor`／`BG_DECO`（固定鋪在畫面後面、
     `pointer-events:none`、`aria-hidden` 的一層小圖示）一樣，但特意換了一套不同風格：
     - 形狀換成葉子／水滴／菱形／泡泡／三角形（教師端是星星／閃光／愛心／圓點／空心圓）。
     - 顏色改用學生端本來就在用的 `--d1`~`--d4` 教學面 4D 色票（比較沉穩的紅／橙／綠／藍），
       不是教師端那組高飽和彩虹色（教師端是給投影幕用，本來就要搶眼；學生端是平常自己用的
       介面，風格上希望柔和一點）。
     - 動畫換成「左右搖擺」（`stuDecoDrift`）跟「上下浮動＋呼吸縮放」（`stuDecoBob`）兩種，
       不是教師端的「原地閃爍＋旋轉」跟「單純上下飄」；两組 `@keyframes` 一樣加了 `stu`
       前綴（`stuDecoDrift`／`stuDecoBob`）避免跟教師端同名互相覆蓋。
   - `student.css` 新增對應的 `.stu-bg-deco`／`.stu-bg-deco-item` 樣式與
     `@media (prefers-reduced-motion: reduce)` 關閉動畫（跟教師端一樣，尊重使用者的減少動態
     偏好設定）。
   - `<StuBgDecor />` 放在 `.stu-root` 最前面，z-index 是 0（`.stu-bg-deco` 本身設定），
     側邊欄跟主內容區域的 z-index 都比它高，所以小裝飾只會從版面的留白處（兩側邊緣、底部）
     露出來，不會蓋到實際內容——跟教師端同樣的疊層手法。

**為什麼：**
- 使用者希望打字的地方可以直接按 Enter 儲存，不用特地移動滑鼠游標去點畫面上的按鈕，操作
  更流暢。
- 使用者喜歡教師端進入畫面時的動畫效果跟背景小裝飾，希望學生端也有類似的體驗，但背景裝飾
  要換一套風格，不要跟教師端長得一樣（兩邊介面在品牌識別上還是要有區隔）。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」。
- 已用 Playwright 驗證：
  - 背景小裝飾：`.stu-bg-deco-item` 共 12 個，全部有實際大小（不是 0px 高寬），分布在畫面
    兩側與底部留白處。
  - 進場動畫：`.stu-screen-pop` 存在，`animation-name` 正確是 `stuScreenPop`；切換到設定頁
    後，新的 `.stu-screen-pop` 節點一樣正確套用 `stuScreenPop`（代表動畫有重新播放）。
  - 設定頁「顯示名稱」輸入框打字後按 Enter：跳出「已儲存顯示名稱」的 toast，跟點「儲存」
    按鈕結果一致；「Email」輸入框同理，跳出「已儲存 Email」。
  - 賽場 Step 3 共用對話框輸入訊息後按 Enter：訊息正確送出並顯示在對話串裡；改按
    Shift+Enter 再打字：文字框內容正確變成兩行（`"第一行\n第二行"`），沒有被送出，
    行為跟 `Dojo.jsx` 既有的聊天室規則一致。
  - 切到教師端 demo 確認沒有被這次改動影響：`.bg-deco-item` 還是 16 個、`.screen-pop` 的
    `animation-name` 還是 `screenPop`（確認 `stuScreenPop`／`stuDecoDrift`／`stuDecoBob`
    這些另外取的 keyframe 名稱真的有避開跟教師端同名互相覆蓋的問題）。
  - 全程 console 無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 沒有。三個要求都已經各自驗證過，彼此也互相獨立、不會互相影響。

### 2026-10-28 · 芊穎（學生端）＋ Claude Code（畫面大小三個選項整體往上調一級，大再更大）

**做了什麼：**
- `frontend/src/pages/student/uiScale.js` 的 `UI_SCALES` 三個選項，比例整體往上調一級：
  - `small`（標籤「小」）：縮放倍率從 0.85 改成 **1**（原本「標準」的比例）。
  - `standard`（標籤「標準」）：縮放倍率從 1 改成 **1.15**（原本「大」的比例）。
  - `large`（標籤「大」）：縮放倍率從 1.15 再放大成 **1.3**（比原本的「大」更大一級）。
- `DEFAULT_SCALE_ID` 維持 `'standard'` 不變，所以**沒有變預設選哪一個**；但因為 `standard`
  這個 id 對應的倍率已經改成 1.15，新訪客第一次進來看到的畫面大小，比例上就會跟改版前的
  「大」一樣。
- 三個選項的 `label`（小／標準／大）跟 `id` 都沒有改，只有每個 `id` 對應的 `value` 跟
  `desc` 說明文字改了，所以設定頁的分段按鈕、`getUiScaleId`／`setUiScaleId`／
  `applyUiScale`／`resetUiScale` 這些既有邏輯完全不用改，資料一換自動套用新比例。

**為什麼：**
- 使用者希望把三個大小選項整體往上調一級（原本「標準」的比例變成「小」、原本「大」的比例
  變成「標準」），「大」要再更大一級；預設還是選「標準」這個選項，但新訪客實際看到的比例
  要跟改版前的「大」一樣大。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」。
- 已用 Playwright 驗證（清過 localStorage 的全新瀏覽）：
  - 全新進站，`<html>` 的 `style.zoom` 直接是 `1.15`（對應「標準」選項，也就是改版前「大」
    的比例），設定頁的「標準」按鈕正確顯示為選取中。
  - 點「小」：`zoom` 清空（等同 1 倍，瀏覽器原始大小）。
  - 點「大」：`zoom` 變成 `1.3`。
  - 重新整理頁面：自動還原成上次選的「大」（`zoom` 還是 `1.3`），不會被重置回預設。
  - 全程 console 無錯誤。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 沒有。純粹是 `UI_SCALES` 的倍率數值調整，不影響任何既有邏輯或其他畫面。
### 2026-10-27 · 芊穎（學生端）＋ Claude Code（賽場入口新增「是否接續剛剛退出的競賽」詢問）

**做了什麼：**
- `frontend/src/pages/student/StudentApp.jsx`：
  - 新增 `resumeModalOpen` 狀態與對應的詢問視窗（沿用跟「輸入賽場代碼」視窗一樣的
    `.stu-modal-veil`/`.stu-modal-box` 樣式，不用另外寫 CSS）。
  - 改寫 `handleMascotClick`：原本只要不在賽場中，點吉祥物一律直接跳「輸入賽場代碼」視窗；
    現在改成先判斷 `hasActiveMatch`（有沒有一場先前退出、還沒結束的競賽）——有的話先彈出
    「是否接續剛剛退出的競賽？」詢問視窗，沒有的話（從沒進過賽場，或上一場已經按過「結束
    本場競賽」）才跟以前一樣直接跳代碼輸入視窗。
  - 新增 `handleResumeYes`（關閉詢問視窗、呼叫既有的 `enterArena()` 直接跳回原本賽場——
    `enterArena()` 本來就只有在 `!hasActiveMatch` 時才會重置進度，所以接續時不會動到原本的
    `arenaState`）與 `handleResumeNo`（關閉詢問視窗、改跳既有的「輸入賽場代碼」視窗，跟以
    前點吉祥物一樣的行為，讓使用者可以輸入代碼加入別的賽場）。

**為什麼：**
- 使用者反應：目前中途退出賽場後，想回去時還是得重新輸入一次代碼，但其實系統早就有「比賽
  仍在背景繼續進行、回來會接續原本進度」的機制（`enterArena()`／`exitArena()` 本來就是這樣
  設計），只是沒有在入口處先問使用者要不要直接接續，體驗上等於多繞一次路。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場 → 再點一次吉祥物離開賽場 → 第三次點吉祥物，應該會看到新的詢問視窗，而不是直接
  跳輸入代碼視窗。
- 已用 Playwright 驗證：
  - 從沒進過賽場時點吉祥物：直接跳代碼輸入視窗，不會先跳詢問視窗（避免第一次使用者困惑）。
  - 進賽場後退出、再點吉祥物：正確跳出「是否接續剛剛退出的競賽？」詢問視窗，不是代碼輸入。
  - 點「是」：直接跳回原本的賽場畫面（`.stu-arena-head` 存在），不會經過代碼輸入視窗。
  - 點「否」：改跳既有的代碼輸入視窗，取消後行為正常。
  - 按「結束本場競賽」把這場賽事結束後，再點吉祥物（略過既有的「結束後 `inArena` 沒被重置，
    第一次點會先退出賽場畫面」這個與這次改動無關的既有小狀況，詳見下方「還沒做完」）：確認
    這之後再點一次會直接跳代碼輸入視窗，不會誤跳「是否接續」（因為比賽已經結束，沒有可以
    接續的進度）。
  - `npx vite build` 成功（只有既有的、跟此次改動無關的 chunk 大小警告）。

**還沒做完 / 下一步：**
- 驗證過程中發現一個跟這次改動無關、本來就存在的小狀況：按「結束本場競賽」之後，
  `handleEndCompetition` 沒有把 `inArena` 設回 `false`，所以結束比賽後第一次點吉祥物圖示會
  先把畫面從「結果頁」切回「結束前待在的那個畫面」（因為 `handleMascotClick` 判斷
  `inArena` 還是 `true`），要再點第二次才會正常跳代碼輸入視窗。這次沒有一起修，因為不在這次
  要求的範圍內；如果之後要修，應該是在 `handleEndCompetition` 裡也把 `inArena` 設成 `false`。

### 2026-10-27 · 芊穎（學生端）＋ Claude Code（照 PR #74 的競賽規格變動更新學生端：提交改成可重複上傳）

**做了什麼：**
- 對應 PR #74（`syuan` 分支，2026-10-24/25 定案的競賽／評分規格變動）裡 @qianying-wu 要跟著
  改的三點，逐一檢查學生端現有程式碼後的處理結果：
  1. **拿掉投票畫面**：學生端本來就沒有獨立的「組內匿名投票」畫面或「最終回答」鎖定狀態，
     這個概念只內嵌在 Arena 的 Step 4（提交）邏輯裡（`arenaSubmitted` 布林值 + 送出後鎖定、
     不能再改），所以跟著下面第 2 點一起改掉，沒有另外需要刪除的畫面。
  2. **提交改成可以重複上傳**：
     - `frontend/src/pages/student/data.js` 的 `freshArenaState()`：把原本單一的
       `arenaSubmitted: false` 鎖定旗標，改成 `submissions: []`——改成陣列，每次上傳就
       push 一筆 `{ at: 時間戳 }`，不會把畫面鎖住。
     - `frontend/src/pages/student/screens/Arena.jsx`：拿掉 `ConfirmModal`（原本送出前會
       跳確認視窗，因為設計上是「送出就定案、不能改」的不可逆動作）；Step 4 改成
       `handleUpload()`，按「上傳目前版本」永遠可以按，不會被 disable、不會跳確認視窗
       （上傳不是破壞性動作，不需要二次確認），上傳後用 toast 顯示「已上傳目前版本（第 N
       次）」，畫面上另外疊加一條「已上傳 N 次，最後一次 [時間]」的提示，不會取代按鈕。
  3. **組別來源改成競賽（原本是跟課程綁定，改成每場競賽重新分組）**：搜過整個
     `frontend/src/pages/student/` 底下所有畫面與 `data.js`，目前學生端完全沒有任何地方把
     「組別」資料跟「課程」或「競賽」這兩個概念的來源綁在一起寫邏輯——現有的「C 隊」之類
     文字都只是畫面上的示範用假資料（demo label），沒有實際的分組來源邏輯可以改。這點暫時
     沒有可以動的程式碼，等教師端／後端確定競賽建立時怎麼產生分組資料、API 長什麼樣子之後，
     學生端才有東西可以接。

**為什麼：**
- PR #74 把競賽規則從「組內先匿名投票選一個最終答案」改成「時間內可以一直上傳、AI 針對新
  面向／新答案加分」，學生端的提交流程要跟著從「一次性、送出後鎖定」改成「可重複、不鎖定」。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」→ 吉祥物圖示 → 輸入任意
  代碼進賽場 → Step 1 送交 AI 整合後會看到新的 Step 4。
- 已用 Playwright 驗證：
  - 「上傳目前版本」按鈕點 3 次都不會 disable、不會跳確認視窗，上傳次數正確累加到 3，
    畫面上也沒有殘留任何「投票」「最終結果」字樣，過程中 console 沒有錯誤。
  - 離開賽場（點吉祥物）再用別的代碼重新加入賽場：之前的 Step 1 草稿狀態與上傳次數都正確
    還原（狀態是提到 `StudentApp.jsx` 管理，畫面重新渲染也不會遺失）。
  - 跑過一輪更大範圍的回歸檢查（dojo 解題 → 返回題目列表 → 我的課程 → 重新進賽場 → 結束
    本場競賽看結果頁），三個畫面都能正常切換，沒有任何 console 錯誤。
  - `npx vite build` 成功（只有既有的、跟這次改動無關的 >500kB chunk 大小警告）。

**還沒做完 / 下一步：**
- 「組別來源改成競賽」這點還要等教師端／後端把競賽建立流程與分組 API 定案（規格文件裡標
  「待亭慧補規格」的加分細則也還沒定案），之後學生端才有東西可以接，目前先不動。
- 這次只改了提交流程本身，還沒有呈現「AI 判斷新面向／新答案加分」的畫面回饋（AI 評分結果
  要顯示在哪裡還沒定案），等評分 AI 那邊的規格確定後再補。

### 2026-10-22 · 芊穎（學生端）＋ Claude Code（畫面大小選項改成「小／標準／大」，預設改回標準）

**做了什麼：**
- `frontend/src/pages/student/uiScale.js` 的三段選項從「標準／大／更大」改成「小／標準／
  大」：`small`（0.85）／`standard`（1，不縮放）／`large`（1.15）。
- 預設值改回 `standard`：**只有「第一次使用、localStorage 裡還沒存過選擇」的狀況**才會是
  標準大小；只要使用者自己在設定頁選過其他大小，`setUiScaleId` 就會把選擇存進
  localStorage（`studentUiScale` 這個 key），下次進來 `getUiScaleId` 會先讀這個存起來的
  值，讀得到就直接套用，不會被「預設標準」蓋過去——這段「記住使用者上次選擇」的邏輯其實
  上一輪就已經做好了，這次只是把「沒存過時」的預設值從 `large` 改回 `standard`。
- 設定頁「畫面大小」那三顆分段按鈕本來就是直接讀 `UI_SCALES` 陣列渲染，沒有寫死選項文字，
  改完陣列就自動套用新的三個選項，不用額外改 `Settings.jsx`。

**為什麼：**
- 使用者希望畫面大小的選項改成「小／標準／大」，且新訪客預設是標準大小，但已經手動調整過
  的人要維持原本選的大小，不要被重置。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」。
- 已用 Playwright 驗證：全新瀏覽（清過 localStorage）進學生端，預設是「標準」（`zoom` 沒
  套用，即 1 倍）；設定頁三顆按鈕文字正確顯示「小／標準／大」；選「大」後套用 1.15 倍縮放；
  重新整理頁面後縮放值與設定頁選中的按鈕都正確還原成「大」（確認 localStorage 持久化沒有
  被這次改動影響）；選「小」正確套用 0.85 倍縮放；`npm run build` 正常建置，沒有新增警告
  或錯誤。
- 主控台沒有新增的程式錯誤。
- 已更新 `docs/CHANGELOG.md`。

**還沒做完 / 下一步：**
- 無，這是一輪小幅調整。

### 2026-10-22 · 芊穎（學生端）＋ Claude Code（修正收合按鈕圖示過大＋首頁內容加寬並置中）

**做了什麼：**
- **修正收合按鈕圖示大小**：上一輪只把「預設展開/收合狀態」對齊教師端，但使用者回報三條線
  ／叉叉圖示本身看起來還是不一樣——追查後發現 `IconMenu`／`IconClose` 這兩個圖示元件本身
  沒有設定 `width`／`height`，又沒有被包在會控制大小的 class 裡（像其他側邊欄圖示都包在
  `.stu-ic` 裡、靠 `.stu-ic svg{width:100%;height:100%}` 控制大小），導致瀏覽器用 SVG
  預設尺寸渲染，量出來實際大小大約 40px，幾乎塞滿整個 38px 的按鈕；教師端同樣的圖示有明確
  設定 `width={18} height={18}`，只有 18px，看起來細緻很多。這次直接補上
  `.stu-sidebar-toggle svg{width:18px;height:18px}`，不用動共用的 icons.jsx 元件本身。
- **首頁的題目框框（簡單／中等／困難題目列表那個區塊）加寬並置中**：寬度從 760px 加大到
  960px；改用 `margin:0 auto` 置中，不管側邊欄現在是展開還是收合（`.stu-main` 的可用寬度
  會跟著變），這個區塊都會依「目前可用寬度」重新置中，而不是固定貼齊左邊。

**為什麼：**
- 使用者指出圖示看起來還是不一樣，追查後發現是跟上次預設狀態不同的另一個獨立問題（圖示
  本身尺寸沒設定），兩個問題疊在一起才會讓使用者覺得「改了但好像沒改好」。首頁題目框框的
  加寬置中則是單純的版面調整需求。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」。
- 已用 Playwright 量過：收合按鈕裡的圖示實際渲染尺寸（換算回未縮放的 CSS px）跟教師端一樣
  是 18px；教師端自己的圖示大小沒有被這次改動影響；首頁題目框框在側邊欄展開／收合兩種狀態
  下都正確置中在目前可用的寬度內；`npm run build` 正常建置，沒有新增警告或錯誤。
- 主控台沒有新增的程式錯誤。
- 已更新 `docs/CHANGELOG.md`。

**還沒做完 / 下一步：**
- 無，這是一輪小幅調整。

### 2026-10-22 · 芊穎（學生端）＋ Claude Code（側邊欄收合按鈕改成跟教師端一樣、一開始先收合）

**做了什麼：**
- 側邊欄收合按鈕這次對照後發現 CSS 樣式其實跟教師端已經一致（邊框、圓角、底色都相同，上一輪
  #65 已經順手修過深色模式底色的問題），真正不一樣的地方是**預設展開/收合狀態**：教師端
  （`TeacherApp.jsx`）一進去預設是收合的（`sidebarOpen` 預設 `false`），學生端先前預設是
  展開的，所以按鈕位置一個貼在畫面左邊（教師端，收合時）、一個被推到展開側邊欄右側（學生端）
  ，看起來像是「長得不一樣」。
- 把學生端 `StudentApp.jsx` 的 `sidebarOpen` 預設值改成 `false`，跟教師端一致：一開始進
  網站側邊欄是收合的，只看到左上角的收合按鈕（☰ 圖示），點一下才展開（✕ 圖示），行為跟
  教師端完全對齊。

**為什麼：**
- 使用者希望收合按鈕的呈現方式跟教師端一致，且一開始進網站就是收合狀態——追查後這其實是
  同一個根因（預設展開/收合狀態不同），改一個地方就兩個都解決了。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」。
- 已用 Playwright 驗證：一進學生端側邊欄預設是收合的，收合按鈕位置與樣式跟教師端一致；點
  按鈕可以正常展開/收合；展開後透過側邊欄導覽、登出按鈕仍完整可見；收合狀態下透過頂部大頭貼
  ／設定齒輪仍可正常導覽（不需要展開側邊欄也能用）；`npm run build` 正常建置，沒有新增
  警告或錯誤。
- 主控台沒有新增的程式錯誤。
- 已更新 `docs/CHANGELOG.md`。

**還沒做完 / 下一步：**
- 無，這是一輪小幅調整。

### 2026-10-21 · 苡瑄（教師端）＋ Claude Code（學生與小組：批次匯入學生（CSV））

**做了什麼：**
- 「老師直接加入學生」旁邊新增「**批次匯入（CSV）**」：選檔 → 預覽每一位學生能不能加入 → 按「加入 N 位學生」才加入。
  預覽會標出：可以加入、缺姓名、信箱格式不對、已經在名單裡、已在待審核申請、檔案裡重複、超過人數上限（只加入可以加入的）。
  視窗裡有欄位說明與「下載範例檔」。
- 新增 `importStudents.js`（不用額外套件）：讀 CSV（處理 Excel 的 BOM、引號裡的逗號、Windows 換行）、
  自動判斷 UTF-8／Big5 編碼（Windows Excel 存的中文 CSV 常是 Big5）、認常見欄位名稱（姓名／name、信箱／email、系級／系所…），
  沒有標題列時用「哪一欄像信箱」來猜。
- `TeacherApp.jsx`：新增 `handleAddStudents`，一次加入多位學生，最多加到人數上限（原本一位一位加的函式在迴圈裡會超過上限）。
- 選 Excel 檔（.xlsx）會提示先另存成 CSV；Excel 直接匯入要加套件，另開 PR 請組員 review。

**為什麼：**
- 老師拿到的修課名單通常是一整份檔案，一位一位輸入太慢。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過；用 Node 測過 UTF-8＋BOM、Big5、引號裡有逗號、CRLF、沒有標題列、各種檢查狀態。
- 瀏覽器實際操作：匯入 13 列（還剩 8 個名額）→ 8 位可以加入、超過上限 1 位、已在名單／缺姓名／信箱錯／重複各 1 位 →
  加入後人數 40 / 40、名單出現 8 位「新加入」、批次匯入按鈕因為滿了不能按；私人課程匯入已在待審核的學生會標示出來；選 .xlsx 會看到說明。

**還沒做完 / 下一步：**
- Excel（.xlsx）直接匯入：要加 SheetJS 套件（改 `package.json`，共用檔），在另一條分支請組員 review。
- 後端要有批次加入學生的 API（寫在同一條分支的 `api-teacher.md`，請芷琳確認）。
### 2026-10-21 · 芊穎（學生端）＋ Claude Code（修正側邊欄登出按鈕被切掉＋新增「畫面大小」整體放大功能）

**做了什麼：**
- **修正一個上一輪改版造成的真實 bug**：側邊欄登出按鈕消失不見，其實是被切到畫面外，不是
  程式邏輯不見了。原因是上一輪把側邊欄從 `position:fixed` 改成 `position:sticky` 來跟教師
  端的做法一致，但這個 App 目前還是用 `App.jsx` 最上面那條「學生端demo／教師端demo」切換列
  包住整個畫面（開發階段的臨時按鈕，之後會換成路由），導致 `.stu-root` 不是從瀏覽器視窗最
  頂端（y=0）開始算；側邊欄 `sticky + height:100vh` 因此會從切換列下方往下超出視窗，底部的
  登出按鈕就被切在看不到的地方。改回 `position:fixed`（直接固定在瀏覽器視窗左側 0~100vh，
  不受外層版面影響），登出按鈕就穩定可見了；主欄位對應改回 `margin-left` 的做法（側邊欄收合
  或進賽場全螢幕時用 `.stu-main-col-full` 把 margin 歸零）。
- **新增「畫面大小」功能**，直接解決「整體看起來太小」的問題：做法完全比照教師端既有的
  `uiScale.js`（`frontend/src/pages/teacher/uiScale.js`）——用 CSS 的 `zoom` 套在
  `<html>` 上，整頁文字、間距、圖示等比放大，並用 `--ui-zoom` 變數補償少數用 `vh` 算高度的
  地方（側邊欄高度、對話框高度），不然放大後會比視窗還高。新增
  `frontend/src/pages/student/uiScale.js`，三段式（標準／大／更大，數值 1／1.15／1.3，
  跟教師端的 1／1.25／1.5 不同——學生端原本的字體間距比教師端小，不需要放大到投影等級），
  **預設選「大」**，所以一進學生端畫面就會自動比之前大一些，不用另外去設定裡調。
- 設定頁「顯示設定」新增「畫面大小」三顆分段按鈕（跟深色模式開關放在同一區塊），做法比照
  教師端設定頁的「介面效果」分段選擇器樣式（`.stu-segmented`／`.stu-segmented-btn`）。
- 切換學生端／教師端 demo 按鈕時，畫面大小會各自獨立生效（離開學生端會還原縮放，不會把
  學生端的放大比例帶到教師端去，反之亦然）——這點也是直接比照教師端 `TeacherApp.jsx` 既有
  的 mount/unmount 還原邏輯。

**為什麼：**
- 使用者回報兩個問題：（1）整體版面看起來太小；（2）側邊欄的登出功能不見了。(2) 追查後是
  上一輪風格調整引入的真實版面 bug，不是功能被誤刪；(1) 則是新增一個可調整、預設就放大的
  「畫面大小」功能來解決，同時也是跟教師端更一致的做法（教師端本來就有這個功能）。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」。
- 已用 Playwright 驗證：登出按鈕在一般視窗高度（850px）下完整可見且位置正確；進賽場
  （側邊欄整個不渲染）跟收合側邊欄時，主欄位都正確補滿寬度；設定頁「畫面大小」三顆按鈕
  正確切換 `--ui-zoom`／`zoom`；切到教師端 demo 再切回來，兩端的縮放比例互不干擾、各自
  正確還原；側邊欄收合/展開動畫在新版面下依然正常；`npm run build` 正常建置，沒有新增
  警告或錯誤。
- 主控台沒有新增的程式錯誤。
- 已更新 `docs/CHANGELOG.md`。

**還沒做完 / 下一步：**
- 無，這是一輪 bug 修正＋小功能補強。

### 2026-10-21 · 芊穎（學生端）＋ Claude Code（學生端視覺風格向教師端靠攏：深色側欄、可收合、accent 按鈕、首頁歡迎橫幅、課程卡片）

**做了什麼：**
- 學生端整體視覺風格調整，讓兩端看起來更像同一個產品，但沒有照抄教師端、也沒有拿掉或改動
  任何既有功能——這次純粹是外觀與版面調整，`data.js` 裡的題庫／評分／競賽邏輯完全沒動。
- **新增 `--stu-accent`／`--stu-accent-dark`／`--stu-accent-bg`**（沿用教師端同一組藍色
  `#3F97E0`，當作「這是同一個產品」最直接的視覺訊號），取代原本按鈕、使用者對話泡泡、送出
  按鈕、分頁／吉祥物標籤等互動元素用的 `--stu-brand`（深藍）；`--stu-brand` 保留給「成績總卡」
  這種想要沉穩戲劇感的大卡片用。這兩組色票都只定義在 `.stu-root` 底下，不碰 `:root`，不會
  影響教師端。
- **按鈕改成跟教師端一樣「按下去會凹陷」的立體感**（`box-shadow` 做出的偽 3D 按壓效果）：
  因為所有畫面的按鈕本來就共用 `.stu-btn`／`.stu-btn-ghost`／`.stu-btn-sm` 這幾個 class，
  這次只改 `student.css` 這幾條規則，全站（練習作答頁、賽場、確認視窗……）的按鈕就自動跟著
  換手感，完全不用改各個畫面的 JSX。
- **側邊欄改成跟教師端一樣的深色（深藍，不隨淺色／深色模式切換，就像多數 SaaS 產品的側邊欄
  固定是深色）**，active 項目改成 accent 色底的圓角標籤、hover 時有輕微位移動畫。
- **找回側邊欄收合功能**：這是原型 `index.html` 原本就有、但 Phase 1 轉成 React 時為了先求
  快先拿掉的功能（見第一階段 CHANGELOG 紀錄），這次順勢補回來，做法完全比照教師端
  （`Topbar.jsx` 裡的收合按鈕＋`Sidebar.jsx` 的 collapsed class），不是新發明一套。
- 整個版面從原本「側邊欄 `position:fixed` ＋ 主欄位 `margin-left`」改成跟教師端一樣的
  flexbox（側邊欄 `position:sticky`），這樣收合動畫才順、也不用額外維護一個「賽場全螢幕時
  margin-left 要歸零」的特例 class（已確認拿掉後行為不變，賽場全螢幕模式還是正常運作）。
- **首頁新增歡迎橫幅**（深色漸層卡片：問候語＋已完成題數／進行中／已解鎖難度三個統計數字），
  呼應教師端首頁的 hero 區塊，是純新增的區塊，下面原本的「接續上一次的練習」按鈕跟三個難度
  題目列表完全沒動。
- **「我的課程」卡片改成跟教師端課程卡片同樣的手感**：左側 accent 色邊條、icon 徽章、
  hover 時卡片會輕輕浮起、底部多一行「查看課程 ↗」。
- 修正一個過程中發現的小問題：側邊欄收合按鈕原本背景寫死 `#fff`，深色模式下會跟卡底色不同
  調，改成 `var(--card)` 跟著主題走。

**為什麼：**
- 使用者希望學生端跟教師端風格更一致（不用一模一樣），同時要保留學生端現有的所有功能、也
  歡迎加新功能；教師端已經是比較成熟、打磨過的視覺語言，所以這次直接參考它的設計語彙（手感
  按鈕、深色側欄、hero 首頁、卡片風格），但顏色與內容仍然維持學生端自己的脈絡（暖色調背景、
  d1~d4 向度色、既有的深色模式切換——這是教師端沒有的功能，繼續保留）。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」。
- 已用 Playwright 全面重跑過練習作答頁回合流程（提示、送出對話、即時標籤、提交、回合上限換
  下一題）、個人資料／設定（簡介編輯存檔、顯示名稱存檔同步側邊欄、深色模式切換）、我的課程
  整組（課程卡片、同學名單公開設定邏輯）、競賽紀錄、賽場（進場/離場、倒數計時、側邊欄隱藏）
  ——全部行為跟改版前一致，沒有任何回歸。
- 另外驗證：側邊欄收合／展開動畫正常、收合後主內容區正確補滿寬度；深色模式下側邊欄收合按鈕
  顏色正確跟著主題切換；首頁歡迎橫幅統計數字正確反映目前練習進度；`npm run build` 正常建置
  成功，沒有新增警告或錯誤。
- 主控台沒有新增的程式錯誤。
- 已更新 `docs/CHANGELOG.md`。

**還沒做完 / 下一步：**
- 這次是地基層級的風格調整（色票、按鈕、側邊欄、首頁、課程卡片），其餘畫面（賽場內部細節、
  競賽結果、各個表格）目前是透過共用 class 自動套用新按鈕/配色，還沒有個別再做細部視覺打磨，
  之後有需要可以再逐步加強。
- 教師端有音效（`sound.js`）、UI 縮放（`uiScale.js`）等額外功能，這次沒有一併搬過來，之後
  如果想讓兩端體驗更一致，可以評估要不要加。

### 2026-10-21 · 芊穎（學生端）＋ Claude Code（學生端競賽紀錄／賽場／競賽結果轉成 React，第四階段，學生端全部畫面轉換完成）

**做了什麼：**
- 接續前三階段，這次把最後一組畫面「競賽紀錄」「賽場」「競賽結果」轉成 React：新增
  `frontend/src/pages/student/screens/{History,Arena,Results}.jsx`，以及共用的
  `components/ConfirmModal.jsx`（從 `Dojo.jsx` 抽出來，`Arena.jsx` 也要用同一個確認視窗，
  避免兩份重複程式碼）。轉完這批之後，原型 `frontend/src/prototypes/學生端/` 的所有畫面
  都已經有對應的 React 版本，`Placeholder.jsx` 不再被任何地方用到，一併刪除。
- **賽場（浮動入口）**：右下角的賽場吉祥物按鈕、賽場代碼彈窗這兩個跨畫面的全域元件搬到
  `StudentApp.jsx` 最外層渲染（原本就不屬於任何單一畫面，原型裡也是掛在 `<body>` 最外層、
  每個畫面都看得到）。進賽場後側邊欄／頂部導覽會隱藏（全螢幕賽場體驗），離開賽場（按吉祥物
  按鈕）會回到進賽場「之前」待的那個畫面，而不是固定跳回首頁。
- **賽場狀態持久化**：比賽倒數、暫停狀態、個人草稿、共用對話紀錄、目前是否為代表、是否已
  提交個人結果，這些都拉到 `StudentApp.jsx` 管理（不是放在 `Arena.jsx` 元件內部），搭配
  `hasActiveMatch` 旗標，確保「中途離開賽場再回來」會接續原本的進度，只有真的開始一場
  「新」比賽才會重置——這點刻意對照原型「比賽仍在後台繼續進行（倒數不停）」的註解，逐一還原
  同樣的行為。離開賽場後倒數計時仍會在背景繼續跑（`useEffect` 掛在 `StudentApp` 這一層，
  不受目前畫面切換影響），剩五分鐘時會跳一次系統提示。
- 結束本場競賽（Demo 按鈕）只會停止倒數、把 `hasActiveMatch` 設回 false，**不會**離開賽場
  全螢幕模式，直接導到「競賽結果」畫面——這跟原型行為一致：賽場與競賽結果是同一段「全螢幕
  賽場體驗」，要按浮動吉祥物按鈕才能真正離開回到原本畫面。
- 課程詳情（第三階段做的）「加入賽場」按鈕原本只會跳「尚未轉換完成」的提示，這次補上真正
  導覽：已修課會直接進賽場（不用再輸入代碼），沒修課一樣會被 toast 擋下。
- **賽場內容**：小題切換分頁（只換標題文字，不換下方內容，照原型行為）、完整案例說明手風琴、
  個人草稿（送交 AI 整合前可編輯、送出後鎖定）、AI 整合差異卡、共用對話框（代表/隊員身份
  切換會換成唯讀提示）、提交個人結果（走確認視窗）、本隊解方覆蓋率、其他隊伍進度、即時集體
  知識地圖、Demo 按鈕列（暫停/恢復、加時、重播教師提示、切換身份、結束競賽）全部還原。
- **競賽結果**：三個分頁（集體知識地圖／各組互評／我的成績單），各組互評分頁的留言框會做
  不當字詞檢查（跟其他地方的留言輸入一致）。
- **競賽紀錄**：兩筆 demo 紀錄，沿用第二階段「教學面練習紀錄」已經有的可收合卡片樣式
  （`stu-hist-*` 這組 class），不用另外重做一份。

**為什麼：**
- 接續分階段轉換計畫；這是最後一組還沒轉換的畫面，轉完之後學生端整個殼就都是 React 了。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」。
- 已用 Playwright 驗證：競賽紀錄卡片可展開；點右下角吉祥物跳出代碼彈窗，輸入代碼後進賽場
  且側邊欄／頂部導覽正確隱藏；倒數計時確實持續遞減；暫停時倒數凍結、恢復後繼續；加時後數字
  正確增加；小題分頁切換標題；案例說明手風琴展開/收合；送交草稿後出現 AI 整合差異卡與對話
  框；切換身份後唯讀提示正確顯示/隱藏；送出對話訊息正確加入聊天室；提交個人結果走確認視窗、
  成功後顯示已提交橫幅；結束競賽後進入競賽結果且側邊欄仍隱藏（確認全螢幕賽場體驗涵蓋
  結果頁）；各組互評分頁留言含不當字詞會被擋下、正常留言會加入列表；離開賽場的吉祥物按鈕會
  回到進賽場前的畫面（而非固定回首頁）；課程詳情直接進賽場（已修課不用輸入代碼）、中途離開
  再進賽場會接續原本的倒數/暫停狀態而不會重置；第一～三階段既有測試全部重跑，確認沒有回歸。
- 主控台沒有新增的程式錯誤。
- 已更新 `docs/CHANGELOG.md`。

**還沒做完 / 下一步：**
- 學生端所有畫面都已轉成 React，之後若要繼續，應該是接上真正的後端／AI（目前所有互動都還
  是前端 demo 用的固定資料與計時模擬），或是接上 `react-router-dom`（目前仍是 `App.jsx`
  裡的 `useState` 手動切換學生端/教師端，`frontend/src/App.jsx` 內的註解也還留著這個提醒）。

### 2026-10-21 · 芊穎（學生端）＋ Claude Code（學生端我的課程／課程詳情／學生詳情／教師詳情轉成 React，第三階段）

**做了什麼：**
- 接續第一、二階段，這次把「我的課程」整組畫面轉成 React：新增
  `frontend/src/pages/student/screens/{Courses,CourseDetail,StudentDetail,TeacherDetail}.jsx`。
- `data.js` 補上這組畫面需要的 demo 資料與工具函式：`COURSES`／`TEACHERS`／
  `COURSES_NOT_MINE`（示範「沒修這堂課」時點進課程詳情/教師詳情的權限檢查）／
  `CLASSMATES`（同學名單，含每人各自不同的公開設定）、`avatarColorFor`（頭像顏色依姓名
  雜湊決定）、`surnameStrokeCount`／`sortedRoster`（同學名單排序：自己永遠排第一，其餘依
  姓氏筆畫數排序）。
- 課程詳情：授課教師／同學名單（未修課會顯示「您並非本堂課學生，無法瀏覽」）、進行中的
  競賽（「加入賽場」：未修課會跳 toast 擋下；已修課目前先跳「賽場功能尚未轉換完成」的
  toast，因為賽場畫面還沒轉換——這是刻意先做的範圍縮減，不是漏做）、作業區塊維持原型的
  「尚未開放」鎖定樣式。
- 學生詳情：點自己會讀 StudentApp 這一層目前真正的顯示名稱／Email／簡介／公開設定狀態
  （跟第二階段設定頁共用同一份 state，改了名字或公開設定，這裡會同步反映）；點其他同學則
  讀各自寫死的 demo 資料與各自的公開設定，六個欄位（學號／Email／簡介／4D／教學面練習／
  競賽面表現）各自依照該同學的公開設定決定要不要顯示，邏輯跟原型逐一對應。
- 教師詳情：基本資料＋「開過的課程」清單，點課程會導回課程詳情（含示範一堂使用者沒修的
  課程，驗證權限檢查邏輯）。
- 側邊欄「我的課程」在 course-detail／student-detail／teacher-detail 這幾個子畫面時都維
  持反白（跟原型 `goto()` 的 sidebar 高亮邏輯一致）。

**為什麼：**
- 接續分階段轉換計畫；這組畫面彼此緊密相關（課程 → 課程詳情 → 點同學/教師看詳情），適合
  一起做完一次驗證。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」，側邊欄點「我的課程」。
- 已用 Playwright 驗證：課程卡片數量與進行中競賽徽章正確；課程詳情的授課教師／同學名單／
  進行中競賽正確渲染，側邊欄「我的課程」維持反白；同學名單排序正確（自己第一，其餘依姓氏
  筆畫）；點同學會依該同學的公開設定正確顯示/隱藏各欄位；點自己會讀到跟設定頁一致的即時
  資料（簡介預設空白則不顯示簡介區塊，跟原型行為一致）；教師詳情「開過的課程」可以點進
  使用者沒修的課程，正確顯示「您並非本堂課學生，無法瀏覽」且加入賽場會被擋下。
- 主控台沒有新增的程式錯誤。
- 已更新 `docs/CHANGELOG.md`。

**還沒做完 / 下一步：**
- 其餘畫面（競賽紀錄、賽場、競賽結果）仍待後續階段轉換，目前還停在 `Placeholder.jsx`。
- 課程詳情「加入賽場」目前只會跳提示 toast，等賽場畫面轉換完成後要接上真正的導覽。

### 2026-10-20 · 苡瑄（教師端）＋ Claude Code（暫時加回「結束投票（測試用）」）

**做了什麼：**
- 監控台（`Arena.jsx`）投票提示列暫時加回一顆「**結束投票（測試用）**」（虛線框），按了直接結束投票進入評分，測試時不用等滿一分鐘。
- 程式裡用 `TODO(測試用，之後要拿掉)` 標註（`endVotingForTest`、投票提示列的按鈕、`teacher.css` 的 `.test-only-btn`）。

**為什麼：**
- 方便測試操作。正式規則（PR #52）仍是投票限時一分鐘、全組投完就自動進入評分，老師不用操作。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過；瀏覽器實際操作：開始競賽 → 結束第 1 回合 → 按「結束投票（測試用）」→ 直接進入 AI 評分。

**還沒做完 / 下一步：**
- ⚠️ **之後要拿掉這顆測試用按鈕，改回投票結束自動進入評分**：搜尋 `TODO(測試用` 就能找到所有要刪的地方。

### 2026-10-20 · 苡瑄（教師端）＋ Claude Code（教師端照 PR #52 亭慧的決定修改）

**做了什麼：**
- 評分（`Results.jsx`、`ResultsGrading.jsx`、`scoring.js`）：
  - 拿掉「跳過評分」與每隊的「確認此隊分數」；每隊的加減分與評語**一改就自動存成草稿**，評分明細顯示「✓ 已自動儲存（時間）」
    （接後端時在這裡自動呼叫 `PUT …/teacher-review`）。
  - 只有一個「**確認評分**」，**隨時都可以按**；沒調整的隊伍維持 AI 原本的分數。因為公布後不能再改，按下時先跳出這次調整的摘要再確認。
  - `scoring.js`：拿掉 `reviewOf`、`sameReview`、`reviewHasChange`，改成 `teamHasReview`（有加減分或評語）。
- 監控台（`Arena.jsx`）：
  - 拿掉「開始倒數」：第 1 回合先是「等待開始」（學生看得到題目但不能作答），老師按「**開始競賽**」才開始作答、同時開始倒數；
    「開始第 N 回合」也是作答與倒數同時開始。
  - 拿掉「結束投票」：投票提示列說明全組投完就自動進入評分、平手或沒人投會自動重新投票一次，老師不用操作。
  - 拿掉回合之間的排定提示條：回合之間按鈕顯示「作答中才能送出」，寫好的留在清單，下一回合開始後再送。
- `teacher.css`：刪掉不再使用的樣式。

**為什麼：**
- 依 PR #52 亭慧的決定（`docs/system-flow.md`、`docs/api-teacher.md`、`docs/scoring-design.md` 第一、八節）。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：發起競賽 → 等待開始（時間不動、暫停與結束回合不能按）→ 開始競賽（開始倒數）→ 結束第 1 回合 → 投票提示列沒有結束投票按鈕 →
  回合之間提示條按鈕顯示「作答中才能送出」→ 開始第 2 回合後可以送 → 結束整場 → 確認評分一開始就能按、沒有跳過評分 →
  A 隊解方 +1 顯示「已自動儲存」→ 確認評分跳出調整摘要（取消不公布、確定才公布）。

**還沒做完 / 下一步：**
- 投票平手、重新投票由後端處理，監控台目前只有文字說明；接後端後可以在投票提示列顯示「重新投票中」（`round.revote`）。

### 2026-10-19 · 苡瑄（教師端）＋ Claude Code（發起競賽：分組可以查看／調整）

**做了什麼：**
- `CourseDetail.jsx` 發起競賽視窗的「分組」欄位新增「**查看／調整分組**」按鈕，打開的是跟「學生與小組」同一個調整分組小視窗
  （看得到每組成員、可以拖拉調整、未分組區），按「完成」後分組欄位的組數、人數、分組方式跟著更新，這場競賽就用這份分組。
- 調整分組小視窗改放在課程頁最外層，兩個地方共用同一份程式。
- `components/Modal.jsx`：支援視窗疊視窗——按 Escape 只關最上面那個；關掉上面的視窗時，下面還有視窗開著就繼續鎖住頁面捲動。
- `docs/system-flow.md`：補一句發起競賽也能打開同一個調整分組視窗（只改教師端畫面描述）。

**為什麼：**
- 發起競賽前老師常想確認或調整分組，不用先關掉視窗跑去「學生與小組」。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：發起競賽 → 查看／調整分組（疊在上面）→ 按 Escape 只關掉分組視窗 → 再打開、把林小薇拖到 B 隊、完成 →
  分組欄位變成「5 組・12 位同學（手動調整）」→ 到「學生與小組」按「調整分組」看到一樣的分組。

**還沒做完 / 下一步：**
- 無。

### 2026-10-19 · 苡瑄（教師端）＋ Claude Code（發起競賽：選題時可以看完整題目）

**做了什麼：**
- `CourseDetail.jsx` 發起競賽視窗：點一個題目（卡片任何地方或「看完整題目 ▼」）會選取並**展開完整題目**：
  情境背景（不截斷）、角色與立場、資訊落差／限制、兩難張力、官方面向；其他題目維持摘要。「收起 ▲」只收起、不改變選取。
- 題目清單的高度上限從 300px 調到 420px，展開時比較好讀。
- 「已知幻覺陷阱」沒有放進來（Issue #49 決定拿掉這個欄位）。

**為什麼：**
- 原本選題只看得到前 54 個字和兩難張力，老師不知道完整題目在問什麼就要選。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：發起競賽 → 點已選取的題目會展開完整內容；切到有兩題的分類，點第二題 → 選取並展開、第一題收起；
  按「收起」→ 收起但仍是選取狀態。

**還沒做完 / 下一步：**
- 題庫欄位照 Issue #49 改成議題、背景、任務等之後，這裡顯示的欄位要跟著改。

### 2026-10-19 · 苡瑄（教師端）＋ Claude Code（學生與小組：調整分組改成名單右上角按鈕＋小視窗）

**做了什麼：**
- `CourseDetail.jsx`：拿掉學生名單下面的「小組名單」區塊（每位學生的小組已經顯示在名單、也能用小組篩選）。
  學生名單右上角顯示「N 組・分組方式」和「**調整分組**」按鈕，點了打開小視窗拖拉調整；按「完成」才儲存，關掉或「取消」就不改。
- 小視窗新增「**未分組**」區：新加入、還沒分組的同學可以拖進小組，也可以把同學拖回未分組。
- 小視窗裡的小組排成兩欄，「＋ 新增小組／取消／完成」固定在視窗底部，不用捲到最下面。
- `docs/system-flow.md`：對應的說明改成「調整分組」小視窗（只改教師端畫面描述）。

**為什麼：**
- 小組名單跟學生名單重複佔空間；調整分組不是常用動作，放在按鈕裡就好。原本未分組的同學也沒辦法放進小組。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：學生與小組 → 調整分組 → 把林小薇（未分組）拖到 A 隊、劉惠拖到未分組 → 取消（名單不變）→
  再做一次按完成 → 名單顯示林小薇 A 隊、劉惠未分組，分組方式變成「手動調整」。

**還沒做完 / 下一步：**
- 無。

### 2026-10-19 · 苡瑄（教師端）＋ Claude Code（學生與小組：待審核申請改成按鈕＋小視窗）

**做了什麼：**
- `CourseDetail.jsx`：「待審核的加入申請」不再佔一整個區塊，改成「邀請學生加入」標題右邊的「**待審核申請**」按鈕，
  按鈕上顯示還沒審核的數量（有待審核時是醒目的黃色、數字紅底）；點了在小視窗裡核准或拒絕，人數已滿時不能核准並顯示原因。
- 私人課程一定顯示這個按鈕（沒有申請時數字是 0）；公開課程沒有申請時不顯示。
- `docs/system-flow.md`：對應的說明改成按鈕＋小視窗（只改教師端畫面描述）。

**為什麼：**
- 待審核的區塊卡在畫面中間，佔空間；用按鈕加數字就看得出有沒有要處理的申請。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：私人課程「資訊管理專題研究」→ 學生與小組 → 按鈕顯示 2 → 小視窗核准林芊妤（剩 1，名單出現「新加入」）→
  拒絕陳昱廷（剩 0，顯示「目前沒有待審核的申請」）→ 關掉視窗，按鈕數字變 0。

**還沒做完 / 下一步：**
- 無。

### 2026-10-19 · 苡瑄（教師端）＋ Claude Code（課程：學生名單與小組名單合併）

**做了什麼：**
- 課程頁（`CourseDetail.jsx`）：「學生名單」「小組名單」兩個頁籤合併成「**學生與小組**」，原本的功能都保留
  （邀請學生、老師直接加入、待審核申請、小組手動拖拉調整）。
- 學生名單新增「小組」欄（彩色標籤），以及篩選列：關鍵字（姓名、系級、信箱）、小組（含「未分組」）、系級，可以「清除篩選」。
  點學生那一列的小組標籤、或小組區塊的「在名單篩選這組」，會把名單篩成那一組。
- `data.js`：示意的學生名單改成包含所有小組成員，並留一位未分組的同學（林小薇）。
- 發起競賽視窗的分組提示、`docs/system-flow.md`、`docs/api-teacher.md` 裡的頁籤名稱改成「學生與小組」（只改名稱，API 不變）。
- `CHANGELOG.md`：刪掉 main 上殘留的三行衝突標記（`<<<<<<<`、`=======`、`>>>>>>>`），內容不變。

**為什麼：**
- 學生名單和小組名單分開看不方便；老師要能在學生名單直接看到小組，並用篩選找學生。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：搜尋「婷」→ 1 人；篩選未分組 → 林小薇；系級財金三 → 2 人；點 A 隊標籤 → 3 人；
  小組區塊「在名單篩選這組」→ D 隊 2 人；手動調整把劉惠拖到 C 隊並完成 → 名單的小組欄跟著變成 C 隊。

**還沒做完 / 下一步：**
- 無。
### 2026-10-18 · Claude Code（協助 PM／AI 邏輯負責人亭慧，PR #52 依亭慧決定調整）
**做了什麼：**
- 合併最新 `main`，解 `CHANGELOG.md` 衝突；順便清掉 `main` 上 `CHANGELOG.md` 殘留的衝突標記（`<<<<<<<`／`=======`／`>>>>>>>`），兩邊紀錄都保留。
- 依亭慧的決定修改 `docs/system-flow.md`、`docs/api-teacher.md`、`docs/scoring-design.md`（第一、八節）：
  - **老師評分只有「確認評分」一個按鈕**，隨時可以按（調整後確認、看過不需修改、覺得 AI 評得就可以）；取消「跳過評分」與 `POST …/results/skip`、
    取消「至少一隊有調整才能按」與 422 檢查。也取消「確認此隊分數」：每隊的調整一改就自動存成草稿（`PUT …/teacher-review`）。
  - **取消「開始倒數」**：老師按「開始競賽」／「開始第 N 回合」前，學生可以看題目但不能作答；按下後才能作答，同時開始倒數。
    刪掉 `POST …/rounds/countdown/start` 與 `clock.countdown`。
  - **取消「結束投票」**：投票限時一分鐘，全組投完就自動進入評分，時間到沒投視為棄票，老師不用操作。刪掉 `POST …/rounds/voting/end`。
  - **取消「排定提示條」**。
  - 老師沒調整的隊伍，兩個排名都**維持 AI 原本給的分數**。
  - **投票平手或沒人投票**：平手只投平手的人、沒人投就全部再投，各限時一分鐘；重新投票最多一次，
    還是平手或沒人投，用最早提交的那一份（都沒提交，用聊天室最後一則的最終結果）。

**為什麼：**
- 亭慧檢查後認為：不調整也應該能直接確認；作答與倒數應該同時開始（公平）；投票本來就限時；排定提示條沒有必要。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，無程式碼。

**還沒做完 / 下一步：**
- 教師端（苡瑄）畫面要跟著改：拿掉跳過評分、確認此隊分數、開始倒數、結束投票、排定提示條；確認評分改成隨時可按；每隊調整自動存草稿。
- 學生端（芊穎）：開始前只能看題目、不能送出訊息；投票限時一分鐘、全組投完自動結束。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（音效不再重疊）

**做了什麼：**
- `sound.js`：改成**一次只播一個音效**。每個音效（點擊、成功、刪除、切換、解鎖、設定頁試聽）開始前，
  先把還在播的聲音在 0.04 秒內淡出停止（`stopActive`），最近一次動作的聲音優先。
- `Results.jsx`：名次揭曉後的三個選單按鈕，改成等第一名的「解鎖」音效播完（約 3 秒）才依序出現，
  原本 0.5 秒就開始冒出、每個都播切換音，會跟解鎖音效疊在一起。

**為什麼：**
- 長的音效（放屁聲、笑聲、鴨叫）還沒播完又觸發下一個時會疊在一起，例如連按加減分、名次揭曉。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器中監看音訊節點：成功音播到一半再播一次，前一個的兩個音都被停止；笑聲試聽播到一半再試聽，前一段笑聲被停止才開始新的。

**還沒做完 / 下一步：**
- 無。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（改善建議：改回不擋住開始下一回合）

**做了什麼：**
- 拿掉上一則的「看完了」與「看完建議才能開始下一回合」：照 `docs/scoring-design.md` 第十二節原本的規則，
  建議產生中、或還沒看建議，老師都可以按「開始第 N 回合」。
- 保留轉圈圈：評分後自動打開建議視窗顯示「AI 正在產生…」，回合提示列、「改善建議」卡片也會轉圈圈；
  產生中可以先關掉視窗開始下一回合，產生好之後視窗會再跳出，也可以從「改善建議」卡片看。

**為什麼：**
- 苡瑄決定維持原本規格，不強制老師看完建議。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：評分後視窗顯示轉圈圈、「開始第 2 回合」可以按 → 產生中開始第 2 回合 → 建議產生好後視窗跳出、卡片可以查看。

**還沒做完 / 下一步：**
- 無（規格不用改，文件 PR 裡對應的修改一併拿掉）。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（改善建議：產生中顯示轉圈圈、看完建議才能開始下一回合）

**做了什麼：**
- 監控台（`Arena.jsx`）：
  - 每回合 AI 評分一完成就打開建議視窗，先顯示轉圈圈「AI 正在產生第 N 回合改善建議…」，產生好之後內容直接出現在同一個視窗；
    回合提示列與「改善建議」卡片也顯示轉圈圈。
  - **看完建議變成必要步驟**：視窗最下面新增「看完了」，按了才算看完；看完之前「開始第 N 回合」不能按，提示列會說明原因
    （直接關掉視窗不算看完，提示列有「查看改善建議」可以再打開）。
- `teacher.css`：轉圈圈（`.sg-spinner`）、產生中畫面、「看完了」列的樣式。

**為什麼：**
- 原本產生中只有一行字，老師不知道建議會不會出現；也希望老師一定先看過建議再開始下一回合。
- 這跟 `docs/scoring-design.md` 第十二節原本寫的「不擋住老師開始下一回合」相反，規格修改另外請亭慧確認（文件 PR）。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：結束第 1 回合 → 結束投票 → 評分後視窗自動打開並顯示轉圈圈、「開始第 2 回合」不能按 →
  建議出現 → 直接關掉視窗仍不能按 → 打開按「看完了」→ 可以開始第 2 回合。

**還沒做完 / 下一步：**
- 規格（`scoring-design.md` 十二、`system-flow.md`、`api-teacher.md`）的修改在文件 PR，等亭慧、芷琳確認。
- 建議產生失敗時（`status = failed`）要能讓老師略過，接後端時再做。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（改善建議：回合之間可以排定提示條）

**做了什麼：**
- 提示條待送清單（`Arena.jsx`）：回合之間（投票、評分、等下一回合）原本「送出」按鈕不能按、只在最下面寫原因，容易以為壞掉。
  改成按鈕直接顯示「**下一回合開始時送出**」，按了該則標示「✓ 已排定」（可以取消），也可以「全部排定」；
  老師按「開始第 N 回合」時，已排定的提示條自動送出。回合進行中照舊是「送出這則」「全部送出」。
- 最後一回合結束後沒有下一回合，不能送也不能排定；暫停中不能送，下方會寫原因。

**為什麼：**
- 老師在回合之間看完建議就想處理好提示條，不用等回合開始後再打開視窗送一次。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：第 1 回合結束 → 帶入兩則（一則全班、一則 C 隊）＋ 一則空白 → 排定一則、再「全部排定」（空白那則不會被排定）→
  開始第 2 回合 → 即時動態出現兩則提示條（全班、C 隊），清單只剩空白那則。

**還沒做完 / 下一步：**
- 無。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（改善建議：一次送多則提示條、每則可選多個隊伍）

**做了什麼：**
- 監控台的改善建議視窗（`Arena.jsx`）：原本的單一「提示條編輯框」改成「**提示條待送清單**」：
  - 「帶入提示條」會把建議加進清單（已帶入的會顯示「已帶入」），也可以「＋ 新增一則」自己寫。
  - 每一則各自修改文字、各自選送給「全班」或**多個隊伍**（例如 B 隊＋D 隊），可以刪掉。
  - 可以「送出這則」，或「全部送出」一次送出所有寫好的；沒寫文字或沒選隊伍的不會送出，會留在清單。
  - 回合之間不能送，清單會保留到下一回合開始。
- `RoundSuggestion.jsx`：新增 `addedHints`，已帶入的建議提示條按鈕顯示「已帶入」。

**為什麼：**
- 老師常常要同時提醒好幾隊、送好幾則，原本一次只能送一則給一隊或全班。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：第 1 回合結束 → 建議視窗帶入兩則、新增一則空白 → 第一則選 B 隊＋D 隊、第二則全班 →
  回合之間「全部送出」不能按 → 開始第 2 回合後全部送出 → 即時動態出現兩筆（B 隊、D 隊／全班），空白那則留在清單。

**還沒做完 / 下一步：**
- 無。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（監控台：拿掉「結束倒數」，新增「結束投票」）

**做了什麼：**
- 拿掉上一則加的「結束倒數」：倒數開始後會一直跑到時間到，或老師按「結束第 N 回合」。「開始倒數」保留。
- 投票時間的提示列新增「**結束投票**」按鈕：投票時間還沒到也可以提早結束（會先確認），直接進入評分。

**為什麼：**
- 苡瑄決定先不需要「結束倒數」；投票大家都投完時，老師要能提早結束，不用等滿一分鐘。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：開始倒數後沒有「結束倒數」按鈕 → 結束第 1 回合進入投票 → 按「結束投票」並確認 → 直接進入 AI 評分。

**還沒做完 / 下一步：**
- 文件 PR（`syuan-docs-countdown`）同步拿掉結束倒數、補上結束投票。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（監控台：老師控制每回合的倒數）

**做了什麼：**
- 監控台（`Arena.jsx`）：每回合開始時倒數**不會自動開始**，時鐘顯示「倒數還沒開始」，老師按「開始倒數」才開始計時。
- 新增「結束倒數」：停止計時，但回合不結束，學生可以繼續作答、不限時；之後可以再按「開始倒數」從剩下的時間繼續，
  或按「結束第 N 回合」進入投票。跟「暫停」不同（暫停時學生不能送出訊息）。
- 按鈕放在時鐘旁（跟 +1、+5 一起）；回合上方提示目前的倒數狀態；開始／結束倒數會寫進即時動態。

**為什麼：**
- 每回合要不要開始倒數應該由老師決定，而不是一開始回合就馬上倒數。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：發起競賽 → 時間停在 20:00 → 開始倒數（開始減少）→ 結束倒數（停在剩下的時間、回合沒有結束）→
  再開始倒數（從剩下的時間繼續）→ 暫停／恢復照常。

**還沒做完 / 下一步：**
- `docs/system-flow.md`、`docs/api-teacher.md` 的對應修改另開文件 PR（會影響學生端畫面與競賽後端，要請芊穎、芷琳確認）。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（Issue #50：每回合 4D 改善建議、提早結束整場的排名）

**做了什麼：**
- 新增 `components/RoundSuggestion.jsx`：顯示一個回合的改善建議（全班狀況、跟上一回合比、各隊建議、需要關注的學生、
  建議提示條、「不確定」提醒），格式對齊 `docs/api-teacher.md` 5.7；監控台與結果頁共用。
- 監控台（`Arena.jsx`）：
  - 每回合 AI 評分完成後，改善建議進入「產生中」，不擋住「開始下一回合」；完成後自動跳出建議視窗。
  - 新增「改善建議」卡片，可以隨時回看已產生的各回合建議；最後一回合顯示「整場 4D 總結」。
  - 建議提示條可以「帶入提示條」到編輯框，修改後選擇送給全班或某一隊；回合之間不能送，文字會保留到下一回合開始。
  - 提早「結束整場並評分」會先提示只計已完成評分的回合，並把回合數交給結果頁。
- 結果頁（`Results.jsx`）：
  - 拿掉「賽後亮點」「下堂課建議」，改成「各回合改善建議」（可切換回合，最後一回合是整場總結）。
  - 提早結束時只用已完成評分的回合計算兩個排名，名次區顯示提示；一個回合都沒評分就顯示「沒有完成評分的回合」。
- `data.js`：`RESULT_HIGHLIGHTS` 改成 `roundSuggestion(round, total)` 假資料；刪掉不再使用的賽後亮點／下堂課建議 CSS。

**為什麼：**
- Issue #50：對齊 `docs/scoring-design.md` 第七節（提早結束的排名）、第十二節（給老師的改善建議，指導教授的修改建議）。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：結束第 1 回合 → 投票、評分後顯示「改善建議產生中」且可以開始第 2 回合 → 建議自動跳出 →
  帶入提示條（回合之間不能送）→ 開始第 2 回合後送給 C 隊 → 第 2 回合中提早結束整場（提示只計第 1 回合）→
  結果頁分數只用第 1 回合、名次區有提早結束提示、「各回合改善建議」可以回看 → 一開始就結束整場會顯示沒有可排名的回合。

**還沒做完 / 下一步：**
- 建議的資料格式、產生時機、提早結束的排名計算，要跟競賽後端（芷琳）確認。
- Issue #49 題庫欄位（等芷琳確認）。
### 2026-10-17 · 芊穎（學生端）＋ Claude Code（學生端個人資料＋設定轉成 React，第二階段）

**做了什麼：**
- 接續第一階段（首頁＋練習作答頁），這次把「個人資料」「設定」兩個畫面轉成 React：
  新增 `frontend/src/pages/student/screens/{Profile,Settings}.jsx`、共用的
  `components/Switch.jsx`（開關元件），並把這兩個畫面從 `PLACEHOLDER_TITLES` 移出來，
  改成真正渲染。
- 個人資料：大頭貼／基本資料卡、個人簡介（瀏覽/編輯模式切換、存檔會檢查不當字詞）、
  公開設定（6 個開關，決定「學生詳情」能看到哪些資訊，供下一階段課程相關畫面使用）、
  4D 能力總覽（雷達長條圖＋教學面/競賽面細分表，demo 固定數值）、教學面練習紀錄
  （改成讀真正的練習狀態 `practiceState`，而不是原型裡另外寫死的假資料——所以這裡會
  照實顯示目前練習題頁面實際完成/進行中的狀態）、競賽面表現紀錄（demo 固定表格）。
- 設定：帳號設定（顯示名稱／Email 可編輯存檔，存檔會檢查空值跟不當字詞）、通知設定與
  隱私設定（原型本來就沒接任何邏輯的純展示開關，這次照樣只做展示）、顯示設定的深色模式
  開關是真的有作用的。
- 把「目前登入的我是誰」（顯示名稱、Email、個人簡介、公開設定、深色模式）這幾個狀態從個
  別畫面拉到 `StudentApp.jsx` 這一層管理，這樣設定頁改顯示名稱，側邊欄／頂部導覽／個人資
  料頁才會同步更新（跟原型用全域變數＋直接操作多個 DOM 節點的效果一樣）。
- 深色模式改成只套用在學生端自己的 `.stu-root[data-theme="dark"]` 子樹，不去動全站共用
  的 `:root`，所以不會影響教師端或還沒套用深色模式的其他頁面。

**為什麼：**
- 接續第一階段的分階段轉換計畫；這兩個畫面在 Topbar 上本來就有入口（大頭貼捷徑／設定齒
  輪），卡在佔位畫面的話整個殼看起來還是半成品，所以列為第二批優先轉換。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」切換過去，點右上角
  大頭貼或齒輪圖示進入個人資料／設定。
- 已用 Playwright 驗證：個人簡介編輯存檔含不當字詞會擋下並顯示提示、存檔成功會跳 toast；
  教學面練習紀錄正確顯示 3 筆真實練習狀態（1 筆進行中、2 筆已完成，對應第一階段 demo 種
  子資料）且可展開看各回合紀錄；公開設定開關可正常切換；設定頁改顯示名稱存檔後側邊欄／
  頂部導覽同步更新、空白名稱會被擋下；深色模式開關切換後 `.stu-root` 正確套用
  `data-theme="dark"`，且所有文字在深色背景下都讀得到（過程中抓到一個 CSS 繼承的坑：
  子元素沒有自己寫 `color: var(--ink)` 的話會卡住繼承到 `body` 算好的淺色模式顏色，不會
  跟著 `.stu-root` 這層覆蓋的 `--ink` 變數重新套用，所以補上 `.stu-root { color:
  var(--ink); }` 讓繼承鏈從這裡重新開始）。
- 主控台沒有新增的程式錯誤。
- 已更新 `docs/CHANGELOG.md`。

**還沒做完 / 下一步：**
- 其餘畫面（我的課程、課程/學生/教師詳情、競賽紀錄、賽場、競賽結果）仍待後續階段轉換，
  目前還停在 `Placeholder.jsx`。
- 「學生詳情」轉換時會用到這次新增的「公開設定」開關狀態，屆時要接上。
- 通知設定／隱私設定的開關目前跟原型一樣只是展示用，沒有接任何實際邏輯（原型本來就沒接）。

### 2026-10-17 · 芊穎（學生端）＋ Claude Code（學生端首頁＋練習作答頁轉成 React，第一階段）

**做了什麼：**
- 學生端開始分階段從 `frontend/src/prototypes/學生端/` 靜態原型轉成正式的 React 元件，
  這次先轉「首頁」與「練習作答頁（Dojo）」兩個畫面，架構仿照 `frontend/src/pages/teacher/`
  （`StudentApp.jsx` 當殼、`components/` 放 Sidebar／Topbar、`screens/` 放各畫面、`data.js`
  放題庫與評分邏輯）。
- 新增 `frontend/src/pages/student/{StudentApp.jsx, data.js, icons.jsx, student.css,
  components/{Sidebar,Topbar}.jsx, screens/{Home,Dojo,Placeholder}.jsx}`，完整搬過練習題
  的回合制邏輯：回合1診斷（無提示、無即時偵測）、回合2+學習（階梯提示、即時行為標籤、
  AI判斷可提交提示條）、最多3回合後導向下一題、回合結果可收合且記住使用者手動展開/收合的
  狀態、「要提示後未完成」的回合顯示佔位文字、回合對話紀錄下載。
- 其餘還沒轉換的畫面（我的課程／競賽紀錄／個人資料／設定／賽場等）先用 `Placeholder.jsx`
  頂著，不會讓導覽卡住，之後會依原型陸續轉換。
- 新 CSS（`student.css`）的 class 名稱全部加上 `stu-` 前綴、新變數只定義在 `.stu-root`
  （不碰 `:root`），顏色沿用 `frontend/src/style.css` 既有的共用變數，避免跟 `teacher.css`
  互相覆蓋（先用 `comm` 比對過兩份原型 CSS，發現 28 個同名 class，所以這次改用不會撞名的
  命名方式，而不是直接搬原型的 `style.css`）。
- 更新共用檔案 `frontend/src/App.jsx`：把舊的、內容過時的 `StudentHome.jsx`（單畫面 demo
  stub，跟目前原型完全不符）換成新的 `StudentApp`，並刪除 `StudentHome.jsx`／`StudentHome.css`。

**為什麼：**
- 學生端目前只有一份過時的 React stub，實際畫面都還停在靜態原型，跟教師端（已經是完整
  React app）進度差很多，需要開始轉換；畫面範圍大，所以先從首頁＋練習作答頁開始，其他畫面
  之後再分批轉換、分批測試。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，首頁點「學生端 demo」切換過去。
- 用 Playwright 跑過：簡單難度完成2題後中等難度解鎖、困難難度維持鎖定；回合1「要提示」會
  結束回合且不計分（顯示佔位文字）、回合2+送出訊息會出現即時行為標籤且本回合觀察到的行為
  面板同步更新；提交後聊天室出現半透明遮罩但「再來一回合」等按鈕仍可點擊；回合3提交後按鈕
  變成「前往下一題」並正確跳到下一題；「什麼是這個？」指標說明彈窗、對話重試、提示階梯逐級
  解鎖都正常運作。

**還沒做完 / 下一步：**
- 其餘畫面（我的課程、課程/學生/教師詳情、競賽紀錄、個人資料、設定、賽場、競賽結果）尚未
  轉換，仍在 `Placeholder.jsx` 階段，之後會依分階段計畫陸續轉換。
- `App.jsx` 這次的改動屬於共用檔案，需要請看過這塊的組員 review 過才能 merge（只是把
  `StudentHome` 換成 `StudentApp`，教師端完全沒動）。
- 深色模式尚未套用到新的學生端 React 畫面（設定畫面還沒轉換，目前沒有入口可以切換），
  等設定畫面轉換時一併補上。
### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（文件：回合之間可以排定提示條）

**做了什麼：**
- `docs/system-flow.md`（教師端「一回合結束」）：補上回合之間可以先排定提示條，老師按「開始第 N 回合」時自動送出。

**為什麼：**
- 教師端畫面已在 `syuan` 分支實作，流程文件同步。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，無程式碼。

**還沒做完 / 下一步：**
- 請芷琳確認：排定的提示條在 `rounds/next` 之後由前端依序呼叫 `POST …/hints` 送出，後端不用另外處理。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（文件：確認此隊分數、確認評分的啟用條件）

**做了什麼：**
- `docs/system-flow.md`（教師端老師評分畫面）：每隊調整完按「確認此隊分數」才記錄；「確認評分」要至少一隊已確認、
  且有調整才能按，否則只能「跳過評分」。
- `docs/api-teacher.md` 6.1、6.4：「確認此隊分數」對應 `PUT …/teacher-review`；`POST …/results/confirm` 在沒有任何
  一隊已記錄的調整時回 422。

**為什麼：**
- 老師要知道調整有沒有被記錄，也避免沒調整任何一隊卻按「確認評分」。教師端畫面已在 `syuan-scoring-rankings` 分支實作。
### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（文件：老師控制每回合的倒數、提早結束投票）

**做了什麼：**
- `docs/system-flow.md`：每回合倒數不會自動開始，老師按「開始倒數」才計時；投票時老師可以按「結束投票」提早進入評分；
  學生端「案例揭露」補上倒數由老師開始（學生端畫面待芊穎確認）。
- `docs/api-teacher.md`：`clock` 新增 `countdown`（`idle｜running`）；新增 `POST …/rounds/countdown/start`（開始倒數）、
  `POST …/rounds/voting/end`（結束投票）；`start`、`rounds/next` 改成倒數不自動開始；`clock.changed` 推播帶 `countdown`。

**為什麼：**
- 每回合要不要開始倒數應該由老師決定；投票大家都投完時，老師要能提早結束。教師端畫面已在 `syuan-countdown-control` 分支實作。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，無程式碼。

**還沒做完 / 下一步：**
- 請競賽後端（芷琳）確認 `confirm` 的 422 檢查。
- 請芷琳確認兩支新 API 與 `countdown` 狀態；請芊穎確認學生端「倒數還沒開始」的畫面，以及投票被提早結束時的顯示。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（評分明細：兩個最終分數的排版）

**做了什麼：**
- 評分明細右上角的兩個最終分數中間加上「/」，「解方」「4D」標籤改成置中在各自分數上方；
  標題、標籤、分數、下方「全部展開」之間加大間距（`ResultsGrading.jsx`、`teacher.css`）。

**為什麼：**
- 兩個分數連在一起不好分辨，元素之間也太擠。

**怎麼跑起來 / 怎麼驗證：**
- 進入任一隊的評分明細，右上角顯示「解方分數 / 4D 分數」，各元素之間有間距。
### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（評分與總覽：按鈕移出標題框）

**做了什麼：**
- `Results.jsx`：「跳過評分」「確認評分」「回首頁」三個按鈕從上方標題框裡移出來，在框框下方自成一列（靠右），
  「確認評分」不能按的原因提示放在按鈕左邊同一行。

**為什麼：**
- 按鈕和提示擠在標題框右下角，排版看起來奇怪。

**怎麼跑起來 / 怎麼驗證：**
- 結束競賽進入評分與總覽，確認標題框只剩標題與三個步驟，按鈕列在框框下方。

**還沒做完 / 下一步：**
- 無。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（評分作業：每隊「確認此隊分數」、確認評分的啟用條件）

**做了什麼：**
- 評分作業每一隊的「老師評分」區塊新增 **「確認此隊分數」** 按鈕：加減分、評語都是草稿，按了才記錄
  （對應 `PUT …/teacher-review`）；旁邊顯示「✓ 已記錄（時間）」或「有還沒確認的變更」，隊伍卡片也顯示是否已確認。
- **「確認評分」** 改成要至少一隊已確認、且有調整（加減分或寫評語）才能按；還有隊伍改了但沒確認時也不能按，
  上方會寫出是哪幾隊。都沒有調整時只能按「跳過評分」。
- 假資料的老師評語改成一開始是空的（老師自己寫的，不是 AI 產生的）。
- `scoring.js` 新增 `reviewOf`、`sameReview`、`reviewHasChange`。

**為什麼：**
- 老師不知道調整有沒有被系統記錄；也避免沒調整任何一隊卻按「確認評分」。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 瀏覽器實際操作：一開始「確認評分」不能按 → A 隊 +1（未確認，不能按、提示 A 隊）→ 按「確認此隊分數」（可以按）→
  再改（又不能按）→ 改回原本（可以按）→ 隊伍卡片顯示「✓ 已確認」。

**還沒做完 / 下一步：**
- `docs/system-flow.md`、`docs/api-teacher.md` 的對應規則另開文件 PR，請芷琳確認後端 `confirm` 也要檢查。

### 2026-10-17 · 苡瑄（教師端）＋ Claude Code（評分新公式、解方與 4D 分開排名）

**做了什麼：**
- `scoring.js`：
  - 解方分數改成新公式：A 基本要求變門檻（缺一項扣 10）；B 涵蓋面向 90 分、只算超出基準答案的部分
    （每個面向 max(0, 涵蓋 − 基準)，基準已是 2 的面向不列入）；總分 ＝ B ＋ C − A 缺項 − D。
  - 解方排名、4D 排名分開算（`rankTeams(teams, kind)`），不相加；老師調整也分成 `solutionAdjustment`、`fourDAdjustment`（各 ±10）。
  - 新增 `fourDLevels()`：4D 三個層級（全班平均、組平均、個人），全班平均以學生個人為單位計算。
  - AI 標記分成解方類（含 A 基本要求缺項）與 4D 類。
- `data.js`：每個官方面向加上假的基準等級（`OFFICIAL_BASELINE`）；拿掉 `adjustment`、`adjustReason`；
  過往競賽紀錄改存兩個排名的前三名（`solutionRanks`、`fourDRanks`）。
- 評分作業（`ResultsGrading.jsx`）：
  - 標題顯示兩個最終分數。
  - 老師評分改成兩個加減分（可以只調一個），評語只留一個「老師評語（選填）」。
  - 解方明細：A 顯示通過／−10；B 每個面向標示基準等級、得分，以及「基本提問就有／超出基本提問」。
  - 4D 新增三個層級比較表（組平均旁顯示跟全班的差距）。
- 總覽（`Results.jsx`、`Podium.jsx`）：兩個頒獎台一起揭曉；最終排名改成兩張表；KPI 改成解方平均、4D 平均。
- 課程「過往競賽紀錄」（`CourseDetail.jsx`）：點開顯示兩個排名的前三名。

**為什麼：**
- 對齊 `docs/scoring-design.md` 第三、四、七、八節（PR #45、#46，指導教授回饋），以及 `docs/api-teacher.md` 第 6 節。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 用 Node 跑規格的動物表演例子：甲隊 B ＝ 15、乙隊 B ＝ 90，與規格一致。
- 瀏覽器實際操作：結束競賽 → 評分作業（兩個分數、兩個加減分、基準標示、4D 三層級）→ 解方 +2、4D −1 →
  確認評分 → 兩個頒獎台與兩張排名表 → 課程過往競賽紀錄顯示兩個排名。

**還沒做完 / 下一步：**
- Issue #50：賽後亮點／下堂課建議改成每回合 4D 改善建議、提早結束整場只計已評分回合（下一個 PR）。
- Issue #49：題庫欄位與基準答案的顯示（等芷琳確認欄位）。
- 賽後知識地圖還沒有「基本答案」標註（第十一節）。

### 2026-10-17 · Claude Code（協助 PM／AI 邏輯負責人亭慧，PR #22 對齊 10/15～10/16 新規則）
**做了什麼：**
- 把最新的 `main` 合併進 `syuan-flow-docs`（PR #22），解掉 `CHANGELOG.md` 衝突（兩邊紀錄都保留）。
- `docs/system-flow.md`：
  - 刪掉跟 `main` 重複的句子（提交、即時知識地圖、繳交情況、互評、公布前三名）。
  - 回合推進補上「改善建議」一步；提早結束整場改成已定案（只計已完成評分的回合）；按鈕統一叫「結束第 N 回合」（跟教師端畫面一致）。
  - 老師評分畫面改成解方、4D 分開各 ±10；標記分成解方類（含 A 基本要求缺項）與 4D 類；4D 三個層級；可回看各回合改善建議。
  - 題庫管理補上題庫欄位、不設幻覺陷阱、自動產生基準答案。
- `docs/api-teacher.md`：
  - 3.1 題庫欄位改成 `issue`、`background`、`task`、`stakeholders`、`facets`、`baseline`；刪掉 `hallucinationTrap`；新增重新產生基準答案的 API。
  - 5.x：`phase` 加上 `suggesting`；結束整場的排名規則；知識地圖提交結果的 `basic` 標註；新增 5.7「本回合改善建議」。
  - 6.x：新公式（A 門檻、B 90 分超出基準、兩個排名）；`results`、`ranking`、單隊明細、`teacher-review` 改成解方／4D 兩組分數與調整值；新增 4D 三層級 API；6.6 賽後亮點取消。
  - 7～9：推播事件、畫面對照、待討論清單同步。
- `docs/scoring-design.md`：按鈕名稱改成「結束第 N 回合」。

**為什麼：**
- PR #22 寫在 10/15 新規則之前，加上跟 `main` 衝突、重複內容沒清掉；亭慧決定直接照新規則修改，不再請苡瑄改。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，無程式碼。

**還沒做完 / 下一步：**
- `api-teacher.md` 的欄位名稱（題庫、兩個調整值）仍要跟競賽後端（芷琳）確認（Issue #49）。
- 教師端程式（`scoring.js`、`Results.jsx` 等）照 Issue #49、#50 修改。

### 2026-10-16 · Claude Code（協助 AI 邏輯負責人亭慧，題庫欄位、4D 改善建議、結束整場排名）
**做了什麼：**
- `docs/scoring-design.md`：
  - 第二節新增「題庫欄位（AI 需要的部分）」：議題、背景、任務、利害關係人、主要面向、基準答案；**不設幻覺陷阱欄位**。
  - 第七節：老師提早「結束整場」時，排名只用已完成評分的回合平均。
  - 第十二節：改善建議改成以**學生使用 4D 的狀況**為主，取代教師端結果頁的「賽後亮點」「下堂課建議」。
- `docs/system-flow.md`：教師端「競賽結束」補上提早結束的排名規則。

**為什麼：**
- 亭慧決定題庫欄位、結束整場排名；改善建議聚焦 4D 是指導教授的修改建議。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，無程式碼。

**還沒做完 / 下一步：**
- 教師端（苡瑄）照 Issue #49、#50 修改題庫欄位、結果頁（欄位要跟芷琳確認）。

### 2026-10-13 · 苡瑄（教師端）＋ Claude Code

**做了什麼：**（回應亭慧在 PR #22 的 review）
- `docs/api-teacher.md`：
  - 競賽中不做即時評分：拿掉監控台的 `aiScore`、每則訊息 `score`、`classFourD`、即時幻覺（`halluc` 事件、
    hallucination 旗標、幻覺警示卡、隊伍詳情的 `hallucination`）；`point` 事件改成 `newDim`（新面向出現，不代表加分）。
  - 即時知識地圖改由**面向偵測 AI** 產生（每隊每 1～2 分鐘），覆蓋率由後端計算。
  - 隊伍詳情的 `solution`（AI 整合）改成 `finalAnswer`（投票選出的組員個人結果）。
  - 4D 評語改放在每位組員底下（`fourD.members[].comments`）。
  - 老師評語改為選填：拿掉「理由必填」、`confirm` 的 422 檢查、`adjustReasonMissing`。
  - 每隊加上 `submittedCount`／`memberCount`（繳交情況）；寫明 `D1`～`D4` 對應。
  - 題庫欄位、賽後亮點標「待 AI 邏輯確認」；賽後知識地圖補上「各回合取最高」「未確認的新面向不列入」。
  - 第 9 節刪掉已定案的項目；第 8 節對照表改成第 6 節實際的 API。
- `docs/system-flow.md`：老師評語選填；監控台補上繳交情況、即時知識地圖、競賽中不做即時評分；
  學生端補上「提交」與看得到即時知識地圖；「結束整場」跳過回合的計分標為待確認。

**為什麼：**
- 對齊 `docs/scoring-design.md` 第八節（PR #23 評語選填）與 PR #18 第十一節（集體知識地圖）。

**怎麼跑起來 / 怎麼驗證：**
- 純文件改動，對照 PR #22 的 review 留言逐項檢查。

**還沒做完 / 下一步：**
- 教師端前端（`scoring.js`、`Results.jsx`、`ResultsGrading.jsx`、監控台）還是「理由必填」、即時 AI 分數與幻覺，
  之後另開教師端 PR 跟著改。
- 題庫欄位、提早結束整場的計分、賽後亮點，等亭慧與芷琳確認。
### 2026-10-13 · 苡瑄（教師端）＋ Claude Code（前端跟上 PR #22 review）

**做了什麼：**
- **評分作業**：老師加減分的說明與評語都改為選填，拿掉「缺理由不能確認評分」的檢查（`scoring.js` 刪掉
  `adjustmentMissingReason`）；「跳過評分」同時清掉評語。
- **4D 評語改成每位組員各一份**：假資料依每位組員的分數產生評語（`round.memberFourDComments`），
  評分明細的「4D 能力」可以切換組員查看。
- **賽後集體知識地圖**：每隊每個面向改取各回合中最高的涵蓋程度；只列評分 AI 確認的新面向。
- **監控台（競賽中不做即時評分）**：
  - 拿掉 AI 即時分數、班級 4D 與幻覺卡片、幻覺警示卡、幻覺相關提醒與即時動態。
  - 新增各隊「已提交 N / M 人」與「繳交情況」卡片。
  - 即時動態的「新面向 +1」改成「談到某面向／可能的新面向」，不代表加分。
  - 覆蓋率改由即時知識地圖計算（`teamCoverage()`），跟地圖一致；補了幾筆假地圖資料讓各隊覆蓋率有差異。
- **隊伍詳情**：「AI 解方」改成「最終回答」（投票選出的組員個人結果，投票前顯示尚未完成），
  「解方面向」改成來自即時知識地圖的「已談到的面向」；拿掉 AI 即時評分與幻覺提示。
- **設定**：拿掉「幻覺命中通知」。順手刪掉不再使用的 CSS。

**為什麼：**
- 對齊 PR #22 review 修改後的 `docs/api-teacher.md`、`docs/system-flow.md`，以及 `docs/scoring-design.md`
  第八節（評語選填）與第十一節（集體知識地圖）。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過。
- 在瀏覽器實際操作：發起競賽 → 監控台（已提交人數、繳交情況、覆蓋率）→ 隊伍詳情（最終回答、已談到的面向）→
  結束並評分 → 加分不寫說明也能按「確認評分」、4D 評語可切換組員 → 賽後知識地圖正常顯示。

**還沒做完 / 下一步：**
- 賽後亮點（`RESULT_HIGHLIGHTS`）的挑選標準待 AI 邏輯確認，畫面先維持原樣。
- 隊伍詳情的「已談到的面向」目前讀的是初始假地圖，還沒跟監控台中即時長出的分支同步（接後端後由 API 提供）。

### 2026-10-15 · 苡瑄（教師端）＋ Claude Code

**做了什麼：**
- 教師端音效新增「笑聲」風格（設定 → 介面效果 → 音效風格）。音檔放在
  `frontend/src/pages/teacher/assets/sounds/laugh.m4a`（約 3 秒，笑聲在 0.85～2.45 秒，共四聲「哈」）。
- `sound.js`：點擊播一聲「哈」（音高隨機一點點）、成功播兩聲、刪除播一聲低沉的、切換播一聲高音、解鎖播整段笑聲。

**為什麼：**
- 增加一個音效選項，讓課堂氣氛輕鬆一點。

**怎麼跑起來 / 怎麼驗證：**
- `npm run build` 通過；設定頁的音效風格出現「笑聲」，選了會試聽並記住選擇，瀏覽器能正常解碼音檔。

**還沒做完 / 下一步：**
- 無。

### 2026-10-15 · 苡瑄（教師端）＋ Claude Code

**做了什麼：**
- 教師端側邊欄改成固定在畫面左邊（`teacher.css` 的 `.sidebar` 改用 `position: sticky`、高度等於畫面高度），
  捲動右邊主畫面時側邊欄不再跟著移動；側邊欄內容比畫面高時，可以在側邊欄裡自己捲。

**為什麼：**
- 頁面很長時（例如學生名單），往下捲就看不到側邊欄，要切換頁面得先捲回最上面。

**怎麼跑起來 / 怎麼驗證：**
- 開教師端 → 課程 → 學生名單，捲到最底，側邊欄仍固定在左邊；收合／展開側邊欄正常。
### 2026-10-15 · Claude Code（協助 AI 邏輯負責人亭慧，競賽每回合給老師的改善建議）
**做了什麼：**
- `docs/scoring-design.md` 新增第十二節「給老師的改善建議」：每回合評分完成後，由**競賽評分 AI 另外呼叫一次**
  （不新增角色），輸入全班評分結果，輸出全班狀況、各隊建議、需要關注的學生、建議提示條（引導性問題，不洩漏答案）、
  跟上一回合比較；只有老師看得到、不影響分數；最後一回合改成整場總結。
- 第一、七節同步：4D 評分改成每回合結束後執行（建議需要用到）。
- `docs/system-flow.md`：教師端一回合結束後多了「看本回合改善建議」。
- `docs/ai-roles.md`、`docs/ai-api-setup.md`、`docs/architecture.md`：評分引擎補上這個用途。

**為什麼：**
- 指導教授希望每回合結束後，AI 能針對學生狀況給老師改善意見，讓老師下一回合知道要提醒什麼。
- 交給評分 AI：建議要依據評分結果，這些資料都在評分引擎，不用重讀對話，也不用多一個角色。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，無程式碼。

**還沒做完 / 下一步：**
- 教師端（苡瑄）：監控台在回合之間顯示「本回合改善建議」，建議提示條可一鍵帶入提示條編輯框；結果頁可回看各回合建議。
- 競賽後端（芷琳）：每回合全班評分完成後觸發這次呼叫；4D 評分改成每回合結束後執行。
- 「賽後亮點與下堂課建議」的待決事項，可以考慮跟最後一回合的總結合併。

### 2026-10-15 · Claude Code（協助 AI 邏輯負責人亭慧，解方與 4D 分開排名）
**做了什麼：**
- `docs/scoring-design.md`：
  - 第七節排名：刪掉「每回合小組分數＝解方＋4D（滿分 200）」，改成**解方排名**與 **4D 排名**分開計算（各自取回合平均），
    不設綜合排名；兩個排名各自公布前三名。
  - 第八節老師評分：解方與 4D **分開調整，各 ±10**（可只調一個）；參考資訊分成解方、4D 兩類；跳過評分＝兩邊都 0。
  - 第四節：老師看得到 4D 分數的**全班平均、組平均、個人**三個層級（總分＋四個維度）；學生只看自己和自己組的。
  - 第一節流程摘要同步。
- `docs/system-flow.md`：學生端、教師端「競賽結束」改成兩個排名；教師端補上 4D 三個層級與分開加減分。

**為什麼：**
- 指導教授回饋：4D 分數跟解方分數要分開排名。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，無程式碼。

**還沒做完 / 下一步：**
- 教師端（苡瑄）：`scoring.js`、`data.js`、`components/ResultsGrading.jsx`、`screens/Results.jsx` 目前用 200 分總分算單一排名，
  要改成兩個排名（名次揭曉、頒獎台、老師調整欄位各兩套），並加上 4D 全班平均／組平均／個人分數的檢視。
- 競賽後端（芷琳）：排名計算與資料表改存兩組分數與兩個老師調整值。
- 學生端（芊穎）：競賽結果頁顯示兩個名次。

### 2026-10-15 · Claude Code（協助 AI 邏輯負責人亭慧，競賽解方評分加入基準答案過濾）
**做了什麼：**
- `docs/scoring-design.md`：
  - 第二節新增「基準答案」：出題時用競賽回答 AI 只送基本提問（議題、背景、任務原文）跑 3 次，評分 AI 評出各面向的
    基準等級（3 次取最高）與基準新面向，存進題庫；所有面向基準都是 2 的題目不能發布。
  - 第三節解方評分：A 基本要求改成**門檻**（不給分，缺一項扣 10）；B 涵蓋面向改成 **90 分**，只計超出基準等級的部分
    （公式與動物表演例子見內文）；C 新面向排除基準新面向；總分 = B + C − A 缺項扣分 − D，仍是 0～100。
  - 第六、七、十一節：輸出內容、評分時機、知識地圖同步更新；學生提交後結果摘要上即時知識地圖（類似 Slido），
    只到基準程度的面向標註「基本答案」。
- `docs/system-flow.md`：競賽學生端「提交」後上地圖；教師端題庫來源補上自動產生基準答案。
- `docs/ai-roles.md`、`docs/ai-api-setup.md`：補上競賽回答／評分／面向偵測 AI 的新用途；移除 ai-roles 中「第九～十一節在 PR #18」的過時說明。

**為什麼：**
- 指導教授回饋：不用任何 4D 技巧就能問出的答案，評分時要過濾，分數應該反映學生用技巧多問出來的內容。
- 4D 評分不用改：沒有技巧的提問，4D 本來就會低分。

**怎麼跑起來 / 怎麼驗證：**
- 純文件修改，無程式碼。

**還沒做完 / 下一步：**
- 教師端（苡瑄）：`frontend/src/pages/teacher/scoring.js`、`components/ResultsGrading.jsx` 目前仍是 A 20＋B 70，要改成新公式；
  題庫要能顯示／重新產生基準答案；評分頁每個面向標示「基本提問就有／超出基本提問」。
- 競賽後端（芷琳）：題目建立時產生基準答案、B 新公式、提交時觸發面向偵測。
- 題庫欄位要新增基準答案（跟題庫欄位對齊的待決事項一起處理）。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，操作按鈕移進對話框下方）

**做了什麼：**
- 把「重開」「要提示」「提交成果」這三個操作按鈕，從原本題目簡介框框跟對話框框「中間」的獨立一列，移到對話框框裡面、輸入框下方；因為少了中間那一整列，整個對話框框跟著往上貼齊題目簡介框框。
- 連帶把對話畫面裡原本的對話串／AI 建議提交條／輸入框／遮罩，包成一個新的 `.chat-conv` 容器；「回合已結束」的灰色遮罩現在只蓋住這個容器（對話串＋輸入框），不會蓋到下面新搬進來的三顆操作按鈕，確保回合結束時「再來一回合」「前往下一題」「查看提示」這些按鈕仍然點得到、不會被遮罩擋住。

**為什麼：**
- 學生端負責人想把三個操作按鈕移到對話框框裡面、打字框下方，讓整個對話框框可以往上移、更貼近題目簡介。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 三個按鈕確認在 `.chat-panel` 裡面、位置在輸入框下方；題目簡介框框跟對話框框現在是直接相鄰的兩個框框，中間沒有獨立的按鈕列。
  - 提交成果、回合結束、遮罩出現後，確認仍然可以正常點擊「再來一回合」按鈕（沒有被遮罩擋住），點擊後正確進入下一回合、遮罩消失。
  - 主控台沒有新增的程式錯誤。
- 純版面調整（HTML／CSS），沒有改到 `script.js`。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，修正上一則：整併的那一列要放進框框裡）

**做了什麼：**
- 上一則紀錄把「← 返回題目列表」、難度、回合、題目名稱整併成一列，但是放在題目簡介框框的外面、上面，負責人指正：應該是把這一列放進題目簡介那個框框裡面（當作框框的第一行），而不是移到框框外面。這次把 `.dojo-topbar` 從 `.panel` 外面搬進 `.panel` 裡面，變成框框的第一行，後面接著成果類型、情境說明；因為外面不再有獨立的一列，整個框框（以及底下的操作列、對話畫面等）跟著再往上貼齊。

**為什麼：**
- 上一則的整併方向做錯了，負責人指正：是要放進框框裡面，不是移出框框外面。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：確認 `.dojo-topbar` 現在是 `.panel` 的子元素（在框框裡面），且四個元素（返回按鈕、難度、回合、題目名稱）的位置都緊貼在框框最上方、由左到右順序正確。
- 純版面調整（HTML），沒有改到 `script.js`。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，作答頁頂部整併成一列）

**做了什麼：**
- 把原本分開的兩列——「← 返回題目列表」自己一列、難度／回合標籤跟題目簡介卡片一起一列——整併成同一列：由左到右依序是「← 返回題目列表」、難度標籤、回合標籤、題目名稱。拿掉了題目簡介卡片裡原本放難度／回合標籤的那一排（`.dojo-badges`），卡片直接從「成果類型」開始；少了一整排版面，底下所有框框（題目簡介卡片、回合結果、提示、對話畫面等）自然跟著往上平移。

**為什麼：**
- 學生端負責人想把「返回題目列表」移到難度標籤左邊、題目名移到回合數右邊，整合成一列，讓下面的內容可以往上平移、更快看到重點。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 「← 返回題目列表」、難度標籤、回合標籤、題目名稱四個元素確認都在同一列（y 座標幾乎相同），由左到右順序正確。
  - 原本放難度／回合標籤的 `.dojo-badges` 區塊已經不存在；題目簡介卡片第一個子元素正確變成「成果類型」。
  - 主控台沒有新增的程式錯誤。
- 純版面調整（HTML／CSS），沒有改到 `script.js`。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，練習題最多 3 回合、提示不會誤觸解鎖對話、遮罩調淺）

**做了什麼：**
1. **一題最多只能做 3 個回合**：第 3 回合提交成果後，原本的「再來一回合」按鈕改成「前往下一題」，點了直接跳到下一題（依簡單→中等→困難、同難度內原本的題目順序；沒有下一題或下一難度還沒解鎖就回題目列表）；對話畫面的遮罩文字也跟著改成「本題已結束，無法再對話，請前往下一題」。這是新增的業務規則，已同步更新 `docs/system-flow.md`「二、練習題」。
2. **修正：提交成果後、還沒按「再來一回合」前，按「要提示」／「要下一個提示」會誤解鎖對話的 bug**：原本操作列的提示按鈕，在「回合已結束、但還沒看過提示」這個狀態下，點擊會呼叫 `advanceRound()`，這個函式除了顯示提示，也會把回合推進、重設對話、解除輸入框鎖定——等於沒按「再來一回合」，對話畫面也會被意外解鎖。改成統一都呼叫只負責「顯示提示」的函式（不會動到回合狀態），不管是在回合進行中還是回合剛結束、還沒開下一回合，按提示鍵只會讓提示出現，對話畫面持續維持鎖定，要明確按「再來一回合」才會解鎖。
3. **遮罩的灰色調淺**：對話畫面上「本回合已結束…」的灰色遮罩，透明度從 0.4 調到 0.18，底下的對話內容更容易透出來看清楚。

**為什麼：**
- 學生端負責人想限制每題最多 3 回合，用完後導向下一題；測試時發現提交成果後點提示會意外解鎖對話，這是沒打算要的行為，需要修正；也覺得遮罩顏色太深，想要調淺一點。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 回合 1 直接提交（沒看過提示）後，點「查看提示」，確認回合數字沒有變化（還是回合 1）、對話輸入框依然是停用狀態、遮罩依然顯示；接著明確按「再來一回合」，才正確進入回合 2 並解鎖對話。
  - 連續完成 3 個回合（都用「提交成果」結束），確認第 3 回合提交後按鈕文字變成「前往下一題」、遮罩文字變成「本題已結束，無法再對話，請前往下一題」；點擊後正確換到下一題（同難度清單中的下一題）。
  - 遮罩的視覺效果確認變淺，底下對話內容清楚可讀。
  - 主控台沒有新增的程式錯誤。

**還沒做完 / 下一步：**
- 本次改動包含「練習題最多 3 回合」這條新的業務規則，更新了共用檔案 `docs/system-flow.md`，依 `CLAUDE.md` 規則需要請相關負責人（教學後端）review 過才能合併，不自行 merge。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，回合結果展開狀態不被洗掉、未完成回合顯示說明、對話結束加遮罩）

**做了什麼：**
1. **收合/展開的回合結果，不會因為按其他按鈕就被重置**：之前「回合結果」清單是每次畫面重繪（按重開、要下一個提示、再來一回合、提交成果等）都整個重新產生 HTML，規則固定是「最新一筆展開、其餘收合」，所以使用者手動收合某一筆之後，只要按其他按鈕觸發重繪，那一筆又會被重新展開回去。這次把每個回合項目「使用者自己選的展開/收合狀態」存進該題的練習狀態裡（`state.resultOpen`），重繪畫面時改成讀這份記錄，只有「第一次出現的新回合」才套用預設值（最新一筆展開），使用者已經手動調整過的，不管按什麼按鈕都維持原本選的狀態。
2. **回合 1 用「要提示」提早結束時，「回合結果」一樣要有回合 1 的可收合欄**：以前是等回合 2 提交後，才把回合 1（隱藏）跟回合 2 的結果「合併顯示」在同一個「查看回合 2 結果」項目裡；這次改成一進入回合 2（也就是回合 1 一结束），「回合結果」區塊就會先出現一個獨立的「查看回合 1 結果」項目，展開後顯示「由於回合 1 未完成即結束，因此無可查看的結果。」，不是真正的評分內容。等回合 2 提交後，會再多出一個各自獨立的「查看回合 2 結果」項目（顯示真正的評分結果），不會再跟回合 1 合併成一筆。
3. **回合已提交、還沒開下一回合時，對話畫面蓋上一層灰色遮罩**：提交成果、回合結束之後，如果還沒按「再來一回合」開新的回合，整個對話畫面（訊息串＋輸入框）會蓋上一層透明灰色遮罩，中間顯示「本回合已結束，無法再對話，請開啟下一回合」，比單純把輸入框變灰色停用更清楚地提示使用者現在為什麼不能繼續對話；按「再來一回合」開新回合後，遮罩會自動消失。

**為什麼：**
- 學生端負責人回報：手動收合的回合結果，按其他按鈕後又會被重新展開，體驗不好；回合 1 用提示提早結束時，也希望「回合結果」區能先有一個對應的可收合欄位，只是標明沒有結果可看，而不是完全不存在，等到回合 2 提交才突然冒出來；對話畫面在回合結束、還沒開下一回合時應該要有更明顯的視覺提示，而不是只有輸入框變灰色。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 回合 1 用「要提示」結束後，「回合結果」立刻出現「查看回合 1 結果」，展開後文字正確顯示「由於回合 1 未完成即結束，因此無可查看的結果。」；回合 2 提交後，變成兩個各自獨立的項目「查看回合 1 結果」「查看回合 2 結果」。
  - 手動收合回合 1 的項目後，依序按「提交成果」「再來一回合」等會觸發重繪畫面的按鈕，回合 1 的項目全程維持收合狀態，不會被自動重新展開；回合 2 的項目也比照測試，手動收合後維持收合。
  - 回合提交後、還沒按「再來一回合」前，對話畫面確認出現灰色遮罩與「本回合已結束，無法再對話，請開啟下一回合」文字，輸入框也確認是停用狀態；按「再來一回合」後遮罩正確消失。
  - 主控台沒有新增的程式錯誤。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，觀察行為一開始就在、拿掉結果區的觀察重點文字）

**做了什麼：**
1. **「本回合觀察到的行為」移到提示區上面，一開始就在，不用按按鈕**：在右欄的順序從「提示→本回合觀察到的行為」改成「本回合觀察到的行為→提示」；拿掉原本只有回合 2 以後（也就是按過「要提示」後）才會顯示這個區塊的限制，現在從回合 1 一開始就看得到這個卡片（顯示「還沒有觀察到行為，繼續跟 AI 對話看看。」的預設文字）。回合 1 本來就不做即時偵測的規則完全沒變——純粹是卡片本身不再被隱藏，不是提早開始偵測行為。
2. **拿掉回合結果區塊最下面「這一題會觀察：…」這種像提示的文字**：結果區塊（查看回合 N 結果，展開後的內容）原本最後都會附一段 `problem.observation` 文字，一樣的內容在之前已經從題目簡介卡片移除過，這次把它在結果區塊裡的那一份也拿掉；順手清掉程式裡因此不再用到的 `.trap-note` 樣式與對應的區域變數。

**為什麼：**
- 學生端負責人想讓「本回合觀察到的行為」一開始就常駐顯示在提示區上面，不用等按了什麼按鈕才出現；也想把結果區塊裡「這一題會觀察：…」這類提示性質的文字拿掉。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 剛進入一題（回合 1、還沒送出任何訊息）就能看到「本回合觀察到的行為」卡片在提示卡片上面，顯示預設的「還沒有觀察到…」文字。
  - 回合 1 送出訊息後，這個卡片確認仍然沒有任何行為標籤（即時偵測在回合 1 依然不會啟動，業務規則沒變）；進入回合 2 送出訊息後，才正常出現偵測到的行為標籤。
  - 提交回合後，查看該回合結果，確認內容裡已經沒有「這一題會觀察」這段文字；整個頁面也已經沒有 `.trap-note` 這個元素。
  - 主控台沒有新增的程式錯誤。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，回合結果改成右欄可收合清單＋回合對話紀錄下載）

**做了什麼：**
1. **回合結果移到右邊空白區，改成可收合/展開清單**：每個已經可以看的回合結果，變成一個項目，標題是「查看回合 N 結果」，點了才展開（最新一筆預設展開，其餘收合）；回合 1 用「要提示」結束、延後揭曉的規則維持不變——回合 1 跟回合 2 一起揭曉時，兩輪結果會放在同一個「查看回合 2 結果」項目裡，不會拆成兩個各自獨立卻矛盾的項目。拿掉結果區塊裡原本的「查看提示」「再來一回合」「回題目列表」三個按鈕：「查看提示」「再來一回合」本來就已經在上面的操作列（重開/要提示/提交成果，這顆按鈕回合結束後就會自己變成「再來一回合」）裡有一份一樣功能的按鈕，不用重複放兩次；「回題目列表」畫面最上面本來就有「← 返回題目列表」可以用。
   - 額外修正一個正確性問題：回合結果變成「換了新回合後還能回頭查看」的設計後，舊回合的「查看對話中的依據 →」連結原本會指到已經不在畫面上的訊息（因為換回合後對話框內容換掉了）；改成只有「目前畫面上顯示的那一輪」才會出現這個連結，其餘舊回合不會再出現點了也跳不過去的壞連結。
2. **回合結束後，把那一輪的對話存成檔案，放在右邊空白區讓使用者點擊瀏覽**：新增「回合對話紀錄」區塊，每個已結束的回合各一個項目（圖示＋「回合 N 對話紀錄」＋「下載」字樣），點擊會把那一輪完整的對話（你與 AI 的每一則訊息）打包成一個 `.txt` 檔案下載下來。

**為什麼：**
- 學生端負責人想把回合結果也移到右邊空白區，並且做成可收合/展開、可以回頭查看每一回合的清單，同時簡化掉跟上方操作列重複的按鈕；也想讓每回合的對話內容可以存成檔案方便之後瀏覽、留存。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 回合 1 用「要提示」結束時，右邊「回合結果」區塊還不會出現（延後揭曉規則不受影響）；回合 2 提交後才出現一個「查看回合 2 結果」項目，展開後同時看得到回合 1 跟回合 2 的結果。
  - 若回合 1、2 都直接「提交成果」結束（沒用提示），會出現兩個各自獨立的項目「查看回合 1 結果」「查看回合 2 結果」，最新一筆預設展開、手動點擊可以收合/展開舊的那筆。
  - 「查看對話中的依據 →」連結只出現在當下畫面對話框顯示的那個回合；換到新回合後，舊回合結果裡的這個連結就不會再出現。
  - 結果區塊裡確認沒有「查看提示」「再來一回合」「回題目列表」這三個按鈕；上方操作列的按鈕在回合結束後正確變成「再來一回合」。
  - 「回合對話紀錄」區塊：回合結束後正確新增一個項目，點擊會觸發瀏覽器下載，下載下來的 `.txt` 檔內容正確包含該回合的完整對話。
  - 主控台沒有新增的程式錯誤。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，觀察到的行為移到右欄、拿掉觀察重點提示文字、首頁按鈕顯示題目）

**做了什麼：**
1. **「本回合觀察到的行為」也移到右邊空白區**：跟上一則紀錄的「提示」一樣搬到右欄（新增 `.dojo-side` 容器包住兩者），平常是空的，進入回合 2 以後偵測到行為才會在右欄跳出來，不再佔用左邊主欄的版面。
2. **拿掉題目簡介卡片裡的「這一題會觀察：…」與「上一回合已記錄，本回合暫不顯示上一輪結果。」**：這兩段文字（`taskObservation`／`roundHintNote`）移除後，題目簡介卡片只留下難度／回合標籤、成果類型、情境說明，比較乾淨；回合結果裡原本就有的「這一題會觀察：…」說明（在提交後的回合結果區塊）不受影響，還是會顯示。連帶把只用來控制這段文字顯示與否的 `state.observationShown` 欄位整個拿掉（已經沒有地方會讀它）。
3. **首頁「接續上一次的練習」按鈕最右邊加上題目名稱**：按鈕左邊維持「接續上一次的練習」固定文字，右邊新增一個淺色的題目名稱（例如「初探提問」），到不同題目作答後回首頁會跟著更新，點擊整個按鈕還是連到同一題。

**為什麼：**
- 學生端負責人覺得「本回合觀察到的行為」適合跟提示放在一起用同一塊右邊空白區；「這一題會觀察：…」「上一回合已記錄…」這類說明文字太雜，想拿掉；「接續上一次的練習」按鈕只有固定文字看不出是哪一題，想在最右邊加上題目名稱。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - `#taskObservation`、`#roundHintNote` 兩個元素都已經不存在於頁面上。
  - `.dojo-side` 底下依序是 `#hintLadder`、`#observedPanel`；回合 2 送出訊息、偵測到行為後，「本回合觀察到的行為」正確顯示在題目主欄的右邊。
  - 首頁「接續上一次的練習」按鈕一開始顯示「初探提問」；點進第二題（會議效率提案）後回首頁，按鈕右邊正確更新成「會議效率提案」。
  - 主控台沒有新增的程式錯誤。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，提示移到右邊空白區）

**做了什麼：**
- 上一則紀錄把作答頁改成單欄上下排版（題目／提示／操作在上，對話在下），但這樣寬螢幕時右邊會空一大塊沒用到；這次把「提示」區塊移出主欄，改成跟題目／對話主欄並排的右欄，平常是空的，按一下「要提示」才會在右邊跳出提示內容，裡面的提示一樣由上而下、按一次出現一級。
- 實作上把 `#hintLadder` 從原本單欄裡搬出來，跟 `.dojo-col`（題目簡介／回合結果／觀察到的行為／操作列／對話畫面）變成同一個 `.dojo-layout` grid 底下的兩欄：左欄維持原本寬度（最多 900px），右欄 260–380px 寬放提示；螢幕寬度不夠（≤1100px）時自動退回單欄上下排列，提示會出現在對話畫面下面，不會被切掉或擠不下。
- 提示欄加上 `position:sticky`，捲動頁面時提示會留在可視範圍內，比較容易對照提示跟自己輸入的提示內容。
- 同時發現並修正上一則紀錄裡 `docs/CHANGELOG.md` 編輯時不小心把「## 修改紀錄」這個章節標題拿掉的小失誤，補回來了（舊紀錄內容本身沒有遺失，只是標題被誤刪）。

**為什麼：**
- 學生端負責人回報：提示應該要移到右邊那一大塊的空白區，按「要提示」時從右邊跳出來，排版從上而下。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 還沒按「要提示」前，`#hintLadder` 是隱藏的，題目主欄右邊確實留有空白區塊。
  - 按下「要提示」後，`#hintLadder` 變成 `block` 顯示，且水平位置確實在題目主欄的右邊（不是蓋在上面或擠到對話框）。
  - 連按 3 次「要提示」，3 個提示依序由上而下出現在右欄；過程中對話畫面（`.chat-panel`）的高度完全不受影響。
  - 把視窗縮到 900px 寬，確認 `.dojo-layout` 的 `grid-template-columns` 退回單一欄位（響應式正常）。
  - 主控台沒有新增的程式錯誤。
- 純版面調整（HTML／CSS），元件 id 都沒有變動，沒有改到 `script.js`。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，作答頁改成上下排版、修正提示擠壓對話區）

**做了什麼：**
- 上一則紀錄把作答頁改成「題目簡介在左、對話在右」的左右兩欄排版，負責人回報這不是原本想要的效果，照附的手繪草圖重新調整：
  1. **題目簡介／提示／操作列跟對話畫面改成上下關係，不是左右並排**：拿掉原本的兩欄 `.dojo-grid`，改成單欄由上到下排列：題目簡介卡片 → 回合結果（有結果時才顯示）→ 提示卡片（有提示才顯示）→ 本回合觀察到的行為（回合 2 以後才顯示）→ 操作列（重開／要提示／提交成果）→ 對話畫面（含輸入框）。
  2. **修正提示按滿 3 次會把對話畫面擠不見的問題**：原因是對話框跟提示共用同一個「固定高度」的 flex 容器，提示內容變多時會把對話區的高度擠壓掉；改成上下排版後，對話畫面獨立一個區塊、自己固定高度（`min(58vh,560px)`），不會再被上面提示卡片的多寡影響。
  3. **對話畫面右側加上可視捲軸**：對話內容超過對話框高度時，右側會出現可以上下拖曳的捲軸瀏覽歷史訊息（捲軸寬度／顏色沿用全站既有的自訂捲軸樣式），而不是被截斷看不到。

**為什麼：**
- 學生端負責人看了上一版的左右兩欄排版後，澄清真正想要的是「題目在上、對話在下」的上下排版，並且在測試中發現提示按到第 3 個時會直接把對話畫面擠不見，附了手繪草圖說明期望的版面配置。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 確認版面已經沒有左右兩欄的 `.dojo-grid`，題目／提示／操作列都在對話畫面上方。
  - 依序按 3 次「要提示」（含原本就有的確認視窗、第 1 次結束回合的邏輯）、3 個提示都正確直接顯示；過程中對話畫面（`.chat-panel`）的高度維持不變，不會被提示內容擠壓。
  - 連續送出多則訊息讓對話超過可視高度，確認 `chatThread` 的 `scrollHeight` 大於 `clientHeight`、`overflow-y` 為 `auto`，捲軸正常可用。
  - 主控台沒有新增的程式錯誤。
- 這次純粹是版面調整（HTML／CSS），元件 id 都沒有變動，沒有改到 `script.js`。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，「接續上一次的練習」改成按鈕＋作答頁大改版 6 項）

**做了什麼：**
1. **「接續上一次的練習」改回純按鈕**：上一則紀錄把它做成「標題＋題目列表項目」的區塊，這次依負責人澄清改正：現在是首頁最上方單一一個按鈕，按鈕文字固定就是「接續上一次的練習」，點擊直接連到使用者離開前最後做的那一題（邏輯不變：優先記住的最後打開題目，沒有則找進行中的題目，都沒有則預設第一題），移除了原本多餘的題目列表項目樣式。
2. **作答頁改成類似一般 AI 聊天工具的排版**：
   - 題目名稱移到最上面「← 返回題目列表」按鈕的右邊，同一列。
   - 對話輸入框改成圓角膠囊造型＋圓形送出按鈕（↑ icon），貼齊聊天區塊底部；輸入框會隨內容自動長高，也支援 Enter 送出、Shift+Enter 換行。
   - 對話串區塊加高（`min(74vh,720px)`），更接近一般 AI 聊天工具「對話區占滿畫面、輸入框固定在底部」的感覺。
3. **難度標籤文字簡化**：原本顯示「簡單難度」「中等難度」「困難難度」，改成直接顯示「簡單」「中等」「困難」。
4. **提示改成按一次出現一個，直接顯示**：原本是三級階梯提示，一次全部展開成可點擊的收合清單（即使鎖住也看得到標題）；現在改成「要提示」按鈕按一次只出現第一個提示、直接顯示在畫面上（不用再點開／收合），按鈕變成「要下一個提示」，再按一次才出現下一個，直到三個提示都出現、按鈕才消失。
5. **提交成果自動帶入 AI 最後一次回覆**：原本彈出的「提交成果」視窗是空白文字框，要使用者自己把答案打一次貼進去；現在改成系統自動抓這個回合聊天中 AI 最後一次成功的回覆、預先帶入文字框，使用者確認沒問題（或要調整也可以再編輯）後再提交，不用自己重新輸入。
6. **回合標籤移到難度標籤右邊，拿掉「進行中」標籤**：原本回合標籤（「回合 N」）跟「進行中／已結束」標籤是獨立在題目簡介下方的另一個區塊；現在「回合 N」移到跟難度標籤同一列、題目簡介上方，「進行中／已結束」那個標籤整個拿掉。

**為什麼：**
- 學生端負責人回報：「接續上一次的練習」想要的是單純一個按鈕，不是題目列表樣式；作答頁想要比照市面上常見 AI 聊天工具的輸入框／對話排版；題目名稱、難度標籤、回合標籤的版面想要更精簡；提示要一個一個直接跳出來，不要展開/收起；提交成果應該自動帶入 AI 的回覆，不要讓使用者自己重打。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 首頁「接續上一次的練習」按鈕文字正確、點擊後正確連到最後打開的題目（用第二題驗證過，不是永遠連到第一題）。
  - 作答頁：標題在返回按鈕右邊、難度標籤文字無「難度」字樣、難度與回合標籤同一列、無「進行中」標籤、聊天輸入送出正常、提交成果視窗的文字框內容跟聊天中 AI 最後一則回覆完全一致。
  - 提示：第一次按「要提示」（含原本就有的確認視窗與結束回合邏輯）只出現第 1 級提示，按鈕變「要下一個提示」；再按兩次依序出現第 2、3 級，三個都出現後按鈕消失；畫面上已經沒有任何展開/收起用的按鈕（`.hint-level-toggle`）。
  - 深色模式下新排版（膠囊輸入框、圓形送出鍵、badge 列）對比度確認清楚可讀。
  - 主控台沒有新增的程式錯誤。

### 2026-10-14 · Claude Code（協助學生端 frontend 負責人，首頁／排版／互動微調 4 項）

**做了什麼：**
1. **「繼續練習」移到首頁，改名「接續上一次的練習」**：拿掉側邊欄原本寫死連到「初探提問」的「繼續練習」連結，改成首頁所有難度題目最上方的一個區塊，實際記住這次瀏覽中最後打開的題目（`currentProblemId`），點擊會直接回到那一題；完全沒打開過題目時，預設顯示第一題。離開題目回首頁、或完成一回合後都會即時更新。
2. **內容區塊右邊多留空間，避免被賽場入口按鈕擋到**：右下角常駐的「賽場入口」按鈕是 `position:fixed`，疊在所有畫面上方；把 `main` 的右邊 padding 從 28px 加大到 110px，讓所有畫面裡框框（`.panel`、題目列表、課程卡片等）的右邊界線一起往左移，空出淨空讓按鈕不會蓋到內容。
3. **題目項目滑過要變成手形游標**：題目列表的每一行原本只用 JS 掛了點擊事件，沒有搭配 CSS 選取器需要的 `data-goto` 屬性，所以滑鼠移上去雖然可以點，但游標沒有變成手形（跟側邊欄連結的體驗不一致）。補上 `data-goto="dojo"` 屬性後，就會套用既有的 `.problem-row[data-goto]{cursor:pointer;...}` 規則，滑過會變成手形游標、也有 hover 底色，跟側邊欄一致。
4. **設定齒輪拿掉正方形框框**：拿掉 `.topbar-settings-btn` 的 `border:1px solid var(--line)`，只保留齒輪 icon 本身，不再有常駐的方框（滑過時仍保留淡色底的 hover 提示）。

**為什麼：**
- 學生端負責人回報：想把「繼續練習」改成更實用的「接續上一次的練習」並移到首頁明顯處；右下角賽場入口按鈕會擋到框框右邊界；題目項目滑過沒有手形游標、跟側邊欄不一致；設定齒輪不需要額外的正方形框框。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 側邊欄確認已無「繼續練習」；首頁最上方新增「接續上一次的練習」區塊，預設顯示第一題。
  - 點進第二題（會議效率提案）後回首頁，「接續上一次的練習」正確更新成該題；點擊該區塊可直接跳回該題作答頁。
  - `main` 的 `padding-right` 確認變成 110px。
  - 題目列表與「接續上一次的練習」區塊的項目，`cursor` 皆確認為 `pointer`。
  - 設定齒輪按鈕的 `border-style` 確認為 `none`。
  - 主控台沒有新增的程式錯誤。

### 2026-10-13 · Claude Code（協助學生端 frontend 負責人，修正重新整理時畫面閃一下首頁的問題）

**做了什麼：**
- 修正每個頁面重新整理時，都會先閃一下「首頁」畫面（約 0.05 秒）才切到正確畫面的問題。
- 原因：`index.html` 裡 `screen-home` 的 `class="screen active"` 是寫死在原始 HTML 裡的，瀏覽器在剖析完 HTML、`<link>` 的 CSS 載入完成後就會先畫出首頁（而且 `.screen.active` 本身帶有 0.3 秒的進場動畫）；但真正決定「重新整理後要停在哪個畫面」的 `restoreNavState()` 是 `script.js` 最後才執行的程式碼，中間還要先跑完建立題目列表、課程卡片等初始化邏輯，這段時間差就是使用者看到的那次首頁閃爍，而且不限於首頁，所有畫面重新整理時都會先閃過一次首頁再換成正確畫面。
- 修法：`<body>` 一開始加上 `boot` class，搭配新增的 CSS 規則 `body.boot .app{visibility:hidden;}`，把整個畫面（側邊欄＋主內容區）先藏起來；等 `restoreNavState()` 跑完（不論有沒有存檔、switch 有沒有命中、過程中有沒有出錯，都用 `try/finally` 包起來確保一定會執行到）才把 `boot` class 拿掉、畫面才顯示出來。這樣使用者只會看到正確的最終畫面，不會再閃過首頁。

**為什麼：**
- 學生端負責人回報：每個頁面重新整理時，都會跳出大概 0.05 秒的首頁畫面。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 全新造訪（沒有 `localStorage` 存檔）：畫面正常顯示首頁，沒有卡在隱藏狀態。
  - 切到「我的課程」再切到「設定」後重新整理：用輪詢檢查重新整理過程中，整個畫面在可見的狀態下，`screen-home` 從未同時是 active（也就是「畫面可見＋顯示首頁」這個組合完全沒發生過），最後正確停在設定頁、`boot` class 已移除。
  - 手動把 `localStorage` 改成指向不存在的課程 id 再重新整理：畫面仍然正常顯示出來（`boot` class 有被移除），不會因為還原失敗就卡住。

### 2026-10-13 · Claude Code（協助學生端 frontend 負責人，修正首頁重新整理標題錯誤）

**做了什麼：**
- 修正重新整理網頁後，停留在首頁時頂部標題（crumb）從「練習題」被還原成硬寫死在 HTML 裡的「首頁」的錯誤。原因是 `restoreNavState()`（重新整理後依 `localStorage` 還原畫面的函式）的 `switch` 裡沒有 `'home'` 這個 case，所以存的畫面是首頁時整個 `switch` 沒有命中任何分支、`goto('home')` 就不會被呼叫，標題自然不會被更新成 `titles` 對照表裡「首頁」對應的「練習題」文字。補上 `case 'home': goto('home'); break;` 後，重新整理時會正常呼叫 `goto('home')`，標題跟副標都會更新回「練習題」那組文字。

**為什麼：**
- 學生端負責人回報：在首頁重新整理頁面後，頂部標題會從「練習題」變成「首頁」。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：先切到其他頁面再切回首頁（確認標題正確顯示「練習題」），重新整理後標題仍是「練習題」，首頁畫面也維持作用中。

### 2026-10-13 · Claude Code（協助學生端 frontend 負責人，設定頁與頂部導覽微調 5 項）

**做了什麼：**
1. **統一深色模式下輸入框樣式**：設定頁「顯示名稱」「Email」兩個輸入框，深色模式下原本沒有特別設定背景色／文字色（Email 原本是 `disabled`，瀏覽器預設的停用樣式跟一般輸入框顏色不一致），改成兩者都統一用淺灰色底（`#EDEBE3`）＋黑色字（`#1C2033`），清楚可讀。
2. **Email 改成可修改**：拿掉 `disabled`，比照「顯示名稱」加上「儲存」按鈕，`MY_EMAIL` 改成 `let` 可變動，按儲存後更新。
3. **頂部頭貼移到姓名/等級左邊**：原本頭貼在右邊，改成頭貼在左、姓名與等級在右（`.topbar-profile` 內部順序對調，文字對齊方向跟著改成靠左）。
4. **設定移到網頁右上角**：側邊欄的「設定」項目移除，改成一個新的設定（齒輪圖示）按鈕，放在頂部頭貼組合的右邊（新增 `.topbar-right` 容器包住頭貼與設定按鈕）。
5. **拿掉首頁、我的課程重複的標題框**：首頁「練習題」、我的課程「我的課程」這兩個內文區塊最上方的標題／副標說明框拿掉，因為網頁最上方（crumb）已經顯示一樣的標題跟說明文字，不需要重複。

**為什麼：**
- 學生端負責人實際操作後回報的 5 個體驗問題：深色模式下設定頁兩個輸入框顏色不一致、Email 沒辦法改、頭貼位置跟一般「頭貼在名字前面」的直覺不符、設定藏在側邊欄裡不好找、首頁跟我的課程內文重複顯示一次標題（跟網頁最上方的 crumb 重複）。逐項對應修正。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 側邊欄確認沒有「設定」項目；頂部新設定按鈕可以正確跳轉到設定頁（crumb 顯示「設定」）。
  - 頂部頭貼／姓名／等級的 DOM 順序確認頭貼在前、姓名在後（畫面上頭貼在左）。
  - 首頁、我的課程畫面確認已經沒有重複的 `.map-title` 標題框。
  - Email 輸入框確認不是 `disabled`，修改後按儲存，欄位值正確更新。
  - 切到深色模式後，用 `getComputedStyle` 確認「顯示名稱」「Email」兩個輸入框的背景色與文字色一致（都是淺灰底、黑字）。
  - 主控台沒有新增的程式錯誤。

**還沒做完 / 下一步：**
- 以上皆為純前端展示，Email／顯示名稱修改都只存在記憶體中，重新整理後會還原成預設值（跟其他未接後端的欄位一致）；真正接後端時要補上送出 API、驗證格式等邏輯。

### 2026-10-13 · Claude Code（協助學生端 frontend 負責人，介面與導覽微調 7 項）

**做了什麼：**
1. **提示改成一級一級解鎖**：原本提示揭露後三級都能直接點開，改成第 1 級展開時視同已讀、立刻解鎖第 2 級；第 3 級要等點開第 2 級才解鎖，鎖住的級別按鈕會停用並標示「🔒 完成上一級才能解鎖」。
2. **重新整理網頁留在原本畫面**：`goto()` 導覽時會把目前畫面（與必要的 id，例如課程、題目、教師、同學）存進 `localStorage`；頁面重新整理時讀回來，直接回到原本那頁，不會跳回首頁。比賽／結果頁等依賴記憶體狀態、重新整理本來就無法還原的畫面，維持退回首頁。
3. **首頁拿掉右側兩個框框**：移除「連續練習」與「想挑戰真人團隊競賽？」兩個卡片，題目列表改成單欄滿版（加上最大寬度避免題目列在大螢幕上拉太寬）。
4. **頂部新增個人資料捷徑**：複製側邊欄上方的頭貼／用戶名／等級到畫面右上角，點擊（含鍵盤 Enter／空白鍵）可跳轉個人資料；同步移除側邊欄原本的「個人資料」項目。改名稱時兩邊（側邊欄、頂部、個人資料頁）會一起更新。
5. **登出鍵移到側邊欄最下面**：從設定頁拿掉，改放在側邊欄導覽清單下方（用 `margin-top:auto` 固定貼底），維持原本「純展示、未綁後端」的狀態。
6. **賽場出口回到進賽場前的畫面**：進賽場時記錄當下所在畫面，點「賽場出口」改回到那一頁，不是統一跳回首頁。
7. **深色模式「加入賽場」按鈕加亮**：課程詳情裡的加入賽場按鈕原本用固定深色（`--brand`，不隨主題變化），在深色背景下太不明顯，深色模式下改用較亮的 `--d4` 藍色。

**為什麼：**
- 學生端負責人實際操作後回報的 7 個體驗問題，多半是「跟使用者預期不一致」：提示一次全開等於沒有分級意義、重新整理掉回首頁打斷操作、賽場出口該是「回去」而不是「回首頁」、深色模式下按鈕看不清楚。逐項對應修正。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 提示第 2 級一開始可點、第 3 級一開始停用；強制點擊鎖住的第 3 級沒有作用；點開第 2 級後第 3 級才變成可點。
  - 在競賽紀錄、課程詳情（含資料正確重新載入）分別重新整理，畫面都留在原本那頁，不是首頁。
  - 首頁確認「連續練習」「想挑戰真人團隊競賽？」兩個框框已移除。
  - 側邊欄「個人資料」項目移除；點頂部新頭貼／用戶名可正確跳轉個人資料頁；側邊欄最下面有登出鍵、設定頁登出鍵已移除。
  - 從「我的課程」進賽場，點「賽場出口」正確回到「我的課程」而不是首頁。
  - 深色模式下課程詳情「加入賽場」按鈕背景色確認變成較亮的藍色（`--d4`），不是近乎看不見的深色。
  - 主控台沒有新增的程式錯誤。

**還沒做完 / 下一步：**
- 重新整理後只還原「在哪一頁」，不會還原練習題對話進度等記憶體狀態（例如回合、聊天記錄），這些跟這個原型其他地方一樣只存在單次瀏覽階段裡，之後接後端才會是真正的持久化。
- 登出鍵目前仍只是版面上的按鈕，沒有串實際登出邏輯（跟原本在設定頁時一樣，只是移動位置）。

### 2026-10-13 · Claude Code（協助學生端 frontend 負責人，依 PR #18 scoring-design.md 第九、十一節補齊練習題即時標籤與競賽提交／知識地圖）

**做了什麼：**
- 依 PR #18（`docs/scoring-design.md` 第九節教學模式評分、第十一節集體知識地圖）「需要相關的人看過」裡指派給學生端的項目，補齊練習題結果面板／即時標籤、競賽「提交」按鈕、即時集體知識地圖：
  - **指標主檔**：新增 `INDICATOR_INFO`，18 個行為標籤各自固定的定義／好例子／壞例子（同一標籤跨題目共用同一份說明，不是每題各寫一份，對齊規格「行為說明是固定內容，存在指標主檔」）。新增「什麼是這個？」彈窗（`ⓘ` 小按鈕），接在回合結果的每個指標旁，點開看定義與例子。
  - **即時行為偵測（回合 2 以後）**：每送出一則訊息、AI 回覆成功後，模擬偵測一個這回合還沒出現過的行為，在該則 AI 回覆下方顯示「偵測到：〈行為〉」標籤＋「即時偵測，不是正式分數」字樣；標籤可點開同一個「什麼是這個？」彈窗，並多一句「你剛才哪裡做到了」的即時說明。回合 1 不做偵測（維持「沒有平台協助下的表現」）。
  - **「本回合觀察到的行為」面板**：作答頁新增一個區塊，回合 2 以後即時列出這回合已出現過的行為（去重），同樣可點開說明；回合 1 隱藏。
  - **回合 1 用「要提示」結束時的結果顯示**：依 `system-flow.md` 補的規則調整——回合 1 照樣立刻評分，但先不顯示；等回合 2 提交後，回合 1 與回合 2 的結果面板一起顯示在同一個畫面（回合 1 的區塊不提供「查看對話中的依據」連結，因為那一輪的對話畫面已經不在了）。
  - **AI 建議提交**提示文字改成對齊規格的說法：「AI 判斷你目前的成果已經達到交付規格，可以提交了」。
  - **個人能力頁練習紀錄**：回合 1 用「要提示」結束、之後沒有回來完成回合 2（放棄）的情況，練習紀錄裡不再只顯示「已記錄，暫不顯示結果」，改成顯示當時實際的達標狀態，對齊規格「回合 2 沒有提交就放棄時，回合 1 的結果可以在練習紀錄中查看」。
  - **競賽新增 Step 4「提交你的個人結果」**：共用對話框之後加一個「提交」按鈕（含確認視窗），提交後鎖定目前聊天室的最終結果當作這回合的個人結果（投票候選），畫面改顯示「已提交，等待組員與老師結束這一回合」。
  - **即時集體知識地圖**加上「即時，不是正式評分」標籤，並加一行代表摘要（示範：「最新：阿哲（C 隊）試算了更換供應商後的隱藏成本」），對齊規格「每個新談到的面向一則代表摘要：哪位同學、說了什麼」。

**為什麼：**
- PR #18 把教學模式評分與競賽集體知識地圖的規格補齊，裡面明確點名學生端要做「練習題結果面板與即時標籤」「競賽的『提交』按鈕與即時集體知識地圖」，這份改動就是把這幾項落地到原型上，讓後續接 API 時前端已經有對應的畫面可以對照。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 回合 1 不出現即時標籤、不出現「本回合觀察到的行為」面板；回合 2 以後送出訊息後正確出現標籤、面板同步更新、去重正確。
  - 點即時標籤與回合結果裡的「ⓘ」都能正確開出對應行為的定義／好例子／壞例子彈窗。
  - 回合 1 用「要提示」結束 → 回合 2 提交後，結果面板同時顯示「回合 1 結果」與「回合 2 結果」兩個區塊，回合 1 區塊沒有「查看對話中的依據」連結（不會誤連到回合 2 的對話）；回合 1 直接提交（沒有經過提示）則維持只顯示單一回合結果，沒有變成兩段。
  - 進賽場、送交 AI 整合後出現 Step 4 提交按鈕；點擊跳確認視窗，確認後正確鎖定、顯示已提交橫幅；即時集體知識地圖正確顯示「即時，不是正式評分」標籤與代表摘要。
  - 既有畫面（課程、同學名單、競賽紀錄、個人資料、設定）重新測過仍正常，主控台沒有新增的程式錯誤。

**還沒做完 / 下一步：**
- 即時行為偵測、個人結果提交、即時集體知識地圖目前都是前端固定邏輯模擬（依序挑下一個還沒出現的指標、demo 用的代表摘要文字寫死），之後要接後端真正的偵測 AI／面向偵測 AI。
- PR #18 原文提到的「資料不足（X／3 筆）」能力報表顯示、團隊繳交情況等，屬於之後階段或非學生端範圍，這次先不做。
### 2026-10-13 · Claude Code（協助 AI 邏輯負責人，AI 角色總覽）

**做了什麼：**
- 新增 [docs/ai-roles.md](ai-roles.md)：系統所有 AI 的總覽（3 種引擎 × 6 個角色），說明回答、評分、偵測引擎
  在練習與競賽的差異、為什麼要分成不同角色，以及對應的後端模組。
- [docs/architecture.md](architecture.md) 的 Services 改成對應 3 種引擎：`answerService`、`scoringService`、
  `detectionService`，加上不呼叫 AI 的 `knowledgeMapService`；原本的 `hallucinationCheck`、`coverageEngine`
  併入 `scoringService`（幻覺判斷與面向涵蓋都是評分 AI 的一部分）。
- [CLAUDE.md](../CLAUDE.md)「技術棧」的 AI 模型補上「面向偵測 AI」，並連到角色說明。

**為什麼：**
- 6 個 AI 角色的說明原本分散在多份文件，`architecture.md` 的 Services 也是早期規劃，跟現在的角色對不上。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- `ai-roles.md` 引用的 `scoring-design.md` 第九～十一節在 PR #18，合併後連結內容才會完整。

### 2026-10-11 · Claude Code（協助 AI 邏輯負責人，集體知識地圖與提早結束回合）

**做了什麼：**
- [docs/scoring-design.md](scoring-design.md) 新增第十一節「集體知識地圖（競賽）」：
  即時版由新的「面向偵測 AI」每隊每 1～2 分鐘批次偵測（只判斷談到哪些面向、不計分，覆蓋率由程式算）；
  完整版由評分 AI 每回合評分時一併產出（不另外呼叫），依投票選出的最終回答整理，以完整版為準。
  流程摘要與評分時機同步補上。
- [docs/system-flow.md](system-flow.md) 競賽段落：學生完成後按「提交」、時間到未提交以聊天室最終結果為準；
  老師即時看到各隊繳交情況，學生都提交時可按「結束這一回合」提早進入投票；
  學生與老師都看得到即時集體知識地圖（指導教授最初的設計）；競賽結束後有完整集體知識地圖。

**為什麼：**
- 先前規格漏掉集體知識地圖；教師端 PR #22 的 API 草稿用到即時與賽後的知識地圖，需要規格對齊。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 賽後亮點與下堂課建議（PR #22 的 6.6）是否由評分 AI 產生，待評估。

### 2026-10-10 · Claude Code（協助 AI 邏輯負責人，教學模式評分規格）

**做了什麼：**
- [docs/scoring-design.md](scoring-design.md) 新增第九節「教學模式（練習題）評分」：AI 角色（回答、偵測、評分）、
  每題適用指標表、未觀察到、描-5 貼上情境規則、盡-4 看提交成果、完成檢查、困難題解方評分（只當回饋）、
  回合 2 以後的即時行為偵測與 AI 建議提交、評分 AI 輸出、結果面板與行為說明。
- 新增第十節「個人 4D 能力報表（練習＋競賽合併）」：只計核心指標、練習取回合 1、競賽每回合都算、
  「不確定」照樣計入（避免熟練度樣本數太少）、平均 0～2 換算 25 分制、每個指標 3 筆才顯示。競賽段落的能力報表說明改為參照第十節。
- [docs/system-flow.md](system-flow.md) 練習題段落：補上回合 2 以後的即時行為偵測、AI 建議提交、
  「再練一次」開始回合 2、結果面板只顯示適用指標、按「要提示」後先只顯示「已記錄」，回合 2 提交後兩回合結果一起顯示。

**為什麼：**
- 依練習題計畫書與 AI 邏輯負責人的決定，補齊教學模式的評分規格。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 用模擬對話校準評分 AI 與偵測 AI。
- 指標主檔需要每個指標的說明、好例子、壞例子（給「什麼是這個？」用）。
- 後端：偵測 AI 的呼叫與 IndicatorScore 等資料表；前端：結果面板與即時標籤。

### 2026-10-13 · Claude Code（協助學生端 frontend 負責人，處理 Issue #25：老師評語改選填後的顯示調整）

**做了什麼：**
- 依 `docs/scoring-design.md` 第八節（老師評分改成在 AI 分數上加減分、評語選填）更新學生端畫面
  上固定顯示「老師評語」的三個地方（Issue #25）：
  - 成績單（`screen-results-student`「我的成績單」分數組成）
  - 競賽紀錄兩張歷史卡片（`screen-history` 的 h1、h2）
- 採用 Issue 裡建議的選項 A：老師沒寫評語時，整個「老師評語」區塊直接不顯示（不是顯示空白框或
  「老師沒有留下評語」字樣）。
- 拿掉原本當作「老師獨立給一個分數」用的「老師評分」那一行（跟新規則不符——老師現在是在 AI
  分數上加減分，不是另外給一個分數），改成「老師調整」，例如「老師調整 −8」，有調整才顯示、
  沒調整就不顯示這一行，這樣即使老師沒寫評語，學生還是看得出分數變動是老師調整的。
- 示範資料涵蓋三種情況：成績單（有調整、沒評語——Issue 裡提到最容易讓人誤會的情況）、歷史卡片
  h1（有調整、有評語）、歷史卡片 h2（沒調整、沒評語，對應「老師按跳過評分」的情況）。

**為什麼：**
- 老師評語改選填後，原本假設一定有內容的畫面會出現空白評語框，看起來像壞掉；而「老師評分」
  單獨一行也已經不符合新的「加減分」規則，容易讓學生誤以為老師重新打了一次分數。改成條件顯示
  的「老師調整」，即使沒有評語文字，學生也知道分數變動來自老師。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證三個情境：成績單只顯示「老師調整 −8」、不顯示評語區塊；競賽紀錄 h1
  同時顯示「老師調整 −6」與「老師評語」；h2 兩者皆不顯示。主控台沒有新增的程式錯誤。

**還沒做完 / 下一步：**
- 這三個地方目前仍是寫死的示範資料（純 HTML），跟原型其他畫面一樣；之後轉成 React 接上 API 時，
  要把「評語可能是空字串」「調整可能是 0」這兩個條件判斷實作成真的程式邏輯，不能只靠手動排版。
- 本次改動已關閉 [Issue #25](https://github.com/Jammie-Liu/MIS_113_group4_AIpromptProject/issues/25)。

### 2026-10-13 · Claude Code（協助學生端 frontend 負責人，課程權限、個人簡介編輯模式、深色模式、顯示名稱）

**做了什麼：**
- 教師詳情「開過的課程」改成可點擊：點進去可以看課程詳情（名稱、授課教師、進行中的競賽），
  但如果使用者不是那門課的學生，「同學名單」會改顯示「您並非本堂課學生，無法瀏覽。」的警示
  （不顯示實際名單），點「加入賽場」也會跳出「您並非本堂課學生，無法加入。」的提示、不會真的
  進入賽場。新增 `COURSES_NOT_MINE`（使用者沒有修的課，示範用）與 `findCourseById`／
  `isMyCourse` 兩個查詢函式，`COURSES` 與 `COURSES_NOT_MINE` 合起來當作「系統裡所有課程」的
  查詢來源。
- 個人資料的「個人簡介」改成預設瀏覽模式：跟同學在「學生詳情」看到的樣子一樣，只顯示文字，
  框框右側多一個鉛筆圖示（沿用站內既有的單色線條 SVG icon 風格），點了才切換成可編輯的文字框
  （沿用原本的字數上限、審核機制），按「儲存簡介」存檔後自動切回瀏覽模式。
- 新增深色／淺色模式切換（設定頁「顯示設定」）：
  - 把 CSS 裡原本的顏色值整理成語意化的 CSS 變數（`--paper`／`--card`／`--ink` 系列／`--line`／
    `--muted-bg`／`--track-bg`／`--sidebar-*`），淺色（預設）與深色兩組數值分別定義在 `:root`
    與 `:root[data-theme="dark"]`，大部分畫面（`.panel`、文字、邊框）會自動跟著主題切換。
  - 新增 `--brand`：按鈕、聊天泡泡等「不管主題都要是深色底白字」的強調色，跟會隨主題切換顏色的
    `--ink`（現在純粹代表「目前主題的文字色」）分開，避免深色模式下按鈕背景被 `--ink`
    一起反轉成淺色、白字看不到。
  - 側邊欄預設（淺色模式）改成淺色調（米杏色），不再是深藍色；切到深色模式後側邊欄會跟著變成
    更深的深色，不是只有主畫面變深。
  - 勾選框只是切換 `<html data-theme="dark/light">` 屬性，不寫 localStorage，重新整理頁面會
    回到預設的淺色（跟這份原型其他設定一樣，只是前端demo、不做持久化）。
- 設定頁「顯示名稱」改成可以修改、儲存：輸入框旁加「儲存」按鈕，存檔會做內容審核（擋不當字詞）、
  不能存空字串，成功後即時更新側邊欄與個人資料頁的名字與頭貼字母（`MY_NAME` 從 `const` 改成
  `let`）。

**為什麼：**
- 學生端負責人要求教師開過的課程要能看、但沒修過的課不能看名單、不能加入競賽，這是權限邊界的
  示範，讓老師之後接後端權限判斷時有前端畫面可以對照。
- 個人簡介「先看自己目前寫的，再決定要不要改」比一直攤開一個文字框更貼近一般網站的個人檔案
  編輯體驗，也跟其他同學看你簡介時看到的樣子一致。
- 深色模式是常見的基本可用性需求，而且原本側邊欄深藍色跟使用者想要的「淺色模式」不搭，一併
  改掉。
- 顯示名稱原本完全沒接 JS，純粹是沒做完的功能，補上讓設定頁的三個欄位都是真的能用的。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：
  - 我的課程 → 課程詳情 → 點授課教師 → 教師詳情「開過的課程」同時列出目前有修與沒有修的課程，
    兩者皆可點擊；點沒修過的課，同學名單區塊正確顯示警示文字、不顯示名單，點「加入賽場」正確
    跳出警示 toast、沒有真的進入賽場；點有修過的課，同學名單正常顯示、人數正確。
  - 個人資料頁預設顯示「尚未填寫個人簡介。」＋鉛筆按鈕；點鉛筆進入編輯模式（瀏覽區塊隱藏、
    文字框出現，且已帶入目前內容）；儲存後正確顯示新內容並切回瀏覽模式。
  - 設定頁修改顯示名稱並儲存後，側邊欄與個人資料頁的名字、頭貼字母即時更新為新名稱。
  - 設定頁切換深色模式：`<html>` 的 `data-theme` 屬性正確在 `dark`/`light` 間切換，切到深色時
    `body`、`.panel`、側邊欄背景色都確實變深、文字變淺色；切回淺色時側邊欄背景確認不是深藍色。
  - 過程中發現並修了一個真的程式錯誤：`renderTeacherRoster` 原本只在 `COURSES`（使用者自己修的
    課）裡找課程，點沒修過的課時會因為找不到資料而噴錯、畫面卡住，已改成用 `findCourseById`
    （合併查詢 `COURSES` 與 `COURSES_NOT_MINE`）解決。
  - 其餘既有畫面（課程列表、練習題、競賽紀錄等）重新測過仍正常，主控台沒有新增的程式錯誤。

**還沒做完 / 下一步：**
- 深色模式只處理了語意化變數覆蓋到的部分；少數寫死的裝飾性顏色（例如教師提示 toast 的粉色
  邊框、CTA 卡片的深藍漸層、podium 獎牌顏色）沒有跟著主題微調，之後要做更細緻的視覺打磨可以
  再補。
- 課程權限判斷目前是前端用 `COURSES`／`COURSES_NOT_MINE` 兩個寫死的陣列模擬，之後要接後端真正
  的修課紀錄 API。
- 顯示名稱、深色模式都只存在瀏覽器記憶體裡，重新整理頁面會還原，之後如果要接後端帳號設定，
  要改成真的存檔。
### 2026-10-12 · Claude Code（協助 AI 邏輯負責人，AI API 購買說明）

**做了什麼：**
- 新增 [docs/ai-api-setup.md](ai-api-setup.md)：Claude API 的購買步驟（Console 組織帳號、綁卡儲值、
  關閉自動儲值、花費上限、workspace、金鑰）、帳號與金鑰管理規則、模型與價格、6 個 AI 角色對應的模型與呼叫方式、
  多模型分工與省錢的注意事項、後端串接方式（串流、結構化輸出、提示快取）、費用估算方法與待決定事項。

**為什麼：**
- 團隊準備用共用帳號、綁指導教授的信用卡購買 API，需要一份說明讓大家照著做，也避免金鑰外流或超支。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。價格與 Console 介面請以官方為準。

**還沒做完 / 下一步：**
- 決定帳號管理者、儲值金額與花費上限、後端語言、各角色最終使用的模型。

### 2026-10-12 · Claude Code（協助 PM，老師評語改為選填）

**做了什麼：**
- [docs/scoring-design.md](scoring-design.md) 第八節「老師評分」：「調整理由：必填」改成「老師評語：選填」，
  加減分時也可以不寫，有寫才會顯示在該組的「老師評價」中；系統保留的資料與「跳過評分」的說明一併改寫。

**為什麼：**
- 開會決定：AI 判斷各指標 0／1／2、總分由公式計算、老師可在排名分數上 ±10 分，老師評語可寫可不寫。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 教師端畫面還是「有加減分就必須寫理由」，需要教師端負責人修改：`frontend/src/pages/teacher/scoring.js` 的
  `adjustmentMissingReason`、`components/ResultsGrading.jsx` 的必填標示與錯誤訊息、`data.js` 第 409 行註解。
- 學生端要處理老師沒寫評語時「老師評價」區塊怎麼顯示，需要學生端負責人決定。

### 2026-10-11 · Claude Code（協助學生端 frontend 負責人，依「練習題前端交接文件」重做練習題整個流程）

**做了什麼：**
- 依照組員提供的「練習題前端交接文件（草案）」，把學生端原型的練習題從單題單次送出，
  改成可自選題目、跟 AI 多輪對話的流程：
  - **題目列表頁**（原本的首頁任務地圖＋題庫合併）：改成依難度分組（簡單／中等／困難），
    每組顯示解鎖進度；未解鎖的難度仍顯示題目但不可點，並寫出解鎖條件（目前示範規則：
    完成前一難度 2 題即解鎖下一難度，難度解鎖數與題目數都不寫死，從資料算出來）。
    同一難度內可自由選題，不排成線性關卡。
  - **作答頁**（原本的關卡練習）：左欄題目資訊（名稱／難度／成果類型／情境，觀察重點在
    回合 1 結束後才出現）＋回合狀態列；右欄多輪對話區（使用者／AI 兩種氣泡、AI 回覆中
    的等待狀態、失敗時可重試）＋輸入框（不預填、只有通用 placeholder）＋操作列（重開／
    要提示／提交成果，皆有確認視窗，文案依交接文件的建議）。
  - **提示區**：三級階梯提示（提醒要考慮什麼／帶空格的模板／完整範例），回合 1 結束後
    才有內容，每級要使用者自己點開；模板空格與範例的關鍵修改處都用 `<mark>` 標示。
  - **回合結果面板**：完成檢查（達標／未達標＋未達成的條件）、逐指標回饋列表（0／1／2／
    「未觀察到」四種標示，未觀察到不算 0 分、灰色呈現，可點擊依據跳到對話對應訊息並
    高亮）、依這題有啟用的向度顯示委託／描述／辨識／盡責評語、揭曉觀察重點、下一步按鈕
    （查看提示／再來一回合，已完成時加回題目列表）。因「要提示」而結束的回合，結果先
    不顯示，只在回合狀態列旁提示「上一回合已記錄」。
  - **AI 建議提交提示條**：回合 2 以後、使用者在該回合送出至少 2 則訊息後出現，可關閉。
  - 個人能力頁的「教學面練習紀錄」改成依交接文件規格（題目名稱／難度／完成狀態／回合數），
    點開可看各回合回饋，資料直接取自練習題引擎的即時狀態，不再是寫死的表格。
  - 把站內另一處沿用舊稱呼的「D4 審慎」統一改成文件與 `docs/4d-behaviors.md` 的正式用詞
    「D4 盡責」（個人資料頁的 4D 能力總覽與逐向度細分表）。
  - 移除題庫畫面（`screen-bank`）與舊的單次送出 UI（提示框＋4D 進度條＋檢查清單＋示範
    改寫），題庫原本的 7 題內容併入新的題目列表（依難度重新分組），另外新增 2 題補齊
    簡單／中等難度的題量。
- 練習題引擎（對話、評分、提示解鎖）皆為前端模擬：固定文案＋依回合數遞增的指標分數，
  沒有真的串 AI；並刻意讓整個瀏覽階段的「第一則」AI 回覆模擬失敗一次，展示重試 UI。

**為什麼：**
- 組員提供的交接文件把練習題的版面需求、各區塊顯示時機、狀態矩陣都定義清楚了，學生端
  要照這份規格把原本單題單次送出的 demo，改成真正的多輪對話練習流程，才能對齊後端
  之後要接的 API（對話、提示、結果、回合狀態）。
- 文件明確要求回合 1 不能出現觀察重點／提示／預填文字／示範答案，且「未觀察到」不能
  顯示成 0 分、不能用回合數暗示「越少越好」，這些都直接影響能不能點擊、顯示什麼，所以
  照規格重寫而不是在舊的單次送出 UI 上面疊加。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`，預設在「練習題」頁。
- 已用 Playwright 驗證：
  - 簡單／中等／困難三組的解鎖進度文字與鎖定狀態正確（困難預設鎖定，鎖定題目列不可點）。
  - 開一題全新的題目：回合 1 看不到觀察重點與提示區；送出訊息後出現「思考中」→（本次
    瀏覽階段第一則）模擬失敗＋可重試，重試後成功顯示 AI 回覆。
  - 「要提示」會先跳確認視窗，確認後直接進入回合 2、提示第 1 級自動展開、回合結果面板
    暫不顯示、回合狀態列旁出現「已記錄」提示；可再展開提示第 2 級。
  - 回合 1 直接「提交成果」（不經過提示）：確認視窗→提交面板（文字框預設空白，不會
    自動帶入 AI 回覆）→確認後立即顯示該回合結果面板，「重開」按鈕變成「再來一回合」。
  - 完成一題後再完成另一題「中等」題目，中等完成數達到 2 題時，「困難」難度即時從鎖定
    變成解鎖（不需重新整理頁面）。
  - 指標回饋的「查看對話中的依據」可點擊，會捲動到對話對應訊息並短暫高亮。
  - 個人資料頁「教學面練習紀錄」正確列出已開始練習的題目（題目名稱／難度／完成狀態／
    回合數），點擊可展開各回合的簡短回饋。
  - 既有畫面（我的課程、授課教師、同學名單置頂、競賽紀錄、設定、側邊欄「繼續練習」
    捷徑）重新測過都正常，主控台沒有新增的程式錯誤。

**還沒做完 / 下一步：**
- 對話、評分、提示解鎖目前都是前端固定邏輯，之後要接後端真正的 AI 對話與
  `docs/4d-behaviors.md` 對應的評分規則（AI 邏輯負責人之後會定案 `practice-plan.md`，
  屆時這裡的模擬評分要換成真的 API）。
- 交接文件裡多處「待定」目前都先選了一個合理預設（例如難度解鎖所需題數、AI 建議提交
  的觸發時機、提交面板是否提供「帶入最後一則 AI 回覆」按鈕暫不提供），等團隊討論定案
  後要回來調整，不要當成最終設計。
- 個人能力頁的「行為熟練度」「使用習慣報告」「全體平均比較」屬於文件標記的「之後」
  階段，這次先不做。
### 2026-10-11 · Claude Code（教師端：把額外加的功能寫進 system-flow 與 CHANGELOG）

**做了什麼：**
- 依 1008 決議（自己另外加的功能要通知大家並寫進 system-flow），把教師端「文件沒寫、會影響其他角色」的功能寫進 [system-flow.md](system-flow.md)（共用檔，需要相關的人 review）：回合怎麼推進（進行中 → 匿名投票 → 評分 → 老師按「開始第 N 回合」、可「結束第 N 回合」提前結束本回合、可「結束整場並評分」）、老師評分畫面與「確認評分／跳過評分」規則（有加減分一定要寫理由、公布後不能再改）、小組名單與手動拖拉調整、課程「老師直接加學生」與私人課程審核、課程「4D 能力成長」、題庫管理（難度、分類、老師自建題庫的新增修改刪除）。其中標「待確認」的是我自己決定、文件原本沒寫的（下一回合由老師按、可提前結束回合）。
- 其餘只在教師端、不影響其他角色的額外功能，列在下方，方便組員知道教師端目前有什麼。

**教師端額外功能清單（文件沒寫、只在教師端，不影響流程）：**
- **監控台**：「需要你注意」浮動按鈕（停滯、幻覺、空白面向、4D 偏弱）；集體知識地圖（心智圖／表格，面向可展開看每位同學的回答，流程文件把它標為「待討論」）；即時動態；班級 4D 與幻覺卡片（會議決議每則提示即時 4D 太貴已刪，這張卡的資料來源要再討論）；隊伍戰況卡片的解方覆蓋率與 AI 分數；「本題題目」區塊；推送引導卡範本（換視角、幻覺警示、空白區域）；分享代碼視窗。
- **評分與總覽**：頒獎台揭曉動畫、賽後亮點、下堂課建議、總覽 KPI、最終排名表、賽後集體知識地圖；評分作業的 4D 雷達圖（對照全班平均）。
- **課程**：首頁的課程統計與課程卡片；學生名單的「累積 4D 平均、出席次數」欄位。
- **介面與體驗**：設定頁（帳號、通知設定、競賽預設值的停滯警示門檻；0917 會議在討論通知設定是否保留）；互動音效（預設、鴨叫、放屁、打嗝四種風格）與全站點擊音；「畫面大小」（標準、大、投影）；側邊欄巢狀選單；背景裝飾與深色夜空風格。

**為什麼：**
- CLAUDE.md 規定改功能要同步修改 system-flow.md；1008 TO-DO 要求教師端自己加的功能通知大家。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，沒有程式碼變動。

**還沒做完 / 下一步：**
- `system-flow.md` 是共用檔，要請芷琳（競賽後端）、芊穎（學生端）、亭慧（AI 邏輯／評分）看過再合併，尤其「回合怎麼推進」與「老師評分畫面」兩段。
- 教師登入（信箱加密碼）仍未做。

### 2026-10-11 · Claude Code（課程 4D 統計＋課程管理：開設課程、加入與審核）

**做了什麼：**
- **課程 4D 統計（待辦第 4 項，docs/scoring-design.md 四）**：新增 `components/FourDStatsTable.jsx`，顯示一場競賽的「平均、高標（第 75 百分位）、低標（第 25 百分位）、中位數、標準差」，四個維度分開（滿分 25），並標出全班最弱的維度。`scoring.js` 新增 `courseFourDStats`，以每位學生各回合平均的 4D 分數計算。
  - 評分與總覽的總覽頁新增第四顆按鈕「班級 4D 統計」；老師按「確認評分」或「跳過評分」公布結果時，會把這場的名次與 4D 統計**寫入課程的過往競賽紀錄**（資料回存）。
  - 課程頁新增「4D 能力成長」頁籤：各場競賽的班級平均排在一起，標示與前一場相比的進退，點一場可看完整統計；「過往競賽紀錄」只放前三名與成員，4D 統計統一放在「4D 能力成長」，不重複。
- **課程管理（待辦第 5 項，docs/system-flow.md 三）**：
  - 首頁新增「＋ 開設課程」：必填課程名稱、課程介紹、公開／私人、人數限制、發布時間；選填結束時間（預設發布後半年）、價錢、標籤；有欄位檢查。新課程出現在首頁與側邊欄，自動產生 6 碼課程代碼。
  - 課程「學生名單」頁籤新增「邀請學生加入」（課程代碼、複製代碼／連結、QR Code）、「老師直接加入學生」（姓名＋信箱，人數滿了就不能加）、私人課程的「待審核的加入申請」（核准加入／拒絕，人數滿了不能核准）。首頁課程卡片會標「私人」與「N 個加入申請待審核」；學生人數、累計競賽場次隨之更新（課程資料改存數字，文字由 `courseLabels` 組出來）。
- 課程、過往競賽改由 `TeacherApp.jsx` 持有（`courses`、`pastCompetitions`）；`docs/api-teacher.md` 第 2 節依新功能改寫。

**為什麼：**
- 1008 決議前端以主線流程為準；system-flow 三寫了開設課程、加入與審核，scoring-design 四寫了競賽結束後要把 4D 統計寫入課程資料庫。

**怎麼跑起來 / 怎麼驗證：**
- 首頁 → 開設課程；課程 → 學生名單（邀請、加入、審核）；結束整場並評分 → 跳過評分／確認評分 → 總覽 → 班級 4D 統計 → 回課程看「4D 能力成長」與「過往競賽紀錄」；已用瀏覽器實測欄位檢查、人數上限、核准／拒絕、公布後寫入課程；`npm run build` 通過。

**還沒做完 / 下一步：**
- 資料都是假資料、重新整理會還原；學生用代碼加入的流程在學生端；統計用母體標準差、百分位用線性內插，需與後端確認。
- 新開設的課程沒有大綱、上課時間、學生名單的假資料，只顯示課程簡介與設定。

### 2026-10-11 · Claude Code（評分作業顯示小組最終回答）

**做了什麼：**
- 隊伍評分明細（`ResultsGrading.jsx`）最上面新增「小組最終回答」區塊（預設展開）：可切換回合，顯示該回合組內匿名投票選出的最終回答（誰的答案、幾票）與回答內容（摘要加立場、配套措施、各面向的解方原文），並註明評分 AI 只評這一份；方便老師對照 AI 的標記與分數加減分。假資料的回答內容由評分 AI 引用的原文串成（`data.js`）。
- 拿掉隊伍清單標題旁的「N / 5 隊有加減分」計數；`docs/api-teacher.md` 的 `finalAnswer` 加上 `fullText`。

**為什麼：**
- 老師要評分，必須看得到被評分的那份最終回答，不能只看到分數。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 結束整場並評分 → 點任一隊 → 最上面的「小組最終回答」；`npm run build` 通過。

**還沒做完 / 下一步：**
- 真實資料要由後端提供完整的最終回答全文；目前是假資料。

### 2026-10-11 · Claude Code（還原：每回合小組分數＝解方分數＋組 4D 分數）

**做了什麼：**
- 先前誤把每回合小組分數改成（解方 ＋ 組 4D）÷ 2（滿分 100），經教師端負責人確認 `scoring-design.md` 的公式本來就是相加，已改回：每回合小組分數 ＝ 解方分數（滿分 100）＋ 組 4D 分數（滿分 100）＝ 滿分 200；排名分數 ＝ 各回合小組分數的平均；最終排名分數 ＝ 排名分數 ＋ 老師調整（±10）。畫面與 `docs/api-teacher.md` 第 6.2 節一併還原，沒有上限 100 的截斷（只保證不小於 0）。

**為什麼：**
- 與 `docs/scoring-design.md` 七一致。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 結束整場並評分 → 隊伍卡片顯示「/ 200（AI）」，點「i」看公式；`npm run build` 通過。

**還沒做完 / 下一步：**
- `AI邏輯s.docx` 寫「三回合平均」，`scoring-design.md` 與 `system-flow.md` 寫「各回合平均」（預設二回合、可調），教師端以各回合平均為準。

### 2026-10-11 · Claude Code（評分作業與 scoring-design 再對齊）

**做了什麼：**
- **4D 改成每位組員各評一次**：隊伍明細的「4D 能力」區塊新增每位組員的 D1～D4 與個人 4D、小組平均（＝組員平均），以及每個維度一段 AI 評語；盡-1 資安隱私只扣被點名那位組員的盡責 −5（最低 0），再算小組平均（`scoring.js` 的 `fourDScore`、`data.js` 的 `memberFourD`）。
- **評分 AI 標記補齊**：新增「4D 不確定」（評分 AI 在兩個 4D 指標分數之間猶豫），並把「評分 AI 的標記」放到「老師評分」之前（文件寫「在評分頁面優先列出」）。
- **標明滿分**：每回合小組分數與隊伍卡片顯示「/ 200」，排名表欄位寫「排名分數（滿分 200）」，避免被誤以為滿分 100。
- `docs/api-teacher.md` 第 6 節的 4D、盡-1 欄位同步更新。

**為什麼：**
- 對照 `docs/scoring-design.md` 與 AI邏輯s 重新檢查，補上先前漏掉的 4D 個人分數、各維度評語、「不確定」標記與標記的順序。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 結束整場並評分 → 點 E 隊 → 看「評分 AI 的標記」與「4D 能力」；`npm run build` 通過。

**還沒做完 / 下一步：**
- 4D 每個指標的 0／1／2＋證據＋理由（描-5、委-1…）目前沒有逐項顯示，只顯示維度分數與評語；是否要讓老師看到指標明細需討論。
- 「排名分數＝三回合平均」（AI邏輯s.docx）與「各回合平均」（scoring-design.md）不一致，先以後者為準；課程 4D 統計（平均、高標、低標、中位數、標準差）還沒做。

### 2026-10-11 · Claude Code（評分與總覽依 scoring-design 改寫）

**做了什麼：**
- **計分改成依 `docs/scoring-design.md`**（`scoring.js`、`data.js` 的 `RESULT_TEAMS`）：每隊有多個回合（`rounds`），每回合小組分數 ＝ 解方分數（AI，滿分 100）＋ 組 4D 分數（組員個人 4D 的平均，四個維度各 25 分、滿分 100，盡-1 觸發盡責 −5）；排名分數 ＝ 各回合平均；最終排名分數 ＝ 排名分數 ＋ 老師調整（±10）。**4D 現在計入總分；互評改成純文字留言、不計分；移除「個別彈性加分」。**
- **老師評分（`ResultsGrading.jsx` 重寫）**：老師不能再改 AI 的 0／1／2 判斷（改成唯讀顯示），只能在排名分數上加減分（− ／ ＋ 按鈕，±10），**有加減分就要寫理由**（顯示在老師評價），評語選填。隊伍明細的區塊為：老師評分、評分 AI 的標記（不確定、疑似錯誤／無法確認、幻覺扣分、盡-1 扣分，供參考、不用逐項確認）、各回合分數（含各回合最終回答與投票結果）、4D 能力、AI 解方評分明細（可切換回合）、各組互評留言。隊伍清單卡片改顯示 AI 排名分數、老師調整、AI 標記數。
- **公布流程（`Results.jsx`）**：拿掉「逐隊確認」與兩階段公布；頁面上方改成「跳過評分」「確認評分」兩顆按鈕，有隊伍加減分但沒寫理由時「確認評分」會停用並提示是哪一隊。按下任一顆後才計算最終排名、解鎖總覽，再按「揭曉名次」依序揭曉前三名。最終排名表改成：解方、4D（各回合平均）、排名分數、老師調整（含理由）、最終分數。
- 集體知識地圖改用每隊最後一回合的最終回答；`docs/api-teacher.md` 第 6 節依新流程與公式重寫。

**為什麼：**
- 1008 決議前端以 1004 主線流程為準；`scoring-design.md`（七、八）規定總分＝解方＋組 4D、老師只在排名分數上加減 ±10 並寫理由、可跳過，且互評是文字留言，與我先前依對話做的版本（互評 0～10 分、4D 不計分、個別加分、兩階段公布）不同。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 課程 → 發起競賽 → 開始監控 → 結束整場並評分 → 點隊伍加減分、寫理由 → 確認評分 → 揭曉名次；已用瀏覽器實測加分、缺理由時停用確認、確認後揭曉與最終排名表（E 隊 +3 → 130.3 排第一）；`npm run build` 通過。

**還沒做完 / 下一步：**
- 回合資料、4D 分數都是假資料；組 4D 要由後端依各組員個人 4D 計算。
- 「跳過評分」的確認視窗與流程細節（例如是否仍保留老師評語）文件沒有寫，需確認；調整分數目前只允許整數。

### 2026-10-11 · Claude Code（監控台加入回合制）

**做了什麼：**
- 監控台（`Arena.jsx`）依 `docs/system-flow.md` 加入回合：標題下顯示「共 N 回合・每回合 M 分鐘」與回合進度（回合 1 進行中／投票中／評分中／✓ 已完成、回合 2 尚未開始…）。
- 每回合流程：進行中（每回合時限倒數）→ 時間到進入組內匿名投票（示意 60 秒）→ 評分 AI 評分（示意 4 秒）→ 回合結束，出現「開始第 N 回合」按鈕，老師按了才開始下一回合（倒數重設，知識地圖、提醒重來，因為每回合學生的對話記憶清空）→ 最後一回合評分完顯示「所有回合都結束，前往評分」。每個階段都會寫進即時動態。
- 新增「結束第 N 回合」按鈕（只在回合進行中可按，會先確認）：提前結束**這一回合**，直接進入組內匿名投票，之後照常評分；原本的「結束並評分」改名「結束整場並評分」，避免被誤會成只結束第一回合。
- 倒數標籤依階段變化（本回合剩餘／匿名投票剩餘／AI 評分中／回合結束）；只有「進行中」才能暫停、加時、推送引導卡；「結束並評分」隨時可按，提前結束整場。
- 從監控台跳去看隊伍詳情再回來，回合進度會接著（暫存在模組層級），不會重來。
- `docs/api-teacher.md` 補上 `round` 欄位、`POST …/rounds/next`、`round.changed` 事件。

**為什麼：**
- 1008 決議前端以 1004 的主線流程為準：一場競賽有多個回合，每回合結束後先投票、再 AI 評分。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 課程 → 發起競賽（把每回合時間調到 5 分鐘比較快）→ 開始監控，等倒數結束；我用加速時間測過完整流程：回合 1 → 投票 → 評分 → 開始回合 2 → 全部結束；`npm run build` 通過。

**還沒做完 / 下一步：**
- 下一回合是老師按才開始、老師可以提前結束本回合，這兩點文件都沒寫，需確認（確認後要寫進 `docs/system-flow.md`）；投票、評分的時間是示意。
- 評分與總覽頁還沒有「每回合」的分數與最終回答（待辦第 3 項）。

### 2026-10-11 · Claude Code（發起競賽表單依 system-flow 六修改）

**做了什麼：**
- 發起競賽視窗（`CourseDetail.jsx`）依 `docs/system-flow.md` 六改成：選題（分類 → 題目）、**回合數**（預設 2，加減鈕 1～5）、**每回合時間**（預設 20 分鐘，加減鈕 5～60、每次 5 分鐘）、**發布時間**（立即發布／排程發布，排程用日期時間選擇，必須是現在之後）、**其他說明**（選填、最多 300 字）、分組摘要（顯示目前分組，可到「小組名單」調整）、賽場代碼與 QR Code。拿掉原本固定的「題目數量 1 題」「時間限制 20 分鐘」。
- 按鈕依發布時間變化：立即發布是「完成並開始監控」；排程發布是「完成（排程發布）」，不會進監控台，而是在課程頁頂端出現「已排程的競賽」，可「取消排程」或「現在就開始」。
- 監控台標題下改顯示「共 N 回合・每回合 M 分鐘」，題目區塊會顯示老師的補充說明。
- `data.js`：移除 `FIXED_TIME_LIMIT`，新增 `DEFAULT_ROUNDS`、`DEFAULT_TIME_LIMIT`、`ROUND_LIMITS`、`TIME_LIMITS`；`docs/api-teacher.md` 的「發起競賽」一節同步改寫。

**為什麼：**
- 1008 決議前端以 1004 的主線流程為準；原本的固定 1 題、20 分鐘是舊版做法，與 system-flow 不一致。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 課程 → 發起競賽，調整回合數與時間、選排程、填說明後按完成；`npm run build` 通過。

**還沒做完 / 下一步：**
- 監控台目前還是單一倒數，尚未有「第幾回合」與回合切換（待辦清單第 2 項）。
- 回合上限 5、時間 5～60 分鐘是前端暫訂，需確認；排程時間到自動發布要等後端。

### 2026-10-10 · Claude Code（監控台：隊伍戰況成為主畫面，「需要你注意」改成浮動按鈕）

**做了什麼：**
- 監控台（`Arena.jsx`）拿掉右邊的「需要你注意」欄，「隊伍戰況」改成佔滿整個主畫面，隊伍卡片依寬度自動排列（1920 寬時五隊排成一列）。
- 「需要你注意」改成左下角的圓形浮動按鈕：有待處理事項時是琥珀色鈴鐺、右上角紅色數字、會輕輕脈動；全部處理完變成綠色打勾。點按鈕在上方跳出小視窗，內容與操作（發提示、查看隊伍、推送引導卡、先不處理）跟原本一樣；點視窗外面、按 Esc 或右上 × 關閉。按鈕與視窗用 `createPortal` 掛到 body，不受畫面切換動畫影響。
- 放左下角是因為右下角是「學生端會看到的提示」預覽框會跳出來的位置；頁面底部留白，捲到底時內容不會被按鈕蓋住。

**為什麼：**
- 教師端負責人希望隊伍戰況是監控台主角，提醒收成按鈕、需要時再打開，畫面不要被固定欄位占滿。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 課程 → 發起競賽 → 開始監控，點左下角的鈴鐺；`npm run build` 通過。

**還沒做完 / 下一步：**
- 新提醒出現時，按鈕只更新數字，沒有另外的聲音或彈出提示；若希望更醒目可以再加。

### 2026-10-10 · Claude Code（首頁課程卡片重新排版）

**做了什麼：**
- 首頁課程卡片（`TeacherHome.jsx`）重新排版：左上是課程圖示，右邊是學期標籤與課名；中間三行資訊（人數、上課時間、競賽場次）各配一個小圖示、左邊對齊；最下面是「進入課程」。拿掉原本課名與資訊之間的大空白、資訊行中間的「·」和左邊的色條；三張卡片高度一致、底部對齊。
- `data.js` 的 `COURSES` 把 `cardMeta`（兩行文字）拆成 `students`、`schedule`、`competitions` 三個欄位。

**為什麼：**
- 教師端負責人覺得原本的卡片配置怪（課名與資訊之間空太大、資訊行的排列不整齊）。

**怎麼跑起來 / 怎麼驗證：**
- 教師端首頁；`npm run build` 通過。

**還沒做完 / 下一步：**
- 無。

### 2026-10-10 · Claude Code（教師端整體放大，適合投影展示）

**做了什麼：**
- 新增「畫面大小」（`uiScale.js`）：用 CSS `zoom` 套在 `<html>` 上，整個教師端（含彈窗）的文字、間距、圖示一起等比放大。三段：標準 100%、大 125%（預設）、投影 150%；設定頁「介面效果」可切換，選擇記在 localStorage；離開教師端時會還原，不影響其他頁面。
- 用 `vh` 算高度的地方（整頁最小高度、彈窗與動態列表最大高度）改成除以 `--ui-zoom`，放大後才不會比視窗高。

**為什麼：**
- 系統要放在大投影幕上展示給別人看，文字太小；與其逐一改上千個字級，整頁等比放大最一致，而且可以依場地選大小。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 設定 → 介面效果 → 畫面大小，選標準／大／投影；在 1920×1080 下逐頁檢查首頁、課程、發起競賽視窗、監控台、知識地圖視窗、評分作業，沒有橫向溢出；`npm run build` 通過。

**還沒做完 / 下一步：**
- `zoom` 不會改變媒體查詢（響應式斷點）的判斷，在較窄的螢幕（例如 1366 寬）選「投影」時，版面可能比預期擠；投影機通常是 1920 寬，影響不大。
- 部分極小的標籤字（約 9～10px）放大後仍偏小，若還想再清楚，可以再逐項調大字級。

### 2026-10-10 · Claude Code（評分作業改成收合區塊、字放大）

**做了什麼：**
- 評分作業的隊伍明細（`components/ResultsGrading.jsx`）改成收合式：每個區塊只留一條標題列（區塊名稱＋一句重點數字），點一下才展開細節。區塊依序是：需要你確認、分數組成與 4D 能力、小組最終投票、各組互評、A 基本要求、B 涵蓋面向、C 新面向加分、D 幻覺扣分、評語與加分。例如「B 涵蓋面向　35.0 / 70」、「各組互評　平均 8.5 / 10」。
- 預設只展開「需要你確認」（有待處理項目時），其餘收起；右上有「全部展開／全部收合」。
- 整頁字級放大（內文約 13～14.5px、區塊標題 16px、總分 40px、涵蓋深度 0/1/2 按鈕加大）。

**為什麼：**
- 教師端負責人覺得評分作業畫面太亂、字太小；改成先看重點、要覆核再展開。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 結束並評分 → 點任一隊；`npm run build` 通過。

**還沒做完 / 下一步：**
- 無。

### 2026-10-10 · Claude Code（假資料的 11 位同學改名）

**做了什麼：**
- `data.js` 裡出現在小組名單／競賽假資料的 11 位同學改名（全部出現的地方一起換，包含學生名單、各隊成員、對話紀錄、知識地圖回答、最終投票、賽後亮點、過往競賽紀錄）；`docs/api-teacher.md` 的範例名字同步。對照（依小組順序）：
  A 隊 陳阿哲→劉亭慧、林雅婷→劉曉慧、王品文→劉惠；B 隊 吳建宏→林庭慧、張書豪→劉傑米；C 隊 王志明→劉庭、劉亭慧→劉孝慧；D 隊 黃冠廷→劉美慧、吳雅婷→劉婷婷；E 隊 許庭瑜→劉尹慧、林佳蓉→劉昕慧。
- 原本的「劉亭慧」（C 隊）與新名字的「劉亭慧」重名，所以改名時是一次對照替換，不會被換兩次。
- 舊的 CHANGELOG 紀錄裡的名字沒有改（保留當時的樣子）；`prototypes/` 裡的舊原型也沒有動。

**為什麼：**
- 教師端負責人指定要用這組名字當示範資料。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 課程 → 小組名單、學生名單，以及監控台、評分作業；`npm run build` 通過。

**還沒做完 / 下一步：**
- 無。

### 2026-10-10 · Claude Code（小組名單可手動調整）

**做了什麼：**
- 課程「小組名單」頁籤右上角新增「手動調整」：進入編輯後，直接拖拉同學的名字方塊到別的小組（瀏覽器原生拖放），另有「＋ 新增小組」、「取消」「完成」。按「完成」才存檔，空的小組會被移除，剩下的依序重新命名成 A、B、C…；調整過後「分組方式」會顯示「手動調整」。沒有「重新隨機分組」功能。
- 分組狀態放在 `TeacherApp.jsx`（`groups`、`groupMode`），切換頁籤或畫面後調整結果還在；`docs/api-teacher.md` 補上 `PUT /courses/:courseId/groups`。

**為什麼：**
- 預設是系統隨機分組，但老師常需要依實際狀況調整。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 任一課程 → 小組名單 → 手動調整，把某位同學的名字方塊拖到別組後按「完成」；`npm run build` 通過。

**還沒做完 / 下一步：**
- 調整後的分組目前只顯示在小組名單，監控台與評分作業仍是原本的假資料，接後端後才會真的套用到競賽；競賽開始後能不能再改分組需要討論。

### 2026-10-10 · Claude Code（課程新增「小組名單」頁籤）

**做了什麼：**
- 課程詳情（`CourseDetail.jsx`）在「學生名單」後面新增「小組名單」頁籤：用最單純的文字一行列一組（例如「A 隊：陳阿哲、林雅婷、王品文」），不用卡片也不上色，並標示「分組方式：系統隨機分組」。
- 分組資料用 `data.js` 的 `COURSE_GROUPS`，直接取自競賽假資料 `RESULT_TEAMS` 的隊伍與成員，所以跟監控台、評分作業看到的分組一致（只放一份資料）。
- `docs/api-teacher.md` 補上 `GET /courses/:courseId/groups`。

**為什麼：**
- 老師需要在課程裡看到學生怎麼分組；先預設為系統隨機分組。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 任一課程 → 小組名單；`npm run build` 通過。

**還沒做完 / 下一步：**
- 目前只能看、不能改；課程之間的學生名單與小組名單都還是同一份假資料。要做「重新隨機分組」「手動調整」再補。

### 2026-10-10 · Claude Code（組員投票改成匿名）

**做了什麼：**
- 評分作業的「小組最終投票」（`ResultsGrading.jsx`）改成匿名：只顯示得票最高的最終回答與票數（例如「2 / 3 票」），不再列出誰投給這份答案，也沒有「（自己）」標記。
- `data.js` 的 `finalVote` 由 `voters`（投票者名單）改成 `votes`（票數）；`docs/api-teacher.md` 同步修改，並註明後端不要回傳投票者身分。

**為什麼：**
- 依最新的會議記錄（1001／1004）：匿名投票誰的結果比較好，當做這組的最終回答。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 結束並評分 → 點任一隊，看「小組最終投票」；`npm run build` 通過。

**還沒做完 / 下一步：**
- 同票怎麼決定仍待確認。

### 2026-10-10 · Claude Code（新增教師端 API 清單草稿）

**做了什麼：**
- 新增 [api-teacher.md](api-teacher.md)：依教師端目前每個畫面與假資料（`frontend/src/pages/teacher/`）整理出需要的 API，包含通用約定、登入與個人資料、課程、題庫與分類、發起競賽、即時監控台與隊伍詳情、評分與總覽（含總分公式）、即時推播（WebSocket／SSE），以及「畫面 ↔ API」對照表。欄位名稱沿用前端現有命名。

**為什麼：**
- 後端要先知道教師端需要哪些 API 才能開始設計資料庫與開發；CLAUDE.md 規定要先訂 API 規格、前後端確認後再各自平行開發。

**怎麼跑起來 / 怎麼驗證：**
- 直接閱讀 `docs/api-teacher.md`；沒有程式改動。

**還沒做完 / 下一步：**
- 這份是草稿，需要後端確認通用約定（驗證方式、命名、即時推播用 WebSocket 或輪詢）；文件最後一節列了 8 個待討論的問題（投票、老師評分是否可略過、4D 是否計分、回合數、排程發布、分類歸屬等）。
- 學生端 API 不在這份文件裡。

### 2026-10-10 · Claude Code（鴨叫聲改用真實音檔）

**做了什麼：**
- 「鴨叫聲」風格從程式合成改成使用組員提供的音檔 `assets/sounds/duck.mp3`（freesound，約 3 秒，聲音只在 0.15～0.5 秒，所以只取 0.4 秒）；五個事件用不同速度（音高）與次數組合。原本程式合成的鴨叫（`quack`）已移除。
- 現在預設提示音之外，鴨叫聲、放屁聲、打嗝聲三種風格都是真實音檔（`sound.js` 的 `SAMPLE_THEMES`）。

**為什麼：**
- 教師端負責人提供了真實的鴨叫音檔，比合成的更像。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 設定 → 音效風格 → 鴨叫聲，點選會試聽；`npm run build` 通過。

**還沒做完 / 下一步：**
- 音檔授權請確認可用於專案。

### 2026-10-10 · Claude Code（音效風格新增打嗝聲）

**做了什麼：**
- 音效風格新增「打嗝聲」：用組員提供的音檔 `assets/sounds/burp.mp3`（freesound，約 0.9 秒，聲音只在前面一小段，所以只取 0.08 秒起的 0.3 秒）。點擊、成功、刪除、切換、揭曉五個事件各用不同的速度（音高）與次數組合；設定頁「音效風格」多了第四個選項，並會預載音檔。
- 放屁聲與打嗝聲共用「真實音檔」的播放機制（`sound.js` 的 `SAMPLE_THEMES`），之後要再加新的音檔風格，照 `THEMES` 增加一組即可。

**為什麼：**
- 教師端負責人想要更多有趣的音效選擇。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 設定 → 互動音效 → 音效風格 → 打嗝聲，點選會試聽；`npm run build` 通過。

**還沒做完 / 下一步：**
- 音檔授權請確認可用於專案。

### 2026-10-10 · Claude Code（每個點擊動作都有音效）

**做了什麼：**
- 點擊音效（`TeacherApp.jsx`）原本只有指定的幾種按鈕／卡片會發聲，而且彈窗裡的點擊會漏掉（彈窗掛在 body 底下，不在 `.app` 裡）。改成在整個 document 監聽 click：按鈕、連結、頁籤、下拉選單、勾選框／單選鈕、`role="button"` 的列，以及任何游標是 pointer 的可點擊卡片或列，都會發聲，彈窗裡的按鈕與點背景關閉也有。
- 建立、刪除、暫停、加時、公布名次等有自己音效的重要動作，只會聽到重要動作的聲音，不再疊一聲點擊音（`sound.js`：點擊音延後一個 tick 才播，同一次點擊若接著播了重要音效就取消）。
- 文字框、純文字、被停用的按鈕不發聲；包著勾選框／單選鈕的 label 只算一次，不會連響兩聲。

**為什麼：**
- 教師端負責人希望每個點擊動作都有回饋音；用「游標是 pointer」當通用判斷，之後新增的可點擊元素也不用記得手動接音效。

**怎麼跑起來 / 怎麼驗證：**
- 教師端各畫面與彈窗內點按鈕、卡片、頁籤、選項；在設定頁切換音效風格可聽到不同聲音；`npm run build` 通過。

**還沒做完 / 下一步：**
- 無。

### 2026-10-10 · Claude Code（互動音效新增鴨叫聲、放屁聲）

**做了什麼：**
- `sound.js` 新增兩種音效風格：鴨叫聲（`quack`，Web Audio 即時合成）、放屁聲（使用兩個真實音檔 `assets/sounds/fart-long.mp3`、`fart-short.mp3`，來源是組員提供的 freesound／mikrotop22 音檔；長的那個只取前段並淡出，並依事件調整速度與音量）。五個事件（點擊、成功、刪除、切換、揭曉解鎖）在每種風格下各有對應聲音；原本的提示音保留為「預設提示音」。
- 設定頁「介面效果」多了「音效風格」三選一，點選時會先試聽，選擇存在 localStorage；關閉互動音效時這一列會變灰、不能選。

**為什麼：**
- 教師端負責人希望課堂氣氛輕鬆一點，音效可以有趣的選擇。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 設定 → 互動音效 → 音效風格，點「鴨叫聲」「放屁聲」試聽；`npm run build` 通過。

**還沒做完 / 下一步：**
- 鴨叫聲是程式合成的、比較像卡通風，若要更逼真也可以換成真實音檔；音檔授權請確認可用於專案。每個按鈕都會發聲，若覺得太吵可以只保留成功／刪除等重要動作的聲音。

### 2026-10-10 · Claude Code（監控台顯示本題題目）

**做了什麼：**
- 監控台頂端控制列下方新增「本題題目」區塊（`Arena.jsx`）：顯示情境背景與「兩難」一句話張力，右上角「看完整題目」可展開角色與立場、資訊落差／限制。
- 發起競賽時把選好的整份題庫帶進監控台（`CourseDetail.jsx` 的 `onStartArena` 多傳 `caseData`），所以題目內容是真的題庫內容，不是寫死的。

**為什麼：**
- 老師在監控台也需要隨時看到這場競賽的題目，不用回去翻題庫。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 課程 → 發起競賽 → 選任一分類的題目 → 開始監控；`npm run build` 通過。

**還沒做完 / 下一步：**
- 「已知幻覺陷阱」與「完整解方檢查清單」屬於評分用的答案，刻意不放在監控台的題目區塊；若老師也想在這裡看，再另外討論。

### 2026-10-10 · Claude Code（監控台即時心智圖：每個面向長出同學的回答分支）

**做了什麼：**
- 監控台「集體知識地圖」的心智圖（`components/KnowledgeMap.jsx`）改成左右展開：議題在中間，每個面向是一個分支節點，節點再長出分支，每條分支是一位同學在這個面向的回答（同學姓名、隊伍色點、回答摘要）。連線改成量測版面位置後畫平滑曲線，分支多寡、視窗寬窄都接得起來；寬度不足（約 720px 以下）改成上下堆疊、不畫線。
- 回答預設全部收起來，點某個面向節點才展開它的回答（再點一次收起），右上角有「全部展開回答／全部收起」；收著的面向有新回答進來時，節點上會標「新回答」，點開就消失。
- `data.js` 的 `KMAP_INITIAL` 每個面向多了 `answers`（各隊代表回答），`LIVE_EVENT_POOL` 的即時事件多了 `who`、`answer`；`Arena.jsx` 收到新面向事件時，會把回答一起加進地圖，新分支有彈出動畫與發光連線。
- 地圖視窗加寬到 1120px 以容納分支。

**為什麼：**
- 老師看地圖時不只想知道哪隊涵蓋了哪個面向，也想直接看到是哪位同學說了什麼，來決定要不要推送引導卡。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 課程 → 發起競賽 → 開始監控 → 「集體知識地圖」；等幾秒可看到新事件長出新分支；`npm run build` 通過。

**還沒做完 / 下一步：**
- 回答內容目前是假資料；接後端後要由評分 AI 從各同學的對話中摘要出每個面向的回答。同一隊同一面向目前只顯示一位同學的回答。

### 2026-10-04 · Claude Code（老師自建的題庫可以修改）

**做了什麼：**
- 題庫詳情視窗裡，老師自己建立的題庫多了「修改這個題庫」按鈕（`BankManage.jsx`），打開跟「新增題庫」同一份表單並帶入原本的內容，按「儲存修改」直接更新（`TeacherApp.jsx` 新增 `handleUpdateCase`）。建立時自動補的「（尚未填寫…）」佔位文字，修改時會還原成空白。
- 系統內建題庫不能修改也不能刪除，視窗裡會註明。

**為什麼：**
- 老師新增題庫後常需要補內容或修正，不能只能刪掉重建。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 題庫管理 → 點「團隊留任 vs 派遣轉正」→ 修改這個題庫 → 儲存；`npm run build` 通過。

**還沒做完 / 下一步：**
- 修改後的題庫目前只存在畫面記憶體，重新整理會還原；若已被某場競賽選用，修改是否影響該場競賽，接後端時再決定。

### 2026-10-04 · Claude Code（老師可自行新增、刪除題庫分類）

**做了什麼：**
- 分類清單改放在 `TeacherApp.jsx` 的 state（`categories`），`data.js` 的 `CATEGORIES` 只當預設值；側邊欄、題庫管理、新增題庫表單、發起競賽選題都改讀這份清單。
- 新增分類：側邊欄「依分類」底下的「＋ 新增分類」（題庫管理頁內不再放這顆按鈕），輸入名稱（最多 12 字、不可重名）並選顏色，建立後直接跳到該分類。自訂分類使用通用的資料夾圖示。
- 刪除分類：進入某分類後，右上角有「刪除此分類」；裡面的題庫不會被刪掉，會移到內建的「未分類」（`UNCATEGORIZED`，只有裡面有題庫時才出現，不能刪除）。

**為什麼：**
- 教師端負責人希望分類由老師自己增減，不要寫死。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 側邊欄「題庫管理」→ 依分類 → 新增分類／刪除分類；`npm run build` 通過。

**還沒做完 / 下一步：**
- 目前還不能重新命名分類，也不能把單一題庫移到別的分類（題庫沒有編輯功能）；資料都只存在畫面記憶體，重新整理會還原。

### 2026-10-04 · Claude Code（題庫管理的分類／難度改放側邊欄）

**做了什麼：**
- 側邊欄「題庫管理」可展開成「依分類」「依難度」，再展開各分類／各難度（旁邊顯示題數），點項目就直接看該類題庫；點「題庫管理」本身則看全部題庫。
- 題庫管理頁不再顯示大卡片與「依難度／依分類」切換，只留一條標題列加題庫清單；選的是哪一類由 `TeacherApp.jsx` 的 `bankFilter` 保存。清單是空的時候，畫面中間仍有「＋ 新增○○題庫」按鈕；新增題庫後會自動跳到它所屬的分類／難度。
- 分類圖示：原本的表情符號換成六個線條小圖示（`icons.jsx` 的 `CategoryIcon`／`CategoryBadge`，放在分類色的淡底圓角小方塊裡），用在題庫管理的標題列與發起競賽的分類按鈕。
- 難度清單移到 `data.js` 的 `BANK_LEVELS`（側邊欄與題庫管理共用），並刪掉不用的大卡片樣式。

**為什麼：**
- 教師端負責人覺得題庫管理頁的大卡片不好看，分類與難度的選擇放在側邊欄更簡潔。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 側邊欄「題庫管理」→ 依分類／依難度 → 點任一項目；`npm run build` 通過。

**還沒做完 / 下一步：**
- 無。

### 2026-10-04 · Claude Code（總分改成沒有權重，加入別組互評）

**做了什麼：**
- 總分算法改成「解方分數（滿分 100）＋ 別組給的互評平均（0～10 分）＋ 老師個別加分（0～10 分）」，直接相加、沒有權重（`scoring.js` 的 `computeScores`、新增 `peerAverage`）。三項滿分加總 120（`SCORE_MAX`，用來畫分數組成長條）；移除 `SCORE_WEIGHTS`。
- 4D 能力不再計入總分，只在雷達圖與最終排名表的「4D（參考）」欄顯示。
- `data.js` 的 `RESULT_TEAMS` 每隊的 `peerAvg` 換成 `peerRatings`（其他四組各給的分數與留言，目前是假資料）；評分作業的隊伍明細新增「各組互評」區塊，總分公式小視窗、分數組成長條與最終排名表都同步更新。

**為什麼：**
- 學生可以用小組身份互評，總分要納入別組的評分，且不再使用權重。

**怎麼跑起來 / 怎麼驗證：**
- 教師端 → 結束並評分 → 點任一隊，看「各組互評」與總分旁「i」的公式；A 隊：解方 60.0 ＋ 互評 8.5 ＝ 68.5；`npm run build` 通過。

**還沒做完 / 下一步：**
- 「4D 不計入總分」是我的判斷，要與組員確認；若要計入，在 `computeScores` 加一項即可（4D 平均是 0～100，要先決定怎麼換算）。
- 互評分數範圍是 0～10；是否能評自己組、是否允許小數，需與學生端確認。

### 2026-10-04 · Claude Code（題庫新增「分類」，發起競賽改從分類挑題）

**做了什麼：**
- `data.js` 新增 `CATEGORIES`（供應鏈與營運、人力資源與勞動、行銷與定價、財務與投資、科技與資安、品牌與公關），每個題庫多一個 `category` 欄位；原本的 `industry` 改當作「產業」細項。移除沒在用的 `CASE_OPTIONS`。
- 題庫管理（`BankManage.jsx`）上方新增「依難度／依分類」切換；依分類時是分類大卡片，點進去才看題庫，新增題庫會自動帶入該分類。新增題庫表單多了「分類」下拉選單，題庫卡片與詳情也會顯示分類。
- 把學生端原型裡已建好的兩個競賽情境「老字號手搖飲品牌轉型兩難」（行銷與定價）、「新創公司募資兩難」（財務與投資）放進題庫（鑽石難度）；情境、角色與兩難張力取自原題內容。學生端的 bank1～5 是單題提示練習、不是兩難案例，沒有放進來。
- 發起競賽（`CourseDetail.jsx`）：原本的案例下拉選單改成「先選分類、再從該分類挑一題」，題目來源是題庫管理裡的真實題庫（含老師自建），選好的題目會帶到監控台標題；題目太多時，題目清單會變成可捲動（最高約 300px）。

**為什麼：**
- 老師發起競賽時是從題庫挑題，題庫除了難度也要能依分類整理與挑選。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 教師端 → 題庫管理切到「依分類」；課程 → 發起競賽 → 切換分類挑題 → 開始監控；`npm run build` 通過。

**還沒做完 / 下一步：**
- 分類清單是暫訂的六類，要與組員確認；目前共 6 題，科技與資安、品牌與公關仍是空的。
- 發起競賽只能選單一題目；之後若要一場多題再調整。

### 2026-10-04 · Claude Code（評分作業新增「小組最終投票」）

**做了什麼：**
- 評分作業的隊伍明細（`components/ResultsGrading.jsx`）新增「小組最終投票」區塊，放在分數組成與「需要你確認」之間：只顯示得票最高的「最終回答」（答案摘要、得票數、票數長條、誰投給它，投自己會標「自己」），落選的答案不顯示；同票時才會把同票的答案都列出來。
- `data.js` 的 `RESULT_TEAMS` 每隊新增 `finalVote`（候選答案與投票者），目前是假資料；樣式在 `teacher.css` 最後面（`.rs-vote*`）。

**為什麼：**
- 競賽流程是組員各自作答、投票選出最好的一份當作該隊最終回答，AI 只評這一份；老師覆核時需要看到最終回答是怎麼選出來的。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 教師端 → 課程 → 發起競賽 → 開始監控 → 結束並評分 → 點任一隊，往下看「小組最終投票」；`npm run build` 通過。

**還沒做完 / 下一步：**
- 同票時怎麼決定還沒定案（目前畫面只標「同票」，不選出最終回答）。
- 會議紀錄曾提到可能廢掉投票、改成「以 AI 評分最高的為基底再補充」，但競賽流程與 AI邏輯s 仍寫投票，需與組員確認；票數也是假資料，之後要接學生端真實投票。

### 2026-10-10 · Claude Code（協助 AI 邏輯負責人，確認 AI 模型供應商）

**做了什麼：**
- [CLAUDE.md](../CLAUDE.md)「技術棧」新增一行：回答 AI、評分 AI、4D 行為偵測 AI 皆使用 Anthropic（Claude）。
- `discuss/practice-module` 分支的 `plan-system-overview.md`、`plan-practice-module.md` 原本記為
  「AI 回答用 OpenAI API」，已在該分支加一筆修正提交。

**為什麼：**
- AI 邏輯負責人確認模型供應商，寫進 CLAUDE.md 讓所有組員與 AI 助理都看得到，避免沿用舊的 OpenAI 紀錄。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 無。

### 2026-10-10 · Claude Code（協助 PM，更新 PR 合併規則）

**做了什麼：**
- [CLAUDE.md](../CLAUDE.md) Git 規則：原本「每個 PR 需要至少一人 review 才能合併」，改成依影響範圍決定——
  只動到自己範圍內的檔案可以自己 merge；動到共用檔案、別人範圍內的檔案，或改動會讓別人要跟著改的，
  要請受影響的人 review。仍然要開分支、發 PR，不直接 push 到 `main`。
- 新增「負責範圍」段落：每位成員範圍內的檔案，以及需要 review 的共用檔案清單。

**為什麼：**
- 組員已討論決定：小改動都等別人 review 太慢；只有會影響到其他人的改動才需要 review。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 負責範圍表裡的路徑若跟實際分工不符，請各自修正（修改 `CLAUDE.md` 屬於共用檔案，要請人 review）。
- 後端資料夾結構定案後，把筠靈、芷琳的範圍改成實際路徑。

### 2026-10-10 · Claude Code（協助 AI 邏輯負責人，練習題流程對齊計畫書）

**做了什麼：**
- [docs/system-flow.md](system-flow.md) 練習題段落：把「能力分析（還沒確定）：前 2D 看前幾次 prompt、
  後 2D 看後幾次 prompt」改成跟練習題計畫書（`discuss/practice-module` 分支 `docs/practice-plan.md`）一致：
  回合制（回合 1 診斷、回合 2 以後學習）、每回合結束看整段對話評一次、每題只評適用指標、
  「完成」與「熟練度（取回合 1）」分開記錄。

**為什麼：**
- AI 邏輯負責人確認練習題的評分方式以計畫書為準，依 CLAUDE.md 規則同步更新主線流程。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 教學模式（練習題）的評分規格待補進 `docs/scoring-design.md`。

### 2026-10-08 · Claude Code（協助 AI 邏輯負責人，確認「個人結果」定義）

**做了什麼：**
- 確認「個人結果」＝每位學生該回合聊天室中的最終結果（回答題目的最終解方），也就是組內投票的候選。
- [docs/system-flow.md](system-flow.md) 競賽中的匿名投票底下補上這個定義；
  [docs/scoring-design.md](scoring-design.md) 移除「⚠️ 待確認」標記。

**為什麼：**
- 完成上一則紀錄的待確認事項，讓主線流程與評分規格的定義一致。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 已完成上一則的待確認事項。

### 2026-10-08 · Claude Code（協助 AI 邏輯負責人，評分規格對齊系統主線流程）

**做了什麼：**
- [docs/scoring-design.md](scoring-design.md) 依 [docs/system-flow.md](system-flow.md) 對齊：
  - 第一節「流程」改為「評分相關的流程摘要」，註明完整流程以 `system-flow.md` 為準。
  - 回合數改為「預設二回合，老師可調整」；排名、個人 4D 能力報表、課程統計的「兩回合平均」
    改為「各回合平均」；補上每回合時間預設 20 分鐘、投票一分鐘。
  - 主線流程沒有「每人提交個人結果」這一步，改用「個人結果＝每位學生該回合聊天室中的最終結果
    （組內投票的候選）」，盡-4 與通用判斷規則的用詞跟著修改。
  - 老師評分新增「跳過評分」：等同所有組調整 0 分，不需要填理由。
- 合併最新 `main` 進本分支，解決 CHANGELOG 衝突（兩邊紀錄全部保留）。

**為什麼：**
- 依 CLAUDE.md 新規則，文件要跟系統主線流程一致。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- ⚠️ 待確認「個人結果」的具體形式（學生自己選定聊天室中的哪一則，或另外送出一份），
  確認後要同步更新 `system-flow.md` 與 `scoring-design.md`。

### 2026-10-08 · Claude Code（協助學生端 frontend 負責人，授課教師資訊、名單置頂、字體與首頁改版）

**做了什麼：**
- 課程詳情頁新增「授課教師」：跟同學名單一樣每列最多 3 位、同樣的頭貼＋姓名卡片樣式，
  點擊進入新增的「教師詳情」畫面，顯示該教師的職稱／系所／Email，以及「開過的課程」
  （目前有開課的課程 + 過往課程紀錄）。`COURSES` 的 `teacher` 欄位改成 `teacherIds`
  陣列，對應新的 `TEACHERS` 資料表，一門課可以有多位授課教師。
- 「同學名單」排序規則調整：自己（`isSelf`）一律排在最前面，不管姓氏筆畫數；其餘同學
  才依照姓氏筆畫數由少到多排序。
- 把整份學生端原型的字體都調大：寫了一個一次性腳本把 `style.css` 裡所有 `font-size`
  數值統一放大約 12%（四捨五入到 0.5px），全站文字一起變大、保留原本的大小比例關係，
  不是只調某幾個地方。
- 首頁「遊戲任務地圖」改成 LeetCode 題目列表風格：原本的之字形地圖＋圓形關卡節點，
  換成一列一列的清單——左邊是狀態圖示（完成＝綠色勾勾、目前關卡＝橘色播放鍵、
  未解鎖＝灰色鎖頭，皆為單色線條 SVG），中間是關卡標題，右邊是難度標籤（沿用題庫
  頁的青銅／白銀／黃金／鑽石配色）。原本地圖專用的 CSS（`.path`／`.level`／`.node`
  等）已經清掉，改用新的 `.problem-list`／`.problem-row` 等規則。

**為什麼：**
- 學生端負責人要求課程詳情要能看到開課教師（可能不只一位），且要跟同學名單一致的
  呈現方式；希望在自己一堆同學裡能一眼找到自己，所以把自己固定在名單最前面；
  覺得目前全站字偏小，要求統一調大；首頁地圖樣式想改成類似 LeetCode 題目列表那種
  一目了然、資訊密度高的呈現方式。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：課程詳情正確列出授課教師（可能多位），點擊進入教師詳情能看到
  正確的基本資料與開課紀錄；同學名單裡「你」永遠排第一位，其餘同學依姓氏筆畫排序
  正確；`course-card .t` 等既有元素的 `font-size` 確實放大（例如 14.5px → 16px）；
  首頁 6 個關卡都正確顯示為清單列，點擊第 4 列（目前關卡）與第 5 列（題庫，未解鎖但
  demo 可預覽）都能正確導頁；既有功能（側欄收合、進出賽場、學生詳情等）重新測過都
  正常，主控台沒有程式錯誤。並截圖確認畫面正確。

**還沒做完 / 下一步：**
- 教師的基本資料、開過的課程目前都是前端寫死的假資料，之後要接後端 API。
- 字體放大是一次性腳本批次調整現有 px 數值，不是改成用 `rem`／CSS 變數做可調整的
  字體級距；之後如果要做「使用者自訂字體大小」之類的功能，建議改用 CSS 變數＋`rem`
  重構，而不是再手動調 px 數值。

### 2026-10-08 · Claude Code（協助 AI 邏輯負責人，新增系統主線流程文件）

**做了什麼：**
- 新增 [docs/system-flow.md](system-flow.md)：系統主線流程，包含登入、練習題（LeetCode 式自選題目）、
  我的課程（開設／加入）、空白對話框（非 MVP）、競賽參賽者流程、競賽發起者流程。
- [CLAUDE.md](../CLAUDE.md)「每次開工前」新增一條規則：修改前都要先閱讀 `docs/system-flow.md`，
  確認改動跟流程沒有衝突；新增或修改功能時，也要同步修改流程文件。

**為什麼：**
- 先前 `main` 上沒有整體流程說明，各模組的流程散在不同分支與討論中，容易各做各的。
  把團隊開會後的主線流程寫成一份正式文件，作為所有改動的對照基準。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 流程中標「待討論」「還沒確定」的項目（登入方式、練習題能力分析方式）待定案後更新。
- `docs/scoring-design.md`（PR #9）的競賽流程段落需要跟這份主線流程對齊。

### 2026-10-08 · Claude Code（協助學生端 frontend 負責人，介面微調）

**做了什麼：**
- 拿掉頂部固定列右上角的 4D／百分比進度列（`.d4cum`），只留下畫面標題；對應的
  CSS 規則也一併清掉。
- 側邊欄導覽圖示從彩色 emoji（🏠📚📝📜👤⚙️）改成單色線條 SVG icon，顏色跟著
  `.sb-link` 文字顏色走（`stroke="currentColor"`），選中／hover 時會自動變色，
  不用額外維護圖示的顏色狀態。
- 「同學名單」卡片排版從頭貼在上、姓名在下，改成頭貼在姓名左邊（一列）；名單
  改用學生姓氏筆畫數由少到多排序（目前名單出現的姓氏寫在 `SURNAME_STROKES`
  查表，不是完整姓氏筆畫字典，之後有新姓氏要記得補）。

**為什麼：**
- 學生端負責人覺得頂部的 4D 進度列佔位置又不是當下最需要的資訊；emoji 在不同
  作業系統/瀏覽器顯示不一致、風格也不統一，改成單色 SVG 更乾淨；同學名單改成
  橫向排列＋姓氏筆畫排序比較像一般通訊錄的呈現方式。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：`.d4cum` 元素已不存在；側邊欄 6 個連結都改成 svg 圖示，
  選中項目的圖示顏色正確跟著文字變白；兩門課程的同學名單都照姓氏筆畫數由少到多
  排序（林8→陳11→黃12→劉15；吳7→劉15）；roster-card 排版改成橫向；側邊欄收合、
  進出賽場、學生詳情等既有功能重新測過都正常。並截圖確認畫面正確。

**還沒做完 / 下一步：**
- `SURNAME_STROKES` 只涵蓋目前假資料出現的姓氏，之後新增同學假資料或接真實
  姓名資料時，筆畫排序需要換成完整的姓氏筆畫對照表或改由後端提供。

### 2026-10-08 · Claude Code（協助學生端 frontend 負責人，同學名單與個人資料公開設定）

**做了什麼：**
- 課程詳情頁新增「同學名單」：以頭貼（姓氏首字＋依姓名決定的固定底色，類似 Gmail
  頭貼的做法）＋姓名呈現該課程的同學，點擊任一位可進入「學生詳情」頁。
- 新增「學生詳情」畫面：顯示該同學公開的個人簡介、基本資料（學號／Email）、4D 能力
  總覽、教學面練習紀錄摘要、競賽面表現紀錄摘要；未公開的欄位不會顯示，若全部基本資料
  都未公開則顯示「這位同學沒有公開其他基本資料」。點名單裡的自己也會進入這個頁面，
  呈現「別人會看到的你」（依照自己在個人資料頁設定的公開範圍）。
- 「個人資料」頁新增：
  - 「個人簡介」欄位（非必填，最多 200 字，需按「儲存簡介」才會生效，有字數計數器）。
  - 「公開設定」面板：學號、Email、個人簡介、4D 能力總覽、教學面練習紀錄、競賽面
    表現紀錄六個項目，各自有開關決定是否讓同學在「學生詳情」看到。
- 新增簡單的內容審核機制（`containsBannedWord()` + 一組示範用不雅字詞黑名單），套用在
  所有使用者可以自由輸入文字、且內容會被送出／顯示給他人看的地方：個人簡介儲存、
  競賽草稿送交 AI、共用對話框發言、關卡練習送出提示、各組互評留言。命中黑名單時用既有
  的系統提示（`showSystemToast`）或簡介旁的提示訊息擋下，不會送出。
- 以上全部只改動學生端（`frontend/src/prototypes/學生端/`），沒有動到教師端任何檔案。

**為什麼：**
- 學生端負責人要讓同學可以互相認識、瀏覽彼此公開的基本資料與能力報表，同時希望使用者
  能自己決定要公開哪些個人資料，並且任何自由輸入的文字欄位都要先過不雅字詞審核再送出
  或顯示給別人看。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：課程詳情正確列出不同課程的同學名單並可點擊進入學生詳情；
  不同同學因各自的公開設定而顯示不同欄位（有的隱藏 Email、有的隱藏 4D、有的沒填簡介
  所以不顯示簡介區塊）；在「個人資料」填寫並儲存簡介後，點選名單中的自己會依照目前
  的公開設定即時反映出對應欄位；在個人簡介、各組互評留言分別輸入含黑名單字詞的內容，
  確認都會被擋下且不會被送出／顯示。並截圖確認畫面排版正確。

**還沒做完 / 下一步：**
- 同學名單、個人簡介、公開設定目前都是前端寫死的假資料／瀏覽器記憶體狀態，重新整理
  頁面就會消失；之後要接後端 API 才能真正跨使用者／跨裝置保存。
- 內容審核目前只是示範用的固定黑名單比對，之後應該換成真正的內容審核 API（例如
  串接第三方內容審核服務），才能處理黑名單涵蓋不到的情況。
- 「公開設定」目前只套用在同學看「學生詳情」這個情境；教學面／競賽面練習紀錄在學生
  詳情只給一行摘要文字，還沒有像個人資料頁那樣顯示完整表格。

### 2026-10-08 · Claude Code（協助學生端 frontend 負責人）

**做了什麼：**
- 課程詳情頁「進行中的競賽」清單從單欄改成雙欄（`.course-arena-list` 改用
  `grid-template-columns:repeat(2,1fr)`，窄螢幕 `@media (max-width:780px)` 時收回單欄），
  每列最多放兩個競賽。

**為什麼：**
- 學生端負責人反映原本單欄版面太寬，課程只有一場競賽時「加入賽場」按鈕會被推到畫面
  最右側，滑鼠要移動很遠才點得到，雙欄後按鈕離課程名稱／內容更近。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`，進「我的課程」→ 點課程。
- 已用 Playwright 截圖確認：單一競賽時卡片只佔約一半寬度、按鈕明顯更靠近內容；也模擬
  了兩場競賽同時進行的情況，確認雙欄排版正確、點擊「加入賽場」仍可正常進入賽場。

**還沒做完 / 下一步：**
- 無。

### 2026-10-07 · Claude Code（協助 AI 邏輯負責人，統一老師評分用詞）

**做了什麼：**
- [docs/scoring-design.md](scoring-design.md)：確認老師評分維持「直接加減總分（±10）」，
  老師不修改 AI 的 0／1／2 判斷。把文件中殘留的「老師覆核」用詞（開頭說明、通用判斷規則的
  「不確定」標記、盡-1 處理方式、適用對象）改成「老師評分」，避免讓人誤以為老師可以改判斷。

**為什麼：**
- 10/05 已改用直接加減總分，但部分段落還留著舊的「覆核」說法，前後不一致。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 同 2026-10-05 那則。

### 2026-10-05 · Claude Code（協助 AI 邏輯負責人，對齊評分規格與新流程）

**做了什麼：**
- [docs/scoring-design.md](scoring-design.md)：
  - 移除「每則 prompt 顯示即時 4D 分數」（每則都要多呼叫一次評分 AI，費用與延遲太高）。
  - 第八節改為「老師評分」：老師在競賽結束後直接加減每組的排名分數（±10 分以內，理由必填），
    取代原本「只能修改各項判斷、不可修改總分」的覆核方式；排名新增「最終排名分數」公式。
  - 4D 評分對象新增「課程統計」：以每位學生兩回合平均的 4D 分數，四個維度分開計算平均、
    高標（第 75 百分位）、低標（第 25 百分位）、中位數、標準差。

**為什麼：**
- 完成上一則紀錄列出的三個待決定事項。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 已完成上一則的三個待決定事項。老師加減分上限 ±10 為暫定值，可依需求調整。
- 其餘待辦同 2026-10-03 那則（校準判斷卡、教學模式評分、後端與教師端實作）。

### 2026-10-05 · Claude Code（協助 AI 邏輯負責人，依開會結果更新競賽流程）

**做了什麼：**
- 更新 [docs/scoring-design.md](scoring-design.md) 的競賽流程：每則 prompt 顯示即時 4D 分數；
  回合數由三回合改為兩回合；回合結束只有 AI 評分；互評（AI 評分、小組留言、老師依 AI
  評分加／扣分）移到競賽結束後；資料回存新增「題目的平均 4D 分數、高標、低標、中位數、
  標準差」寫入課程資料庫。
- 同步修改排名與 4D 能力報表的「三回合平均」為「兩回合平均」，以及解方評分時機的說明。

**為什麼：**
- 組內開會後競賽流程有變，評分規格要跟著對齊。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。

**還沒做完 / 下一步：**
- 「即時 4D 分數」的評分方式尚未設計（目前 4D 判斷卡是看整段對話評分）。
- 老師「根據 AI 評分加／扣分」與文件第八節「老師覆核：不可修改總分」的規則需要對齊。
- 高標、低標的定義與統計對象（個人 4D 總分或各維度）待確認。

### 2026-10-03 · Claude Code（協助 AI 邏輯負責人）

**做了什麼：**
- 新增 [docs/scoring-design.md](scoring-design.md)：競賽模式的 AI 評分邏輯規格，內容包含
  競賽流程、答案參考庫、解方評分（A 基本要求／B 涵蓋面向／C 新面向加分／D 幻覺扣分）、
  4D 評分（依 Anthropic 4D 行為指標分成核心／進階／不適用／只扣分，共 20 張判斷卡）、
  評分 AI 輸出內容、排名公式、評分時機，以及老師覆核機制。

**為什麼：**
- AI 邏輯負責人與 Claude 討論後定案的評分規格，先寫成文件，讓後端（評分服務、資料表）、
  教師端（覆核頁面）、學生端（個人結果提交、組內投票）依同一份規格實作。

**怎麼跑起來 / 怎麼驗證：**
- 純文件，無程式碼變動。直接閱讀 `docs/scoring-design.md`。

**還沒做完 / 下一步：**
- 用模擬對話實際測試評分 AI，校準判斷卡（尤其是 0／1／2 的界線）。
- 待決定：沒有參與（沒有任何訊息）的組員要不要計入組 4D 平均；學生沒提交個人結果時盡-4 怎麼算。
- 設計教學模式的評分（3 次機會、可放陷阱、每次送出即時評分與建議）。
- 後端：評分 AI 的輸入／輸出格式與資料表；教師端：覆核頁面與「確認評分」按鈕。

### 2026-10-03 · Claude Code（教師端介面精簡與視覺統一）

**做了什麼：**
- 首頁：刪掉「教學成就」區塊與課程卡片上的「競賽進度」進度條。
- 題庫管理（`BankManage.jsx`）：先顯示青銅／白銀／黃金／鑽石四張大卡片，點選才顯示該難度的題庫；「＋ 新增題庫」只在進入某難度後出現，該難度沒有題庫時改成畫面中間的「＋ 新增○○難度題庫」，並自動帶入該難度。
- 側邊欄（`Sidebar.jsx`）：「首頁」底下可展開「課程管理」，再展開所有課程標題（標題會換行），點課程標題直接進入該課程。
- 下拉選單的箭頭樣式修正；設定頁音效說明文字微調。
- 色彩統一：首頁 hero 改深藍漸層、課程卡片統一單一色調、開關改藍色；題庫管理的金屬色與標籤色維持原樣。
- 教師端底色改成冷調淺灰藍（`teacher.css` 開頭，只套用在教師端，學生端不受影響），加上兩團淡淡光暈。
- 新增背景點綴：五色的星星、閃光、愛心、圓點（`TeacherApp.jsx` 的 `BG_DECO`，要增減改這個陣列）；深色流程裡會發光。
- 監控台、隊伍詳情、評分總覽：整頁改成深藍夜空底色，拿掉外面那個大圓角框，卡片直接浮在頁面上；頂部標題列維持跟其他頁一樣的白色。

**為什麼：**
- 教師端負責人覺得首頁資訊太多、顏色跳、米白底色突兀，也不明白深色流程為什麼被包在大框裡。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 教師端，逐頁看首頁、題庫管理、側邊欄、監控台、隊伍詳情、評分與總覽；`npm run build` 通過。

**還沒做完 / 下一步：**
- 畫面最上方的「學生端 demo／教師端 demo」切換列仍是米色，之後視需要調整。
- 其他頁面（課程詳情、設定）只做了基本檢查，若有顏色或點綴不協調再調整。

### 2026-10-03 · Claude Code（評分與總覽整頁重做＋賽後知識地圖）

**做了什麼：**
- `frontend/src/pages/teacher/screens/Results.jsx`（評分與總覽）整頁重做，改成與監控台一致的深色風格，分成「評分作業」「集體知識地圖」「總覽」三個頁籤（預設在評分作業）：
  - **兩階段公布**：頂部三步驟「覆核 AI 評分 → 公布名次（階段一）→ 公布總分與評語（階段二）」。每一隊都在評分作業確認成績後，才能公布名次；名次公布後，該隊成績不能再解鎖修改。
  - **評分作業**（`components/ResultsGrading.jsx`）：先顯示所有隊伍的大按鈕，點選才展開該隊明細，確認成績後自動回到隊伍清單；畫面中不顯示名次，隊伍固定依 A～E 排列。明細包含總分、分數組成長條、4D 雷達圖（`RadarChart.jsx`，對比全班平均），以及依 AI邏輯s.docx 做的覆核：A 基本要求、B 各面向涵蓋深度（0/1/2）、C 新面向加分、D 幻覺扣分；老師不能直接改總分，只能覆核 AI 的判斷，總分依公式即時重算。AI 標示「不確定」與幻覺／待查證的項目放在「需要你確認」，標示完才能確認該隊成績；另有老師評語與 0～10 的個別彈性加分。總分旁有「i」小按鈕，點開可看帶入該隊實際數字的計算公式。
  - **集體知識地圖（賽後版）**（`components/FinalKnowledgeMap.jsx`）：與監控台的即時版不同，改為「面向 × 隊伍」的涵蓋深度矩陣（具體做法／帶過／沒提到），被扣幻覺分的面向不計；標出全班漏洞、獨家貢獻、隊伍自創、全班共識，並有各隊貢獻統計與可全螢幕的「投影模式」。地圖會跟著評分作業的覆核結果更新。
  - **總覽**：尚未全部確認前鎖定（只顯示各隊確認進度）。公布名次後，頒獎台依序揭曉第三、第二、第一名（含彩帶），接著三顆按鈕（賽後亮點、下堂課建議、最終排名，各配一個線條小圖示）依序冒出，點擊才顯示對應內容，一次顯示一個；頒獎台下方保留五個總覽指標。
- 新增 `scoring.js`（`solutionScore`、`computeScores`、`rankTeams`、`priorityItems`、`buildFinalMap`）；`data.js` 新增 `SCORE_WEIGHTS`、`OFFICIAL_DIMS`、`DIM_4D`、`RESULT_TEAMS`、`RESULT_HIGHLIGHTS`，並移除舊的 `GRADE_DATA`、`FINAL_RANKING` 與舊結果頁樣式。
- 用詞調整：隊伍詳情的「覆蓋清單」頁籤改稱「解方面向」並拿掉旁邊的比例；「優先覆核」改稱「需要你確認」並加說明文字。
- 監控台知識地圖修正：「隊伍自創」與「尚無隊伍涵蓋」節點的背景原本半透明，連線會從框框裡透出來，改成疊在不透明底色上。
- 注意：舊紀錄裡出現的「覆蓋清單」「優先覆核」為當時的名稱，沒有回頭修改。

**為什麼：**
- 教師端負責人覺得評分與總覽畫面單薄、資訊太多；並依功能清單與 AI邏輯s.docx，把評分改成「老師覆核 AI 判斷、總分由程式依公式計算」，且名次必須在全部評完分之後才產生；賽後的知識地圖用途與監控台的即時版不同，所以獨立做成深度矩陣。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 教師端 → 課程 → 發起競賽 → 開始監控 → 結束並評分。
- 已在瀏覽器實測：隊伍大按鈕與明細切換、覆核後總分即時重算（例如取消幻覺扣分後 55.2 → 57.7）、確認後回到隊伍清單、全部確認前名次與總覽鎖定、公布名次後頒獎台揭曉與三顆按鈕依序出現、公式小視窗、雷達圖標籤不重疊；`npm run build` 通過。

**還沒做完 / 下一步：**
- 總分權重（AI 解方 50%、互評 30%、4D 20%）是暫訂，AI邏輯s.docx 寫「待思考」，需與教授確認；流程文件寫「老師評分」要計入總分，但 AI邏輯s.docx 寫老師不另外給分、只覆核 AI，目前先照後者做，只保留「個別彈性加分」。
- 賽後亮點、各隊評分明細、對話紀錄都是假資料，之後要換成評分 AI 的真實輸出；離開結果頁再回來，公布進度與覆核狀態會重置（接後端後才會保存）。


### 2026-09-29 · Claude Code（協助學生端 frontend 負責人，修正倒數重置 bug）

**做了什麼：**
- 修正競賽倒數計時的邏輯錯誤：原本每次「進入賽場」（包含中途意外離開後重新加入）
  都會把全場倒數重置成初始值、並重置小題選擇、暫停狀態、草稿/對話進度等。這跟真實
  情境不符——比賽應該是全班同步進行，某位同學中途離開（意外斷線、臨時有事）不該讓
  時間或進度被重置，否則會跟教師端與其他隊友的實際進度不同步。
- 新增 `hasActiveMatch` 旗標：只有「真的開始一場新比賽」（目前沒有進行中的比賽時）才
  會重置倒數、小題、暫停狀態、草稿與對話框；中途離開再回來（`hasActiveMatch` 仍為
  true）會直接接續原本的進度，倒數在背景（即使畫面切到別處）持續進行不會暫停。
- 只有透過「（Demo）結束本場競賽 → 查看結果」真正結束比賽時，才會停止倒數並清除
  `hasActiveMatch`，讓下一次加入視為全新的一場比賽。

**為什麼：**
- 學生端負責人實測發現：中途離開賽場再重新加入，倒數會重新開始，導致跟其他隊友、
  教師端的進度不同步，這在真實多人競賽情境下是不合理的行為。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證：進入賽場→切到別的小題→退出到首頁→（模擬倒數在背景持續進行
  一段時間）→重新從「我的課程」加入同一場賽事，倒數與小題選擇都正確接續、沒有重置；
  另外驗證用「（Demo）結束本場競賽」真正結束後，下一次加入會正確重置成全新一場比賽。

**還沒做完 / 下一步：**
- 這仍然是前端本機模擬的狀態（`hasActiveMatch`／倒數都只存在瀏覽器記憶體裡，重新整
  理頁面就會消失）。真正要做到「全班同步」，之後要把倒數改成從後端/教師端拉取剩餘時
  間，而不是學生端自己各自倒數。

### 2026-09-29 · Claude Code（協助學生端 frontend 負責人）

**做了什麼：**
- 新增側邊欄「我的課程」：課程列表畫面 → 點進課程顯示「進行中的競賽」清單（可直接
  加入賽場），並預留「作業」區塊（目前顯示尚未開放，之後放作業功能）。
- 首頁「想挑戰真人團隊競賽？」卡片改成導向「我的課程」；右下角吉祥物的賽場代碼視窗
  保留，但改為次要入口（次要的快速加入方式，不再是首頁主要動線）。
- 競賽室：「第 3 回合」改成「第 i 小題（共 3 題）」，並加上小題 1/2/3 的切換頁籤；
  倒數計時從「每回合倒數」改成「全場剩餘時間」；案例說明裡的「5 個回合」也一併改成
  「3 道小題」的說法。
- 競賽移除「AI 已初篩，前 2 名進入表決」與投票按鈕，改成三階段流程：
  Step 1 個人草稿（隊友看不到）→ Step 2 AI 整合差異卡 → Step 3 共用對話框
  （只有指定的代表能輸入，其他隊員唯讀；示範用的身份切換按鈕可以體驗這兩種狀態）。
- 競賽剩 5 分鐘時會彈出提醒「時間剩五分鐘，請盡快請 AI 彙整小組解方！」。
- 「本隊完整解方覆蓋率」與「即時集體知識地圖」都只列出已涵蓋的面向，拿掉「尚無隊伍」
  這類未涵蓋的列。
- 保留「重播教師提示」；新增暫停功能，暫停時顯示「競賽已暫停」橫幅並凍結倒數；
  新增加時功能，加時時顯示「教師已為全班加時」。以上暫停／加時／小題切換／身份切換
  目前都是 demo 按鈕，用來示範功能，還沒有接教師端的真實控制。

**為什麼：**
- 學生端負責人依照最新的競賽流程設計（草稿→AI整合→共用對話），要求移除舊的表決機制，
  並把「加入競賽」的主要動線改成透過課程頁面進入，賽場代碼保留作備用管道。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 逐項驗證：我的課程列表與課程詳情、直接從課程加入賽場、小題切換、
  全場倒數計時（含暫停凍結、恢復、加時 +2 分鐘）、草稿送出後顯示差異卡與共用對話框、
  代表／唯讀身份切換、覆蓋率與知識地圖只顯示已涵蓋面向，並截圖確認畫面正確，主控台
  沒有程式錯誤。

**還沒做完 / 下一步：**
- 課程、進行中競賽、代表身份等資料目前都是前端寫死的假資料，之後要接後端 API。
- 小題切換目前只更新標題文字，還沒有讓每道小題顯示各自不同的案例內容／AI 回覆。
- 暫停／加時/推播提示這些目前都是學生端自己模擬的 demo 按鈕，之後要改成真的從教師端
  監控台觸發、透過即時連線（例如 WebSocket）同步給所有隊員。

### 2026-09-23 · Claude Code（協助學生端 frontend 負責人）

**做了什麼：**
- 學生端側邊欄的「收起選單」按鈕，從原本浮在側邊欄右側邊緣的一個小圓點
  （不太容易被注意到），改成放在 `sb-top` 那一列裡、頭貼（`sb-avatar`）左邊，
  跟頭貼、暱稱同一列排版，更明顯是一個可以點的收合控制項。
- 對應調整 `frontend/src/prototypes/學生端/{index.html, style.css}`：
  `.sb-toggle` 從 `position:absolute` 改成一般的 flex 排版項目。

**為什麼：**
- 學生端負責人回饋原本的收合按鈕不夠明顯，容易被忽略。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`。
- 已用 Playwright 驗證收合／展開（漢堡選單）功能仍正常運作，並截圖確認按鈕
  位置正確顯示在頭貼左邊。

**還沒做完 / 下一步：**
- 無。

### 2026-10-03 · Claude Code（監控台資訊減量：預設只看隊伍，有狀況才提示）

**做了什麼：**
- `Arena.jsx` 版面重整，因為上一則加完功能後畫面資訊太多：
  - 標題區與控制列合併成一條 bar（案例名、倒數、+1/+5、分享代碼、推送引導卡、暫停、結束）；「分享代碼」與「推送引導卡」改成點開才出現的小視窗。
  - 隊伍卡片只留隊名、狀態、覆蓋率與警示標籤；「第幾題／來回次數／AI 即時評分」移到隊伍詳情頁標題下。
  - 新增「需要你注意」清單：只列停滯、命中幻覺、無人涵蓋的面向、班級偏弱向度，每條附對應動作（發提示、推送空白區域卡、推送幻覺警示卡），可按 × 先不處理；模擬事件若是幻覺會即時加進清單。面板高度與左側「隊伍戰況」對齊，事項太多時在面板內捲動（窄螢幕時改為上下排列、清單限高捲動）。
  - 每題時間固定 20 分鐘：「發起競賽」視窗的時間限制改為唯讀顯示（不可修改），老師只能在監控台用 +1／+5 分鐘加時；數值集中在 `data.js` 的 `FIXED_TIME_LIMIT`。同時移除監控台頂部與隊伍詳情重複的「第 1／1 題」「題目 1／1」標示。
  - 隊伍詳情（`TeamDetail.jsx`）整頁重做：改成與監控台一致的深色風格；頂部標題條（隊名、狀態、來回次數／AI 即時評分／覆蓋率三個指標）；命中幻覺時顯示頂部紅色警示條；左側用「對話紀錄／AI 解方／覆蓋清單」頁籤（預設對話紀錄，依功能清單「點進去看每次 prompt」）；右側固定「發送提示」（對象切換、快速引導卡標籤、輸入框、送出紀錄）。覆蓋清單每列改為「✓／✕＋面向＋判定理由」並排；移除舊的「教師專屬資訊」分隔標示與「最高票提示」（投票機制已確定廢除）。`data.js` 新增 `TEAM_CHAT` 假對話紀錄，並刪掉不再使用的舊樣式。
  - 集體知識地圖（新元件 `components/KnowledgeMap.jsx`）：預設為以議題為中心的放射狀心智圖（節點越亮代表涵蓋隊伍越多、無人涵蓋為紅色虛線脈動、隊伍自創面向為紫色虛線，點節點看是哪幾隊，空白節點可直接推送空白區域卡），可切換成「面向 × 隊伍」表格（含各隊涵蓋數）。地圖狀態改由 `Arena` 持有，模擬的「新面向 +1／隊伍自創面向」事件會即時更新節點並播放彈跳與光環動畫，重複的面向會記為「重複 0 分」；注意清單裡的「無人涵蓋」會跟著消失。`data.js` 的 `CONSOLE_KMAP` 改為 `KMAP_INITIAL`（`teams` 代號陣列、`origin` 標示自創）並新增 `TEAM_COLORS`。
  - 班級 4D、即時動態、集體知識地圖改成下方三張入口卡（圖示、標題、一行摘要、警示數量；即時動態有新事件時顯示紅色數字徽章），點擊後開出可捲動的深色小視窗（沿用共用 `Modal`，新增 `boxClassName` 參數），Esc／點背景／右上角 × 可關閉。
- 刪掉不再使用的舊 CSS（hero、join-card、隊伍進度列、全寬引導卡區塊）。

**為什麼：**
- 教師端負責人反映監控台資訊太多；老師上課時只需要知道哪一隊需要幫忙。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 教師端 → 課程 → 發起競賽 → 開始監控。已實測彈出視窗開關、處理事項、頁籤與新事件徽章；`npm run build` 通過。

**還沒做完 / 下一步：**
- 注意清單的門檻（班級偏弱 45%、停滯 90 秒）與事件內容都還是假資料；「D4 盡責」目前沒有對應的引導卡，所以只提示不附動作。

### 2026-10-03 · Claude Code（教師端監控台補齊功能清單項目）

**做了什麼：**
- `frontend/src/pages/teacher/screens/Arena.jsx` 監控台新增四塊（依「功能清單.xlsx」「畢專＿競賽方面流程.docx」與仲尼基金簡報的教師儀表板）：
  1. 隊伍卡片加「第幾題、來回對話次數、AI 即時評分」，並標示「已發提示」。
  2. 「即時動態」LIVE feed：幻覺偵測、新面向 +1、重複面向、教師發提示；目前由 `data.js` 的事件池每 9 秒模擬新事件（暫停或時間到時停止）。
  3. 「班級 4D 與幻覺」：D1～D4 長條圖，低於 45% 的向度標示並提示建議推送引導卡（取代原本寫死的「偏弱向度 D3」）。
  4. 「引導卡・一鍵推送全班」：換視角／幻覺警示／空白區域三張卡，推送後全部隊伍標「已發提示」並寫入即時動態；競賽暫停時不能推送。
- `data.js` 新增 `CLASS_4D`、`INITIAL_LIVE_EVENTS`、`LIVE_EVENT_POOL`，`TEAMS` 加 `question/exchanges/aiScore/hinted`。

**為什麼：**
- 功能清單中「監控台：各隊在第幾小題」「發送提示（單隊或全班、發過要標示）」標為「要！」；簡報的教師儀表板有即時動態與班級 4D 分布。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev` → 教師端 → 課程 → 發起競賽 → 開始監控。已在瀏覽器實測推送、標記、暫停鎖定與新事件進入，`npm run build` 通過。

**還沒做完 / 下一步：**
- 以上數字與事件都是假資料／模擬，接後端後要換成真實的 AI 評分、對話次數與事件串流。
- 「第幾題」目前固定 1/1；「回合」與「題目」的定義、投票是否保留、老師能否直接給分，還需跟教授確認（見文件之間的出入）。

### 2026-10-03 · Codex（移除監控台隨機抽選遊戲）
**做了什麼：**
- 從教師監控台移除隨機抽選分享隊伍按鈕與 Godot 視窗。
- 刪除 Godot 隊伍抽選原始專案、Web 匯出檔和 React 串接元件；清掉對應樣式與 `.gitignore` 規則。
- 保留隊伍戰況、送出進度、全班即時觀察、集體知識地圖及所有競賽操作。

**為什麼：**
- 教師端負責人決定隨機抽選小遊戲不符合監控台需求。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，開始競賽確認監控台沒有抽選遊戲，原有隊伍看板與資料照常顯示。
- 已完成 Vite production build 與差異格式檢查。

**還沒做完 / 下一步：**
- 無。

### 2026-10-03 · Codex（教師監控台視覺改版）
**做了什麼：**
- 重整即時監控台視覺：改為深色轉播控制室風格，以螢光青檸綠強調競賽狀態、提交進度和重要操作；隊伍卡改成三欄寬版戰況看板。
- 將全班觀察和集體知識地圖排在隊伍看板下方，保留六個知識向度、隊伍涵蓋、未探索提醒、幻覺命中率與偏弱向度。
- 將「隊伍 Spotlight」改成有明確用途的「抽選分享隊伍」按鈕，點擊後才打開 Godot 抽選視窗；抽選後關閉視窗並進入被抽中隊伍的詳情。彈窗可用關閉按鈕、Esc 或點擊背景關閉。
- 保留案例、代碼、倒數、加時、暫停／恢復、結束競賽、提交狀態、領先標記、停滯與幻覺警示、隊伍詳情等既有資料與操作。

**為什麼：**
- 讓隊伍戰況成為監控台的視覺焦點，將抽選工具連回「邀請下一隊分享策略」的教學情境，降低獨立遊戲卡片造成的突兀感。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，由課程管理發起競賽；確認隊伍戰況、班級觀察及知識地圖仍完整顯示。
- 點擊「抽選分享隊伍」確認 Godot 視窗置中，再抽選以確認會開啟對應隊伍詳情。
- 已完成 Vite production build 和瀏覽器互動確認。

**還沒做完 / 下一步：**
- 競賽數據仍是前端示範資料，尚未連接即時後端。

### 2026-10-03 · Codex（Godot 隊伍互動原型）
**做了什麼：**
- 新增 `frontend/godot/arena-picker/` Godot 專案與 Web 匯出檔 `frontend/public/godot-arena/`，在教師監控台嵌入小型「隊伍 Spotlight」抽選互動。
- Godot 讀取 React 傳入的隊伍清單，抽選完成後透過 `postMessage` 回傳隊伍名稱；教師端接到結果後沿用既有隊伍詳情頁。
- 保留 React 作為監控台與資料呈現主體，Godot 負責可互動的遊戲元件。

**為什麼：**
- 試做 Kahoot 風格的輕量互動，增加課堂抽選的遊戲感，同時保留目前監控資料與既有操作流程。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，開始競賽後按「SPIN FOR A TEAM」；抽選結果應開啟對應隊伍詳情。
- Godot 專案使用 4.7.2 Web export preset；需安裝相符版本的 Godot Web export templates，從 Godot 專案匯出至 `frontend/public/godot-arena/index.html`。
- 本次已完成 Godot Web release 匯出、瀏覽器互動確認與 Vite production build。WebAssembly 執行檔約 38 MB。

**還沒做完 / 下一步：**
- 隊伍名單和詳情仍使用目前前端的示範資料；尚未接後端或即時競賽狀態。
- 若後續不需要 Godot，可移除 iframe 元件、`frontend/godot/arena-picker/` 及 `frontend/public/godot-arena/`，回到純 React 介面。


### 2026-10-03 · Codex（教師監控台重新編排）
**做了什麼：**
- 將 `Arena.jsx` 監控台改成「競賽指揮中心」版面：頂部集中案例、題目、加入代碼、倒數與競賽操作；主區顯示隊伍看板，側欄整理全班觀察與集體知識地圖。
- 保留隊伍狀態、覆蓋率、領先提示、警示標籤、送出數、幻覺命中率、偏弱向度、全部知識地圖面向、加時、暫停／恢復、隊伍詳情及結束競賽操作。
- 新增響應式版面、清楚的隊伍狀態色彩、進度條、鍵盤焦點狀態和少量動態效果；教師端事件代理也為新隊伍卡片保留點擊音效。

**為什麼：**
- 讓教師在競賽時先看到時間和隊伍進度，再查看班級洞察與知識覆蓋，同時帶出遊戲看板的氣氛。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，發起競賽後檢視指揮中心；切換窄螢幕觀察欄位堆疊，點選／鍵盤聚焦隊伍卡確認可進入詳情。
- 本次未執行建置或測試。

**還沒做完 / 下一步：**
- 隊伍、送出數和班級指標仍使用 `data.js` 示範資料，尚未接入真實即時競賽資料。

### 2026-10-03 · Codex（監控台倒數互動）
**做了什麼：**
- `Arena.jsx` 的競賽時間改為每秒倒數；暫停時停止、恢復時續跑、加時會更新剩餘時間。
- 剩餘 10 秒時加強倒數視覺提示，時間歸零時顯示下一步提示；隊伍狀態卡改為可鍵盤操作的按鈕。
- 尊重減少動態效果偏好，關閉相關脈動動畫與轉場。

**為什麼：**
- 讓監控台有更接近 Kahoot 的限時節奏和即時回饋，並讓教師可透過鍵盤檢視隊伍。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，由課程管理發起競賽後，觀察倒數、暫停／恢復、加時和時間到提示。
- 本次未執行建置或測試。

**還沒做完 / 下一步：**
- 隊伍狀態與覆蓋率仍是 `data.js` 的示範資料，尚未接入即時多人更新

### 2026-10-03 · Codex（教師首頁視覺改版）
**做了什麼：**
- 調整 `frontend/src/pages/teacher/screens/TeacherHome.jsx` 的首頁資訊層次：新增教學總覽標題、課程數量提示與成就區塊標題，讓課程入口成為首頁主角。
- 重做教師首頁歡迎區的版面與裝飾，並為三張課程卡片加上不同色彩、清楚的競賽進度和進入提示。
- 將課程卡片改成可鍵盤操作的按鈕，加入 focus 樣式與減少動態效果偏好支援。

**為什麼：**
- 教師端負責人希望畫面更生動；透過課堂工作台式歡迎區、分層資訊和柔和色彩差異增加活力，同時保留原有藍色視覺識別。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm run dev`，進入教師端首頁檢視桌面與窄螢幕版面、課程卡片 hover/focus 狀態。
- 本次未執行建置或測試。

**還沒做完 / 下一步：**
- 首頁統計仍沿用目前原型的示範數字；接上後端資料後可改為依課程資料計算。

### 2026-10-01 · Claude Code（教師端 React 元件：細節修正＋動態效果）

**做了什麼：**
- 接續上一則「教師端轉 React 元件」之後的修改，都集中在 `frontend/src/pages/teacher/` 底下：
  - 課程管理頁的學生名單：點擊某一列會展開顯示該生可聯繫信箱，滑鼠移過去也會用瀏覽器
    原生 tooltip 顯示（`data.js` 的 `ROSTER` 加上 `email` 欄位，`CourseDetail.jsx` 加互動）。
  - 把「題目數量」跟「回合」兩個原本混用的概念分開：`FIXED_ROUNDS` 改名為
    `FIXED_QUESTION_COUNT`，題庫資料的 `rounds` 欄位改名 `questionCount`，介面文字統一
    改成「幾題」而不是「幾回合」（發起競賽視窗、監控台標題列、題庫卡片／詳情都一起改）。
  - 新增一套輕量的「動態感」效果，範圍是教師端全部畫面：
    - 畫面切換、卡片進場都有小動畫（`.screen-pop`、`.pop-in`）。
    - 首頁加了 4 枚教學成就徽章（`data.js` 的 `ACHIEVEMENTS`），其中「題庫貢獻達人」
      門檻刻意設在目前資料還沒達到的數字，實際在題庫管理新增第 2 份自己的題庫時會
      即時解鎖、跳提示＋音效，不是純裝飾。
    - 課程卡片加「競賽進度」進度條（會在卡片跳出後才漸漸填滿）。
    - 新增 `sound.js`：用 Web Audio API 即時合成按鈕/頁籤/成就解鎖等提示音，不用額外
      音檔；在 `TeacherApp.jsx` 用事件代理一次掛上全畫面的點擊音，不用每個畫面個別接；
      設定頁加了「互動音效」開關（存 localStorage）。
  - 彈跳視窗（`components/Modal.jsx`）修了三輪問題，最後改成用 `createPortal` 直接掛到
    `document.body`：
    1. 內容較長時，右上角關閉鈕原本跟內容一起捲動，捲下去就找不到怎麼關——改成只有
       視窗內容本身會捲動，關閉鈕固定在外層。
    2. 上面那個修法少了一個 `min-height:0`，導致視窗的「最大高度」沒真的生效，內容長
       時視窗被撐爆、垂直置中後標題被推到畫面外——補上 `min-height:0`。
    3. 加了「背景模糊」（`backdrop-filter:blur`）之後才發現變暗/模糊背景只蓋住中間
       內容區塊、蓋不到側邊欄與頂部列——原因是畫面切換動畫的容器留了一個
       `transform`，CSS 規定祖先元素只要有 `transform`（或 `filter`）就會變成
       `position:fixed` 子元素的定位基準，不再是整個視窗。改用 `createPortal` 把
       彈跳視窗掛到 `<body>` 下面，不再是任何畫面內容的子元素，一次解決、以後也
       不會再因為其他祖先元素的動畫/特效復發。

**為什麼：**
- 教師端負責人覺得畫面偏靜態，希望套用一點「遊戲系統」的動態感（介面動畫／互動回饋、
  進度與成就系統、音效回饋都要）；另外也在實測時發現「題目」跟「回合」是兩個不同概念
  （回合應該是指一題裡面跟 AI 來回幾次），以及彈跳視窗在不同螢幕寬度/內容長度下的三個
  顯示問題。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，教師端 demo 裡：
  - 課程管理 → 學生名單：點一列看信箱展開，滑過去看 tooltip。
  - 發起競賽視窗：題目數量顯示「1 題」而不是「1 回合」。
  - 首頁：4 枚成就徽章，3 枚已解鎖；題庫管理新增第 2 份自己的題庫時，「題庫貢獻達人」
    即時解鎖＋跳提示＋音效。
  - 題庫詳情彈跳視窗：內容捲動時關閉鈕固定不動；用寬螢幕（例如 1920×1080）開啟時，
    標題不會被推出畫面外，背景變暗＋模糊會蓋滿全頁而不只是中間一塊。
- `npm run build` 通過，無錯誤。

**還沒做完 / 下一步：**
- 這些修改目前都還沒 commit（`git status` 可以看到完整檔案列表）。
- 音效/成就/進度這套系統目前都是前端假資料驅動（`data.js`），接後端 API 後，成就解鎖
  條件應該要改成從後端拿真實統計數字，而不是現在的前端寫死邏輯。

### 2026-09-30 · Claude Code（教師端轉 React 元件）

**做了什麼：**
- 把 `frontend/src/prototypes/教師端_最初版.{html,css,js}` 這份純靜態原型，轉成
  `frontend/src/pages/teacher/` 底下的 React 元件，畫面/互動與原型保持一致：
  - `TeacherApp.jsx`：最上層元件，管理「目前在哪個畫面」「側邊欄開合」「目前選到哪堂課／
    哪隊」等共用狀態，取代原本 `goto()` 那一套切換 `.screen` class 的做法——改成只掛載
    目前這個畫面的元件（不是全部畫面都塞在 DOM 裡用 CSS 藏起來）。
  - `screens/`：每個原本的 `.screen`（首頁、課程管理、監控台、隊伍詳情、評分總覽、
    題庫管理、設定）各自一個元件；重複的清單／卡片改成資料陣列 + `.map()`（比照
    `pages/student/StudentHome.jsx` 的寫法），不再複製貼上重複的 JSX 區塊。
  - `components/Modal.jsx`、`components/Sidebar.jsx`、`components/Topbar.jsx`：把原本共用
    的彈跳視窗、側邊欄、頂欄邏輯抽成共用元件。
  - `data.js`：原本寫死在 JS 裡的假資料（題庫、隊伍、評分等）搬過來給各畫面 import，
    之後要接後端 API 時這個檔案可以直接被取代。
  - `icons.jsx`：原本 `ICON` 物件裡那組重複用到的小圖示，改成 React 元件。
  - `teacher.css`：從原型 CSS 搬過來，但拿掉跟 `frontend/src/style.css` 重複定義的
    共用樣式（色票、`.panel`、`.eyebrow`、base reset），避免兩份 CSS 都定義同一個
    class、靠載入順序決定誰蓋過誰。
  - `App.jsx` 先加一個學生端／教師端切換按鈕，方便本機同時測試兩邊（之後接
    `react-router-dom` 後會拿掉）。

**為什麼：**
- 教師端原型的 UI／UX 已經反覆調整確認過，現在要接上實際專案架構，讓其他人可以在
  `pages/teacher/` 底下繼續開發（例如接 API、加路由），不能再只是一份靜態 HTML。

**怎麼跑起來 / 怎麼驗證：**
- `cd frontend && npm install && npm run dev`，畫面上方有「學生端 demo／教師端 demo」
  切換按鈕。
- 已用瀏覽器逐項測試：側邊欄收合、課程頁籤切換與過往競賽紀錄手風琴展開、發起競賽視窗
  （代碼產生、複製、QR code 顯示切換）、監控台（暫停/恢復、加時、隊伍卡片領先皇冠與
  停滯/命中幻覺樣式）、隊伍詳情推送提示、題庫管理（新增／刪除，系統題庫不可刪除）、
  評分頁籤（評分鎖定/解鎖）、設定頁登出確認彈窗，功能皆正常。
- `npm run build` 通過，無錯誤。

**還沒做完 / 下一步：**
- 目前畫面切換是靠 React state（沒有路由），之後接 `react-router-dom` 時，
  `TeacherApp.jsx` 裡的 `goto()` 要改成導頁。
- 已知的簡化：像監控台的暫停狀態、剩餘時間，如果中途跳去看隊伍詳情再返回監控台，
  會被重置（因為元件被卸載又重新掛載）。這個之後接上後端即時狀態 API 後會自然解決，
  故先不特別為了保留這段暫時的畫面狀態而把邏輯往上搬。
- 題庫、隊伍、評分等仍是 `data.js` 裡的假資料，尚未接後端 API。

### 2026-09-30 · Claude Code（協助教師端 UI 原型）

**做了什麼：**
- 大量修改 `frontend/src/prototypes/教師端_最初版.{html,css,js}`（教師端原型，先前已拆成
  HTML/CSS/JS 三個檔案），主要方向：
  - 導覽：側邊欄改成可收合（預設收合，點漢堡選單展開，點項目後自動收合），每個子頁面統一
    加上「← 返回上一頁」按鈕。
  - 發起競賽／題庫管理的「新增題庫」「題庫詳情」／登出，全部改成彈跳視窗（modal）呈現，
    共用同一套 `openModal()` / `closeModal()` 機制。
  - 發起競賽視窗：加入賽場代碼自動產生、複製代碼、QR Code 加入連結；題目數量固定為
    3 回合（不可調整）。
  - 題庫管理：教師自建的題庫可刪除（系統內建題庫不可刪除），新增題庫表單標示必填欄位。
  - 個人資料併入設定頁最上方，設定頁重新分區（帳號／通知／競賽預設值），登出改成置中
    按鈕＋二次確認彈窗。
  - 課程管理頁改成類似政大 Moodle 的結構：先顯示「課程大綱」，「學生名單」「過往競賽
    紀錄」改成頁籤切換（不再左右並排），每次重新進入課程都會重置回課程大綱頁籤。
  - 首頁新增跨課程統計橫幅（課程數／學生數／累計競賽場次），課程卡片加上圖示做辨識。
  - 視覺風格：一般頁面統一改用淺藍色系主色（按鈕、連結、focus 狀態一致）；即時監控台
    則維持獨立的深色「控制面板」風格（金屬邊框隊伍卡、極淡電路紋背景、可按壓式按鈕、
    領先隊伍皇冠標示、剩餘時間過低會閃紅警示、已送出隊伍進度圓點），兩套風格互不干擾。
  - 全站 icon 改用手繪風格 SVG 圖示，取代原本的 emoji。

**為什麼：**
- 教師端負責人多輪反饋，希望介面更清楚好操作、視覺不要太生硬也不要太雜亂；監控台則
  希望做出「遊戲畫面」的臨場感，因此拆成兩套視覺語言（一般頁面簡潔單色系／監控台深色
  控制面板風），避免互相干擾。

**怎麼跑起來 / 怎麼驗證：**
- 三個檔案放在同一資料夾，用瀏覽器直接開 `frontend/src/prototypes/教師端_最初版.html`
  即可；若要測試相對路徑資源（CSS/JS）正確載入，建議在該資料夾下跑
  `python3 -m http.server` 起本機伺服器再開啟，避免部分瀏覽器對本機檔案相對路徑的限制。
- 已在瀏覽器逐項手動測試：所有彈跳視窗開關與確認流程、課程頁籤切換與重置、側邊欄收合、
  監控台動態效果（皇冠／低時間警示／按鈕按壓回饋）等，功能皆正常、無報錯。

**還沒做完 / 下一步：**
- 目前仍是純靜態 HTML/CSS/JS 原型，尚未轉成 `frontend/src/pages/teacher/` 底下的 React
  元件，也尚未接 API（賽場代碼、題庫、學生名單等都還是寫死的假資料）。
- 視覺細節可能依教師端負責人後續回饋再微調。

### 2026-09-23 · Claude Code（協助學生端 frontend 負責人）

**做了什麼：**
- 把先前在 `claude/epic-cori-fs2dj7` 分支上完成的學生端原型拆檔＋UX 修改，搬到
  `stuFE` 分支：`frontend/src/prototypes/學生端_最初版.html`（單一檔案）刪除，改為
  `frontend/src/prototypes/學生端/{index.html, style.css, script.js}` 三個檔案。
- 內容包含：側邊欄可完全收合＋左上角漢堡選單展開；頂部 4D 分數標籤改成中文「委託／
  描述／辨識／審慎」；賽場代碼輸入框每次開啟都會清空；加入賽場後隱藏側邊欄與頂部列、
  吉祥物按鈕變成「賽場出口」；競賽紀錄頁移除重複的標題面板。詳細內容見上面
  `epic-cori-fs2dj7` 分支那則紀錄。

**為什麼：**
- 學生端負責人指定之後在 `stuFE` 分支上工作，所以把已經做好、驗證過的拆檔版本同步
  過來，避免兩個分支的學生端原型內容不一致。

**怎麼跑起來 / 怎麼驗證：**
- 直接用瀏覽器打開 `frontend/src/prototypes/學生端/index.html`（純靜態頁面）。
- 內容與 `epic-cori-fs2dj7` 分支上已用 Playwright 驗證過的版本完全相同，未再變動。

**還沒做完 / 下一步：**
- 同上一則：尚未轉成 `frontend/src/pages/student/` 底下的 React 元件，尚未接 API。

### 2026-09-22 · hsuyunling33

**做了什麼：**
- 把 `frontend/` 從空殼（只有一個空的 `package.json`）初始化成一個真的可以跑的
  **Vite + React** 專案（原本有考慮 Vue，最後組員決定用 React）。
- 依照 [architecture.md](architecture.md) 原本的規劃，建立好資料夾骨架：
  - `frontend/src/pages/student/`、`frontend/src/pages/teacher/`（放各畫面元件）
  - `frontend/src/components/`（放共用元件，例如之後的側邊欄、頁籤）
  - `frontend/src/api/`（之後放呼叫 backend 的程式碼）
  - `frontend/src/assets/`（圖片、字型等靜態資源）
- 把原本寫死在 `frontend/src/prototypes/學生端_最初版.html` 裡的「首頁 / 遊戲任務地圖」
  畫面，轉成第一個範例元件 `frontend/src/pages/student/StudentHome.jsx`，示範怎麼把
  「複製貼上 6 段幾乎一樣的 HTML」改成「一份資料 + `.map()` 畫出來」。
- `frontend/src/prototypes/` 底下兩份原型 HTML（學生端、教師端）**完全保留沒有刪除**，
  之後轉換其他畫面時可以對照著看設計稿與原本的 JS 邏輯。
- 全域顏色變數（`--ink`、`--d1`~`--d4` 等）搬到 `frontend/src/style.css`，之後新畫面
  共用同一套色票，不用每個元件自己重複定義。

**為什麼：**
- 原本兩份 HTML 原型是單一長檔案、UI 邏輯手寫 DOM 操作，沒有元件化、沒有共用邏輯，
  重複程式碼很多（例如學生端跟教師端的 mascot、accordion、頁籤切換邏輯幾乎一樣）。
- 要往「可以真的接後端、可以多人協作分工」的正式專案前進，需要先有一個現代前端框架
  的骨架。

**怎麼跑起來 / 怎麼驗證：**
```bash
cd frontend
npm install     # 第一次 clone 下來，或每次 package.json 有變動時都要跑
npm run dev     # 啟動本地開發伺服器，瀏覽器打開它印出來的網址（預設 http://localhost:5173）
```
- 已實際跑起來用瀏覽器截圖確認過，畫面（6 個關卡節點、連續練習卡片、競賽 CTA 按鈕）
  跟原本的 HTML 原型一致。

**還沒做完 / 下一步：**
- 目前 `App.jsx` 只掛了 `StudentHome` 一個畫面，**還沒有接路由**（react-router-dom），
  所以現在還沒辦法用網址切換到其他畫面。下一步可以裝 `react-router-dom`，把兩份原型
  裡剩下的畫面（題庫、關卡練習、競賽進行中、競賽結果、競賽紀錄、個人資料、設定、
  教師端全部畫面）一個一個轉成元件並接上路由。
- 側邊欄、頁籤（tabs）、彈窗（modal）這幾個在學生端/教師端重複出現的 UI，還沒有抽成
  `frontend/src/components/` 底下的共用元件，目前每個原型還是各自寫一份。
- `backend/` 目前還是完全空的（只有一個空的 `index.js`），`architecture.md` 規劃的
  `Controllers/`、`Models/`、`Services/`、`Routes/`、`Middleware/` 都還沒建立，
  之後前端要接真正的資料需要這部分先動工。
- `README.md` 補了基本說明，但還可以再補更完整的專案簡介。

**組員注意事項：**
- 如果你的電腦還沒裝 Node.js，先去 https://nodejs.org 裝 LTS 版本（會順便裝好 npm）。
- `frontend/node_modules/` 資料夾不會、也不應該進 git（已經在 `.gitignore` 裡排除），
  每個人 clone 下來自己跑一次 `npm install` 就好。
