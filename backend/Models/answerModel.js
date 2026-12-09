import { pool, query } from '../db/pool.js'

/* stu_ans 表（學生送出的答案）、基本答案板、公開搶答區 */

export async function listBasicAnswers(qId) {
  const { rows } = await query(
    'SELECT basic_ans_id, content FROM basic_ans WHERE q_id = $1 ORDER BY basic_ans_id', [qId])
  return rows
}

// 某一組在某個階段已經亮的格子：每格只取最早答到的那一筆
export async function listRevealed(comId, groupId, qId) {
  const { rows } = await query(
    `SELECT DISTINCT ON (a.basic_ans_id) a.basic_ans_id, s.name
       FROM stu_ans a JOIN student s ON s.stu_id = a.stu_id
      WHERE s.com_id = $1 AND s.group_id = $2 AND a.q_id = $3 AND a.basic_ans_id IS NOT NULL
      ORDER BY a.basic_ans_id, a.time, a.stu_ans_id`,
    [comId, groupId, qId],
  )
  return rows
}

// 公開搶答區：搶答成功的（result = public，migration 005），依送出時間
export async function listPublicAnswers(comId, qId, db = { query }) {
  const { rows } = await db.query(
    `SELECT a.stu_ans_id, a.content, a.score, a.time, s.group_id, s.name
       FROM stu_ans a JOIN student s ON s.stu_id = a.stu_id
      WHERE s.com_id = $1 AND a.q_id = $2 AND a.result = 'public'
      ORDER BY a.time, a.stu_ans_id`,
    [comId, qId],
  )
  return rows
}

/*
  送出答案：在同一個交易裡「讀目前狀態 → 判斷 → 寫入」。
  先用 pg_advisory_xact_lock 把「這場競賽的這個階段」鎖住，同時有人送出時會排隊，
  避免同組兩個人同時答到同一格都算分、或兩個人同時搶到同一則搶答。
  judge({ revealedIds, publicAnswers }) 回傳要寫入的每一筆 { content, basicAnsId, score, result, reason }
  （result：basic／public／duplicate／none）。revealedIds、publicAnswers 是鎖住之後讀到的最新狀態。
*/
export async function submitAnswers({ comId, groupId, qId, stuId }, judge) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock($1, $2)', [comId, qId])
    const { rows: revealed } = await client.query(
      `SELECT DISTINCT a.basic_ans_id FROM stu_ans a JOIN student s ON s.stu_id = a.stu_id
        WHERE s.com_id = $1 AND s.group_id = $2 AND a.q_id = $3 AND a.basic_ans_id IS NOT NULL`,
      [comId, groupId, qId],
    )
    const publicAnswers = await listPublicAnswers(comId, qId, client)
    const decisions = judge({
      revealedIds: new Set(revealed.map((r) => r.basic_ans_id)),
      publicAnswers,
    })
    for (const d of decisions) {
      const { rows: [row] } = await client.query(
        `INSERT INTO stu_ans (stu_id, q_id, content, basic_ans_id, score, result, reason)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING stu_ans_id`,
        [stuId, qId, d.content, d.basicAnsId, d.score, d.result, d.reason ?? null],
      )
      d.stuAnsId = row.stu_ans_id // 4D 評分（送出答案那次）要對到一筆 stu_ans
    }
    await client.query('COMMIT')
    return decisions
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

// 本場分數（docs/api-student.md 第 4 節）：這組兩個階段加起來的總分、我自己的總分（stu_ans.score 加總）
export async function getScores(comId, groupId, stuId) {
  const { rows: [r] } = await query(
    `SELECT COALESCE(sum(a.score) FILTER (WHERE $2::int IS NOT NULL AND s.group_id = $2), 0)::float AS group_score,
            COALESCE(sum(a.score) FILTER (WHERE a.stu_id = $3), 0)::float AS my_score
       FROM stu_ans a JOIN student s ON s.stu_id = a.stu_id
      WHERE s.com_id = $1`,
    [comId, groupId, stuId],
  )
  return { group: r.group_score, mine: r.my_score }
}
