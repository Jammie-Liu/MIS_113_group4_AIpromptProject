import { pool } from './pool.js'
import { resetCompetition } from './competitionReset.js'

/*
  重置一場競賽，讓大家可以從頭再測一次流程：
    npm run reset -- 000000        （後面接賽場代碼，不分大小寫）
  - 只動這一場：學生、對話、答案、4D 分數、教師提示全部清掉，狀態回到「等待開始」
  - 其他競賽、題庫、老師帳號完全不動
  - 這場的學生被清掉後，瀏覽器裡的通行碼會失效，學生端會自動回到輸入代碼的畫面，重新加入就好
  - NODE_ENV=production 時拒絕執行（正式上線不能隨便重置）
*/

if (process.env.NODE_ENV === 'production') {
  console.error('✗ NODE_ENV=production，不能重置競賽')
  process.exit(1)
}

const code = process.argv[2]
if (!code) {
  console.error('✗ 要給賽場代碼，例如：npm run reset -- 000000')
  process.exit(1)
}

const client = await pool.connect()
try {
  await client.query('BEGIN')
  const { rows: [c] } = await client.query(
    'SELECT com_id, code FROM competition WHERE upper(code) = upper($1)', [code])
  if (!c) throw new Error(`找不到賽場代碼 ${code}`)
  const n = await resetCompetition(client, c.com_id)
  await client.query('COMMIT')
  console.log(`✓ 競賽 ${c.code} 已重置成「等待開始」：清掉學生 ${n.students} 人、對話 ${n.messages} 則、答案 ${n.answers} 筆、提示 ${n.hints} 則、4D 分數 ${n.score4d} 筆`)
} catch (err) {
  await client.query('ROLLBACK')
  console.error('✗ 重置失敗，什麼都沒改：', err.message)
  process.exitCode = 1
} finally {
  client.release()
  await pool.end()
}
