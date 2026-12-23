import crypto from 'node:crypto'
import { query } from '../db/pool.js'

/* 教師端的競賽：發起、列表、詳情、監控台。只看得到自己發起的。 */

// 賽場代碼：6 碼大寫英文＋數字，拿掉容易看錯的 0/O、1/I/L
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
function randomCode() {
  return Array.from(crypto.randomBytes(6), (b) => CODE_CHARS[b % CODE_CHARS.length]).join('')
}

// 代碼撞到別場（UNIQUE）就換一個再試
export async function createCompetition(profId, { issueId, groupCount, stuNum, stageMinutes }) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const { rows: [c] } = await query(
        `INSERT INTO competition (issue_id, prof_id, code, grp_num, stu_num, time)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING com_id`,
        [issueId, profId, randomCode(), groupCount, stuNum, stageMinutes],
      )
      return c.com_id
    } catch (err) {
      if (err.code !== '23505') throw err // 不是代碼重複就直接丟出去
    }
  }
  throw new Error('產生賽場代碼一直重複，請再試一次')
}

const COMPETITION_FIELDS = `
  c.com_id, c.code, c.issue_id, i.topic, c.grp_num, c.stu_num, c.time, c.current_stage, c.status,
  c.stage_ends_at, c.remaining_sec, c.created_at, c.ended_at, c.graded_at, now() AS server_time,
  (SELECT count(*)::int FROM student s WHERE s.com_id = c.com_id) AS joined_count,
  (SELECT avg(t)::float FROM (SELECT sum(a.score) AS t FROM stu_ans a JOIN student s ON s.stu_id = a.stu_id
                               WHERE s.com_id = c.com_id GROUP BY a.stu_id) x) AS avg_answer_score`

// history：已結束；active：還沒結束
export async function listCompetitions(profId, status) {
  const where = status === 'history' ? `c.status = 'ended'` : `c.status <> 'ended'`
  const { rows } = await query(
    `SELECT ${COMPETITION_FIELDS} FROM competition c JOIN issue i ON i.issue_id = c.issue_id
      WHERE c.prof_id = $1 AND ${where} ORDER BY c.created_at DESC, c.com_id DESC`,
    [profId],
  )
  return rows
}

// 自己發起的才回傳，否則 null
export async function findOwnCompetition(comId, profId) {
  const { rows } = await query(
    `SELECT ${COMPETITION_FIELDS} FROM competition c JOIN issue i ON i.issue_id = c.issue_id
      WHERE c.com_id = $1 AND c.prof_id = $2`,
    [comId, profId],
  )
  return rows[0] ?? null
}

/* ---------- 監控台 ---------- */

// 兩個階段的答案板（老師看得到內容）：[{ type, q_id, basic_ans_id, content }]，依 basic_ans_id 排（就是 index 的順序）
export async function listBoard(issueId) {
  const { rows } = await query(
    `SELECT q.type, q.q_id, b.basic_ans_id, b.content
       FROM question q JOIN basic_ans b ON b.q_id = q.q_id
      WHERE q.issue_id = $1 ORDER BY b.basic_ans_id`,
    [issueId],
  )
  return rows
}

// 這場的學生，加上跟 AI 講了幾句、送了幾個答案
export async function listStudentsWithActivity(comId) {
  const { rows } = await query(
    `SELECT s.stu_id, s.name, s.group_id,
            (SELECT count(*)::int FROM message m WHERE m.stu_id = s.stu_id AND m.role = 'student') AS message_count,
            (SELECT count(*)::int FROM stu_ans a WHERE a.stu_id = s.stu_id) AS answer_count
       FROM student s WHERE s.com_id = $1 ORDER BY s.stu_id`,
    [comId],
  )
  return rows
}

// 這場所有送出的答案（算每組亮了哪幾格、每組總分、公開搶答區）
export async function listAnswers(comId) {
  const { rows } = await query(
    `SELECT a.stu_ans_id, a.q_id, a.content, a.basic_ans_id, a.score, a.result, a.time, s.group_id, s.name
       FROM stu_ans a JOIN student s ON s.stu_id = a.stu_id
      WHERE s.com_id = $1 ORDER BY a.time, a.stu_ans_id`,
    [comId],
  )
  return rows
}

/* ---------- 4D（docs/api-teacher-competition.md 3.6） ---------- */

/*
  每個學生、每個階段、每個維度「最新的一組」分數（migration 006：每次評分寫一組 D1～D4，
  AI 層算好的是「到目前為止的回合分數」，所以最新的一組就是目前分數，階段結束後就是回合分數，不用再平均）。
  評分可能對到一則訊息（mess_id）或一次送出的答案（stu_ans_id），兩種都要找回是哪個學生、哪個階段。
  回傳 [{ stu_id, stage_type, dim, score, suggestion, time, graded }]，graded＝這個學生這個階段被評過幾次
*/
export async function listStudentFourD(comId) {
  const { rows } = await query(
    `WITH scored AS (
       SELECT COALESCE(m.stu_id, a.stu_id) AS stu_id, COALESCE(m.q_id, a.q_id) AS q_id,
              sc.type, sc.score, sc.suggestion, sc.time, sc.score_4d_id, COALESCE(sc.mess_id, -sc.stu_ans_id) AS source
         FROM score_4d sc
         LEFT JOIN message m ON m.mess_id = sc.mess_id
         LEFT JOIN stu_ans a ON a.stu_ans_id = sc.stu_ans_id
     ), latest AS (
       SELECT DISTINCT ON (stu_id, q_id, type) stu_id, q_id, type, score, suggestion, time
         FROM scored ORDER BY stu_id, q_id, type, time DESC, score_4d_id DESC
     ), counts AS (
       SELECT stu_id, q_id, count(DISTINCT source)::int AS graded FROM scored GROUP BY stu_id, q_id
     )
     SELECT l.stu_id, q.type AS stage_type, l.type AS dim, l.score::float AS score, l.suggestion, l.time, c.graded
       FROM latest l
       JOIN student s ON s.stu_id = l.stu_id
       JOIN question q ON q.q_id = l.q_id
       JOIN counts c ON c.stu_id = l.stu_id AND c.q_id = l.q_id
      WHERE s.com_id = $1`,
    [comId],
  )
  return rows
}

/*
  好幾場一次查：每場每個學生「最新的一組」4D 分數（競賽列表的平均 4D 用；規則同上面的 listStudentFourD）。
  列表每場各查一次的話，資料庫在雪梨、來回一趟約 0.15 秒，競賽越多越慢，所以合成一次。
  先用 student 篩到這幾場，再去對訊息和答案。回傳 [{ com_id, stu_id, stage_type, dim, score }]
*/
export async function listFourDScores(comIds) {
  if (comIds.length === 0) return []
  const { rows } = await query(
    `WITH scored AS (
       SELECT s.com_id, s.stu_id, m.q_id, sc.type, sc.score, sc.time, sc.score_4d_id
         FROM student s JOIN message m ON m.stu_id = s.stu_id JOIN score_4d sc ON sc.mess_id = m.mess_id
        WHERE s.com_id = ANY($1)
       UNION ALL
       SELECT s.com_id, s.stu_id, a.q_id, sc.type, sc.score, sc.time, sc.score_4d_id
         FROM student s JOIN stu_ans a ON a.stu_id = s.stu_id JOIN score_4d sc ON sc.stu_ans_id = a.stu_ans_id
        WHERE s.com_id = ANY($1)
     )
     SELECT DISTINCT ON (x.stu_id, x.q_id, x.type)
            x.com_id, x.stu_id, q.type AS stage_type, x.type AS dim, x.score::float AS score
       FROM scored x JOIN question q ON q.q_id = x.q_id
      ORDER BY x.stu_id, x.q_id, x.type, x.time DESC, x.score_4d_id DESC`,
    [comIds],
  )
  return rows
}

// 確認評分（3.8）：記下 graded_at。只有已經結束、還沒確認過的才會改到，改到回 true
export async function confirmGrading(comId) {
  const { rowCount } = await query(
    `UPDATE competition SET graded_at = now() WHERE com_id = $1 AND status = 'ended' AND graded_at IS NULL`, [comId])
  return rowCount > 0
}
