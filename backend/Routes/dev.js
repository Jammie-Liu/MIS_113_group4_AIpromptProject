import { Router } from 'express'
import { HttpError } from '../Middleware/httpError.js'
import { requireStudent } from '../Middleware/studentAuth.js'
import { CONTROL_ACTIONS, controlCompetition } from '../Models/competitionControl.js'
import { pool } from '../db/pool.js'
import { resetCompetition } from '../db/competitionReset.js'

/*
  ⚠️ 開發測試專用：讓學生端的「（Demo）老師開始競賽」等按鈕能真的改競賽狀態。
  - 帶學生的通行碼，改的是「這個學生所在的那場競賽」
  - NODE_ENV=production 時整組不掛上去（index.js），正式上線不會有
  - 教師端已經有正式的 API（POST /teacher/competitions/:id/<動作>），教師端前端接好之後就可以把這個檔案刪掉
  動作的邏輯跟教師端共用 Models/competitionControl.js。
*/
const router = Router()

router.post('/dev/competition/:action', requireStudent, async (req, res) => {
  const { action } = req.params
  if (!CONTROL_ACTIONS.includes(action)) throw new HttpError(404, 'NOT_FOUND', `沒有這個動作：${action}`)
  const ok = await controlCompetition(req.student.com_id, action)
  if (!ok) throw new HttpError(409, 'INVALID_STATE', '現在的競賽狀態不能做這個動作')
  res.json({ ok: true })
})

// 重置測試場：學生端輸入代碼畫面的「（Demo）重置測試場 000000」按鈕用，跟 `npm run reset -- 000000` 一樣
// - 不用通行碼（還沒加入就要能按），但**只能重置 000000**，其他競賽碰不到
// - 這場的學生、對話、答案、提示、4D 全部清掉，回到「等待開始」；正在用這場的人通行碼會失效，要重新加入
const DEMO_CODE = '000000'
router.post('/dev/reset-demo', async (req, res) => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const { rows: [c] } = await client.query('SELECT com_id FROM competition WHERE code = $1', [DEMO_CODE])
    if (!c) throw new HttpError(404, 'COMPETITION_NOT_FOUND', `找不到測試場 ${DEMO_CODE}，請先在 backend 跑 npm run seed`)
    const counts = await resetCompetition(client, c.com_id)
    await client.query('COMMIT')
    res.json({ ok: true, code: DEMO_CODE, cleared: counts })
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
})

export default router
