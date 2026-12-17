import { pool, query } from '../db/pool.js'

/*
  4D 評分的存取（migration 006）：
  - score_4d_state：每個學生、每個階段一份 AI 層的評分紀錄（JSON），原封不動存、原封不動交回 AI 層
  - score_4d：每次評分寫四列（D1～D4），對到這則訊息（mess_id）或這次送出的答案（stu_ans_id）
  讀分數：某個學生某個階段「最新的一組」就是目前分數（Models/teacherCompetitionModel.js 的 listStudentFourD）
*/

export async function getFourDState(stuId, qId) {
  const { rows } = await query('SELECT state FROM score_4d_state WHERE stu_id = $1 AND q_id = $2', [stuId, qId])
  return rows[0]?.state ?? null
}

// 這次評分的結果：state 寫回去、rows（D1～D4）寫進 score_4d，同一個交易
export async function saveFourD({ stuId, qId, state, rows, messId = null, stuAnsId = null }) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(
      `INSERT INTO score_4d_state (stu_id, q_id, state) VALUES ($1, $2, $3)
       ON CONFLICT (stu_id, q_id) DO UPDATE SET state = EXCLUDED.state, updated_at = now()`,
      [stuId, qId, state],
    )
    for (const r of rows) {
      await client.query(
        'INSERT INTO score_4d (mess_id, stu_ans_id, type, score, suggestion) VALUES ($1, $2, $3, $4, $5)',
        [messId, stuAnsId, r.type, r.score ?? 0, r.suggestion ?? null],
      )
    }
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

// 到某一則為止的對話（給 AI 評那一則）：[{ role: 'student' | 'ai', content }]；messId 不給＝到目前為止全部
export async function listConversationUpTo(stuId, qId, messId = null) {
  const { rows } = await query(
    `SELECT role, content FROM message
      WHERE stu_id = $1 AND q_id = $2 AND ($3::int IS NULL OR mess_id <= $3) ORDER BY time, mess_id`,
    [stuId, qId, messId],
  )
  return rows
}

// 這個學生這個階段到目前為止送出的答案內容
export async function listAnswerContents(stuId, qId) {
  const { rows } = await query(
    'SELECT content FROM stu_ans WHERE stu_id = $1 AND q_id = $2 ORDER BY time, stu_ans_id', [stuId, qId])
  return rows.map((r) => r.content)
}

// 一個學生自己的目前分數（學生端 8.7）：每個階段、每個維度最新的一筆
// 回傳 [{ stage_type, dim, score, suggestion }]；還沒被評過＝空陣列
export async function listLatestFourD(stuId) {
  const { rows } = await query(
    `SELECT DISTINCT ON (q.q_id, sc.type)
            q.type AS stage_type, sc.type AS dim, sc.score::float AS score, sc.suggestion
       FROM score_4d sc
       LEFT JOIN message m ON m.mess_id = sc.mess_id
       LEFT JOIN stu_ans a ON a.stu_ans_id = sc.stu_ans_id
       JOIN question q ON q.q_id = COALESCE(m.q_id, a.q_id)
      WHERE m.stu_id = $1 OR a.stu_id = $1
      ORDER BY q.q_id, sc.type, sc.time DESC, sc.score_4d_id DESC`,
    [stuId],
  )
  return rows
}
