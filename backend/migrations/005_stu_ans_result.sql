-- ============================================================================
-- 005_stu_ans_result.sql
-- 2026-12-03：Stu_Ans 加 result，記這個答案判斷出來是哪一種
--   basic     ＝對到基本答案（這組第一次）
--   public    ＝全新的答案（搶答成功）
--   duplicate ＝重複（這組已經答過這格基本答案，或別人已經提過）
--   none      ＝答非所問（離題、客套話；由 AI 判斷，0 分、不進公開搶答區）
--
-- 為什麼要存：「重複」和「答非所問」都是沒對到基本答案、0 分，只看 basic_ans_id 和 score 分不出來。
-- 值由後端寫入；串 AI 之後就是 AI 判斷的結果（backend/Services/ai/grader.js）。
--
-- 舊資料：照原本的規則補上（有對到基本答案 → basic；沒對到、有分 → public；沒對到、0 分 → duplicate），
-- 補完才設成必填。
-- ⚠️ 跑完之後，送答案的 API 一定要寫入 result（這次同一個 PR 的程式已經改好），舊版程式送答案會失敗。
-- ============================================================================

-- 9. Stu_Ans（學生送出的答案）
ALTER TABLE stu_ans
  ADD COLUMN result VARCHAR(10) CHECK (result IN ('basic', 'public', 'duplicate', 'none'));

UPDATE stu_ans SET result = CASE
  WHEN basic_ans_id IS NOT NULL THEN 'basic'
  WHEN score > 0               THEN 'public'
  ELSE                              'duplicate'
END;

ALTER TABLE stu_ans
  ALTER COLUMN result SET NOT NULL;
