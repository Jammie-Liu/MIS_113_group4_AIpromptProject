-- ============================================================================
-- 007_issue_version.sql
-- 2026-12-10：題庫版本紀錄（docs/system-flow.md 八）
--
-- 新表 issue_version：題庫每存檔一次記一筆，存當下的標題、內容、標籤、公開與否。
--   kind：
--     create  ＝ 新增題庫
--     edit    ＝ 編輯自己的題庫（只改公開／私人也算一次）
--     fork    ＝ 改編別人的題庫，建立自己的那份
--     contrib ＝ 別人改編後公開：記在「原本那份」的版本紀錄裡，from_issue_id 指向改編的那份
--   B 改編 A 的題庫：B 那份記 fork／edit；只要 B 那份是公開的，A 那份也同時多一筆 contrib。
--   B 那份是私人的就不會出現在 A 那邊。
--   基本答案不放進版本（另外編輯、可以讓 AI 重新產生）。
--
-- 表裡已經有的資料：不改也不刪任何舊表。每份現有題庫補一筆建立紀錄（用目前內容和建立時間）；
--   改編來的記 fork，原創的記 create；改編且公開的，在原本那份也補一筆 contrib。
-- ============================================================================


-- 14. Issue_version（題庫版本紀錄）
CREATE TABLE issue_version (
  ver_id        INT          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  issue_id      INT          NOT NULL REFERENCES issue(issue_id),        -- 這筆出現在哪一份題庫的版本紀錄裡
  kind          VARCHAR(10)  NOT NULL
                CHECK (kind IN ('create', 'edit', 'fork', 'contrib')),
  prof_id       INT          NOT NULL REFERENCES professor(prof_id),    -- 誰存的
  from_issue_id INT          REFERENCES issue(issue_id),                -- 只有 contrib 用：改編的那份；其他＝空
  topic         VARCHAR(100) NOT NULL,                                  -- 存檔當下的標題
  content       TEXT         NOT NULL,                                  -- 存檔當下的內容
  labels        TEXT[]       NOT NULL DEFAULT '{}',                     -- 存檔當下的標籤名稱（標籤之後改名也不影響舊紀錄）
  publicity     BOOLEAN      NOT NULL,                                  -- 存檔當下公開或私人
  saved_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),                    -- 存檔時間
  CONSTRAINT issue_version_from_only_contrib CHECK ((kind = 'contrib') = (from_issue_id IS NOT NULL))
);

-- 版本紀錄畫面：某一份題庫的紀錄，新的在前
CREATE INDEX issue_version_issue_saved ON issue_version (issue_id, saved_at DESC);


-- 補現有題庫的第一筆紀錄（自己那份：create 或 fork）
INSERT INTO issue_version (issue_id, kind, prof_id, topic, content, labels, publicity, saved_at)
SELECT i.issue_id,
       CASE WHEN i.source_issue_id IS NULL THEN 'create' ELSE 'fork' END,
       i.prof_id, i.topic, i.content,
       COALESCE((SELECT array_agg(l.l_name ORDER BY l.l_name)
                   FROM issue_label il JOIN label l ON l.l_id = il.l_id
                  WHERE il.issue_id = i.issue_id), '{}'),
       i.publicity, i.created_at
  FROM issue i;

-- 改編且公開的：原本那份也補一筆 contrib
INSERT INTO issue_version (issue_id, kind, prof_id, from_issue_id, topic, content, labels, publicity, saved_at)
SELECT i.source_issue_id, 'contrib', i.prof_id, i.issue_id, i.topic, i.content,
       COALESCE((SELECT array_agg(l.l_name ORDER BY l.l_name)
                   FROM issue_label il JOIN label l ON l.l_id = il.l_id
                  WHERE il.issue_id = i.issue_id), '{}'),
       i.publicity, i.created_at
  FROM issue i
 WHERE i.source_issue_id IS NOT NULL AND i.publicity = true;
