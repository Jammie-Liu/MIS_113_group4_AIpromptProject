import { query } from '../db/pool.js'

/* hint 表（教師推播提示，migration 004）：group_id 空的＝推給全班，有值＝推給那一組 */

export async function createHint(comId, groupId, content) {
  const { rows } = await query(
    `INSERT INTO hint (com_id, group_id, content) VALUES ($1, $2, $3)
     RETURNING hint_id, group_id, content, time`,
    [comId, groupId, content],
  )
  return rows[0]
}

// 老師看：這場所有提示
export async function listHints(comId) {
  const { rows } = await query(
    'SELECT hint_id, group_id, content, time FROM hint WHERE com_id = $1 ORDER BY time, hint_id', [comId])
  return rows
}

// 學生看：推給全班的＋推給自己這組的（還沒選組就只看得到全班的）
export async function listHintsForStudent(comId, groupId) {
  const { rows } = await query(
    `SELECT hint_id, group_id, content, time FROM hint
      WHERE com_id = $1 AND (group_id IS NULL OR group_id = $2)
      ORDER BY time, hint_id`,
    [comId, groupId],
  )
  return rows
}
