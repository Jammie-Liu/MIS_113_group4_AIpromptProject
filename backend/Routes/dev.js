import { Router } from 'express'
import { HttpError } from '../Middleware/httpError.js'
import { requireStudent } from '../Middleware/studentAuth.js'
import { CONTROL_ACTIONS, controlCompetition } from '../Models/competitionControl.js'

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

export default router
