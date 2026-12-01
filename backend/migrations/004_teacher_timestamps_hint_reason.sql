-- ============================================================================
-- 004_teacher_timestamps_hint_reason.sql
-- 2026-12-02：教師端 API（docs/api-teacher-competition.md）需要的欄位，加上教師提示、AI 判斷理由
--   - Issue 加建立／更新時間（題庫排序）、基本答案的產生狀態（AI 在背景產生）
--   - Competition 加建立／結束／確認評分時間
--   - 新增 Hint（教師推播提示，可以推給全班或某一組）
--   - Stu_Ans 加 AI 的判斷理由
-- score_4d 這次不改（評分方式待討論）。
-- 表裡已經有的資料：時間欄位填「現在」；已有題目的 baseline_status 設成 ready（基本答案早就有了）。
-- ============================================================================


-- 3. Issue（背景／題庫）
ALTER TABLE issue
  ADD COLUMN created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),   -- 建立時間
  ADD COLUMN updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),   -- 最後修改時間（後端改題目時更新）
  ADD COLUMN baseline_status VARCHAR(10) NOT NULL DEFAULT 'ready'
                             CHECK (baseline_status IN ('generating', 'ready', 'failed'));
                             -- 基本答案的產生狀態：generating＝AI 產生中、ready＝好了、failed＝失敗

-- 已有的題目先用 ready 填好；之後新增的題目預設是 generating（建好後 AI 才開始產生）
ALTER TABLE issue
  ALTER COLUMN baseline_status SET DEFAULT 'generating';


-- 2. Competition（一場競賽）
ALTER TABLE competition
  ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT now(),   -- 發起時間
  ADD COLUMN ended_at   TIMESTAMPTZ,                          -- 結束時間（status 變 ended 時填）；還沒結束＝空
  ADD COLUMN graded_at  TIMESTAMPTZ;                          -- 老師按「確認評分」的時間；還沒確認＝空


-- 12. Hint（教師推播提示）
CREATE TABLE hint (
  hint_id  INT         GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  com_id   INT         NOT NULL REFERENCES competition(com_id),   -- 哪一場競賽
  group_id INT         CHECK (group_id >= 1),                     -- 推給第幾組；空的＝推給全班
                                                                  -- 跟 student.group_id 一樣只是組號（沒有組別表），
                                                                  -- 不能超過 grp_num：資料庫擋不住，後端檢查
  content  TEXT        NOT NULL,                                  -- 提示內容
  time     TIMESTAMPTZ NOT NULL DEFAULT now()                     -- 推播時間
);


-- 9. Stu_Ans（學生送出的答案）
ALTER TABLE stu_ans
  ADD COLUMN reason TEXT;   -- AI 的判斷理由（backend/Services/ai/scoring.js 的 reason）；舊資料、還沒接 AI＝空
