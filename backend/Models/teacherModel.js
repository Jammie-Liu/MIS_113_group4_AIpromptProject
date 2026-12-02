import { query } from '../db/pool.js'

/* professor 表（老師帳號）。login_id 一律存大寫，所以不分大小寫 */

export async function findTeacherById(profId) {
  const { rows } = await query('SELECT prof_id, login_id, name FROM professor WHERE prof_id = $1', [profId])
  return rows[0] ?? null
}

export async function findTeacherByLoginId(loginId) {
  const { rows } = await query('SELECT prof_id, login_id, name FROM professor WHERE login_id = upper($1)', [loginId])
  return rows[0] ?? null
}

// 重複的 login_id 會撞到資料庫的 UNIQUE，丟出的錯誤 code 是 23505，由 controller 轉成 LOGIN_ID_TAKEN
export async function createTeacher({ loginId, name }) {
  const { rows } = await query(
    'INSERT INTO professor (login_id, name) VALUES (upper($1), $2) RETURNING prof_id, login_id, name',
    [loginId, name],
  )
  return rows[0]
}

export async function updateTeacherName(profId, name) {
  const { rows } = await query(
    'UPDATE professor SET name = $2 WHERE prof_id = $1 RETURNING prof_id, login_id, name', [profId, name])
  return rows[0]
}
