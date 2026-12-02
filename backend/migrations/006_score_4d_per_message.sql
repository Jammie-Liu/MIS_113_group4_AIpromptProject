-- ============================================================================
-- 006_score_4d_per_message.sql
-- 2026-12-03：4D 改成「每問 AI 一次就評一次」（docs/scoring-design.md、backend/Services/ai/README.md）
--
-- 1. 新表 score_4d_state：AI 層的評分紀錄（JSON），每個學生、每個階段一份。
--    每次評分時把它原封不動交給 AI 層（round4D.js 的 update4DMessage／update4DAnswer），
--    AI 層回傳新的 state 和「到目前為止的回合分數」（rows），後端存起來就好，不用懂內容。
-- 2. score_4d 調整：送出答案時也會評一次（盡-4：有沒有檢查 AI 的答案），那一次沒有對應的訊息，所以
--    mess_id 改成可以空、加 stu_ans_id（可以空），兩個剛好一個有值。
--    拿掉 UNIQUE(mess_id, type)：一則訊息一次評分寫四列（D1～D4），用 (mess_id, type) 跟 (stu_ans_id, type) 各自不重複。
--
-- 讀分數：某個學生某個階段 score_4d 最新的一組＝即時分數；階段結束後的最後一組＝回合分數（不用再平均）。
-- 表裡已經有的資料：score_4d 的舊資料都有 mess_id，符合新規則，不受影響。
-- ============================================================================


-- 13. Score_4d_state（4D 評分紀錄）
CREATE TABLE score_4d_state (
  stu_id     INT         NOT NULL REFERENCES student(stu_id),
  q_id       INT         NOT NULL REFERENCES question(q_id),   -- 哪個階段
  state      JSONB       NOT NULL,                             -- AI 層的評分紀錄，原封不動存、原封不動交回
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (stu_id, q_id)                                   -- 每個學生、每個階段一份
);


-- 8. Score_4d（4D 分數）
ALTER TABLE score_4d
  ALTER COLUMN mess_id DROP NOT NULL,
  ADD COLUMN stu_ans_id INT REFERENCES stu_ans(stu_ans_id),   -- 送出答案那次的評分；跟 mess_id 剛好一個有值
  ADD COLUMN time TIMESTAMPTZ NOT NULL DEFAULT now(),         -- 評分時間（找「最新一組」用）
  ADD CONSTRAINT score_4d_one_source CHECK ((mess_id IS NULL) <> (stu_ans_id IS NULL));

ALTER TABLE score_4d DROP CONSTRAINT score_4d_mess_id_type_key;
CREATE UNIQUE INDEX score_4d_mess_type    ON score_4d (mess_id, type)    WHERE mess_id IS NOT NULL;
CREATE UNIQUE INDEX score_4d_stu_ans_type ON score_4d (stu_ans_id, type) WHERE stu_ans_id IS NOT NULL;
