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
  (SELECT count(*)::int FROM student s WHERE s.com_id = c.com_id) AS joined_count`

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

// 每個學生、每個維度的平均分數。byStage = true 時再依階段（question.type）分開
export async function listStudentFourD(comId, byStage) {
  const { rows } = await query(
    `SELECT m.stu_id, ${byStage ? 'q.type AS stage_type,' : ''} sc.type AS dim,
            avg(sc.score)::float AS score, count(DISTINCT m.mess_id)::int AS messages
       FROM score_4d sc
       JOIN message m ON m.mess_id = sc.mess_id
       JOIN student s ON s.stu_id = m.stu_id
       ${byStage ? 'JOIN question q ON q.q_id = m.q_id' : ''}
      WHERE s.com_id = $1
      GROUP BY m.stu_id, ${byStage ? 'q.type,' : ''} sc.type`,
    [comId],
  )
  return rows
}
