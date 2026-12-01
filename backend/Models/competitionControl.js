import { query } from '../db/pool.js'

/*
  競賽的開始／暫停／繼續／加時／開放解方／結束（狀態怎麼變見 migrations/003 的註解）。
  教師端 API（Controllers/teacherController.js）和開發測試用的 Routes/dev.js 共用這一份。
  每個動作只在「目前狀態可以做」的時候才會改到資料（WHERE 條件），沒改到就回 false（→ 409 INVALID_STATE）。
*/

const ACTIONS = {
  start: `UPDATE competition SET status = 'running', current_stage = 1,
            stage_ends_at = now() + make_interval(mins => time), remaining_sec = NULL
          WHERE com_id = $1 AND status = 'waiting'`,
  pause: `UPDATE competition SET status = 'paused',
            remaining_sec = GREATEST(0, EXTRACT(EPOCH FROM stage_ends_at - now()))::int
          WHERE com_id = $1 AND status = 'running'`,
  resume: `UPDATE competition SET status = 'running',
             stage_ends_at = now() + make_interval(secs => remaining_sec), remaining_sec = NULL
           WHERE com_id = $1 AND status = 'paused'`,
  // $2：加幾分鐘
  extend: `UPDATE competition SET
             stage_ends_at = CASE WHEN status = 'running' THEN stage_ends_at + make_interval(mins => $2) ELSE stage_ends_at END,
             remaining_sec = CASE WHEN status = 'paused' THEN remaining_sec + $2 * 60 ELSE remaining_sec END
           WHERE com_id = $1 AND status IN ('running', 'paused')`,
  'next-stage': `UPDATE competition SET status = 'running', current_stage = 2,
                   stage_ends_at = now() + make_interval(mins => time), remaining_sec = NULL
                 WHERE com_id = $1 AND current_stage = 1 AND status IN ('running', 'paused')`,
  end: `UPDATE competition SET status = 'ended', ended_at = now()
        WHERE com_id = $1 AND status <> 'ended'`,
}

export const CONTROL_ACTIONS = Object.keys(ACTIONS)

export async function controlCompetition(comId, action, { minutes = 2 } = {}) {
  const params = action === 'extend' ? [comId, minutes] : [comId]
  const { rowCount } = await query(ACTIONS[action], params)
  return rowCount > 0
}
