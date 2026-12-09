import { pool, query } from '../db/pool.js'
import { splitReply } from '../Services/ai/answerAI.js'

/*
  message 表（跟 AI 的對話）。
  AI 回覆怎麼存（2026-12-09）：message.content 是「自然語言的回答」＋最後一段「【候選答案】」列點（只放原因／解方，AI 層 answerAI.js）。
  讀出來時用 AI 層的 splitReply 拆開：回答給聊天區（content），列點給勾選區（points）（docs/api-student.md 5.1）。
*/

export function toPoints(content) {
  return splitReply(content).points
}

// 聊天區要顯示的那段（不含「【候選答案】」列點）
export function toReply(content) {
  return splitReply(content).reply
}

export async function listMessages(stuId, qId) {
  const { rows } = await query(
    `SELECT mess_id, role, content, time FROM message
      WHERE stu_id = $1 AND q_id = $2 ORDER BY time, mess_id`,
    [stuId, qId],
  )
  return rows
}

// 學生這則＋AI 這則一起存（要嘛兩則都存、要嘛都不存）
export async function insertExchange(stuId, qId, studentContent, aiContent) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const insert = (role, content) => client.query(
      `INSERT INTO message (stu_id, q_id, role, content) VALUES ($1, $2, $3, $4)
       RETURNING mess_id, role, content, time`,
      [stuId, qId, role, content],
    )
    const { rows: [studentMessage] } = await insert('student', studentContent)
    const { rows: [aiMessage] } = await insert('ai', aiContent)
    await client.query('COMMIT')
    return { studentMessage, aiMessage }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
