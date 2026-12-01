import crypto from 'node:crypto'
import { HttpError } from './httpError.js'
import { findTeacherById } from '../Models/teacherModel.js'

/*
  老師的通行碼（docs/api-teacher-competition.md 第 0 節）：
  內容是「我是第幾號老師、幾點前有效」，後面接一段用密鑰算出來的簽名。
  後端收到時用同一把密鑰重算簽名，對得上才算數，所以不用存進資料庫，別人也偽造不了。

  - 密鑰：.env 的 AUTH_SECRET。開發時沒設就用下面的開發用密鑰（等於公開，只能測試用）；
    正式上線（NODE_ENV=production）沒設就拒絕啟動
  - 有效 7 天
  - 之後加密碼：只改「登入」那一步（先檢查密碼再發通行碼），這裡不用動
*/

const DEV_SECRET = 'mis113-dev-only-secret-do-not-use-in-production'
const TOKEN_DAYS = 7

let SECRET = process.env.AUTH_SECRET
if (!SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('正式環境一定要在 .env 設 AUTH_SECRET（老師通行碼的密鑰）')
  }
  console.warn('⚠️ 沒有設 AUTH_SECRET，老師通行碼先用開發用密鑰（只能測試用）')
  SECRET = DEV_SECRET
}

const b64url = (buf) => Buffer.from(buf).toString('base64url')
const sign = (payload) => crypto.createHmac('sha256', SECRET).update(payload).digest('base64url')

export function createTeacherToken(profId) {
  const payload = b64url(JSON.stringify({ role: 'teacher', profId, exp: Date.now() + TOKEN_DAYS * 86400_000 }))
  return `${payload}.${sign(payload)}`
}

// 對不上、過期、格式不對都回 null
function readToken(token) {
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null
  const expected = sign(payload)
  if (signature.length !== expected.length
    || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (data.role !== 'teacher' || !Number.isInteger(data.profId) || data.exp < Date.now()) return null
    return data
  } catch {
    return null
  }
}

/*
  教師端 API 的檢查：header 要帶 `Authorization: Bearer <token>`。
  通過的話把老師放在 req.teacher：{ prof_id, login_id, name }
*/
export async function requireTeacher(req, res, next) {
  const match = /^Bearer\s+(\S+)$/.exec(req.get('Authorization') ?? '')
  const data = match ? readToken(match[1]) : null
  const teacher = data ? await findTeacherById(data.profId) : null
  if (!teacher) throw new HttpError(401, 'INVALID_TOKEN', '登入已失效，請重新登入')
  req.teacher = teacher
  next()
}
