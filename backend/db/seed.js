import crypto from 'node:crypto'
import { pool } from './pool.js'
import { resetCompetition } from './competitionReset.js'

/*
  假資料（seed）：給開發、測試用，讓前端接 API 時有東西可以拿。

  `npm run seed` **不會清空任何東西**（2026-12-03 改：以前會清空全部表，組員建的題庫、競賽都不見了）：
  1. 示範老師 T001（張欣綠）、T002（王大明）：沒有才建立
  2. 示範題目「供應鏈勞動爭議」（T002 的公開題目，含原因、解方的基本答案）：沒有才建立
  3. 示範競賽 000000：沒有才建立；有的話**只重置這一場**（學生、對話、答案、提示、4D 分數清掉，回到「等待開始」），
     再放回 3 個假同學和示範的對話、4D 分數
  其他老師的題庫、其他競賽完全不動。

  只想把某一場競賽重來一次（不放假同學）：`npm run reset -- 賽場代碼`（db/reset.js）。
  內容跟學生端 demo（frontend/src/pages/student/data.js）、教師端假帳號（frontend/src/pages/teacher/library.js）對得上。
  NODE_ENV=production 時拒絕執行。
*/

if (process.env.NODE_ENV === 'production') {
  console.error('✗ NODE_ENV=production，不能跑 seed')
  process.exit(1)
}

const token = () => crypto.randomBytes(32).toString('hex') // 64 字元的通行碼

const DEMO_TOPIC = '供應鏈勞動爭議'
const DEMO_CONTENT = '「安心生活」是台灣中大型電商平台，其熱銷生活用品供應商近期被爆料涉及超時工作與未依法投保，引發社群輿論與媒體關注。財務長認為更換供應商將墊高短期成本並影響出貨穩定；永續長主張若不處理將重創品牌信任度；人資長則擔心倉促更換供應商會讓現有窗口的關係與合作細節出現斷層。'
const DEMO_LABELS = ['供應鏈', '企業倫理']
const DEMO_BOARDS = {
  原因: [
    '供應商為壓低成本而讓員工超時工作', '供應商未依法替員工投保', '平台對供應商缺乏勞動條件稽核',
    '採購合約沒有勞動條件的規範', '平台過度依賴單一供應商', '媒體與社群放大品牌信任危機',
  ],
  解方: [
    '提出立即更換供應商方案', '提出要求現供應商限期改善方案', '提出雙供應商並行過渡方案', '提出暫停下單、啟動稽核方案',
  ],
}
const DEMO_CODE = '000000'

const client = await pool.connect()
const done = []
try {
  await client.query('BEGIN')

  // 1. 老師：沒有才建立
  const { rowCount: newTeachers } = await client.query(`
    INSERT INTO professor (login_id, name) VALUES ('T001', '張欣綠'), ('T002', '王大明')
    ON CONFLICT (login_id) DO NOTHING
  `)
  const { rows: profs } = await client.query(`SELECT prof_id, login_id FROM professor WHERE login_id IN ('T001', 'T002')`)
  const profId = Object.fromEntries(profs.map((p) => [p.login_id, p.prof_id]))
  done.push(newTeachers ? `新建老師 ${newTeachers} 位` : '老師 T001、T002 已經在了')

  // 2. 示範題目：沒有才建立（認 T002 的「供應鏈勞動爭議」，有好幾份就用最早那份）
  let { rows: [issue] } = await client.query(
    'SELECT issue_id FROM issue WHERE topic = $1 AND prof_id = $2 ORDER BY issue_id LIMIT 1', [DEMO_TOPIC, profId.T002])
  if (!issue) {
    ({ rows: [issue] } = await client.query(
      `INSERT INTO issue (topic, content, publicity, prof_id, baseline_status) VALUES ($1, $2, true, $3, 'ready')
       RETURNING issue_id`,
      [DEMO_TOPIC, DEMO_CONTENT, profId.T002]))
    for (const name of DEMO_LABELS) {
      await client.query('INSERT INTO label (l_name) VALUES ($1) ON CONFLICT (l_name) DO NOTHING', [name])
      await client.query(
        'INSERT INTO issue_label (issue_id, l_id) SELECT $1, l_id FROM label WHERE l_name = $2', [issue.issue_id, name])
    }
    for (const [type, answers] of Object.entries(DEMO_BOARDS)) {
      const { rows: [q] } = await client.query(
        'INSERT INTO question (issue_id, type) VALUES ($1, $2) RETURNING q_id', [issue.issue_id, type])
      for (const content of answers) await client.query('INSERT INTO basic_ans (q_id, content) VALUES ($1, $2)', [q.q_id, content])
    }
    done.push('新建示範題目「供應鏈勞動爭議」')
  } else {
    // 已經有基本答案卻卡在「產生中」的（舊版 seed 留下的）順手修好
    await client.query(
      `UPDATE issue SET baseline_status = 'ready' WHERE issue_id = $1 AND baseline_status <> 'ready'
          AND EXISTS (SELECT 1 FROM basic_ans b JOIN question q USING (q_id) WHERE q.issue_id = $1)`,
      [issue.issue_id])
    done.push('示範題目已經在了（沒有改它）')
  }
  const { rows: qs } = await client.query('SELECT q_id, type FROM question WHERE issue_id = $1', [issue.issue_id])
  const qIds = Object.fromEntries(qs.map((q) => [q.type, q.q_id]))

  // 3. 示範競賽 000000：沒有才建立；有的話只重置這一場
  let { rows: [com] } = await client.query('SELECT com_id FROM competition WHERE code = $1', [DEMO_CODE])
  if (!com) {
    ({ rows: [com] } = await client.query(
      `INSERT INTO competition (issue_id, prof_id, code, grp_num, stu_num, time)
       VALUES ($1, $2, $3, 4, 12, 10) RETURNING com_id`,
      [issue.issue_id, profId.T001, DEMO_CODE]))
    done.push(`新建示範競賽 ${DEMO_CODE}`)
  } else {
    const n = await resetCompetition(client, com.com_id)
    done.push(`示範競賽 ${DEMO_CODE} 重置成「等待開始」（清掉學生 ${n.students} 人、答案 ${n.answers} 筆）`)
  }

  // 4. 3 個假同學（分在不同組），選組畫面才看得出效果
  const stuIds = []
  for (const [name, group] of [['林小美', 1], ['陳大文', 1], ['黃志明', 3]]) {
    const { rows: [s] } = await client.query(
      'INSERT INTO student (name, com_id, group_id, token) VALUES ($1, $2, $3, $4) RETURNING stu_id',
      [name, com.com_id, group, token()])
    stuIds.push(s.stu_id)
  }

  // 5. 示範的對話＋4D 分數，讓教師端的 4D 畫面有東西看（分數是假的；真的分數由 AI 每則訊息評）
  //    score_4d 每一組是「到這則為止的分數」，同一個學生同一個階段取最新一組；time 用 clock_timestamp() 才分得出先後
  const demoTalks = [
    // [第幾個學生, 階段, 學生問的話, D1 委託, D2 描述, D3 辨識, D4 盡責]
    [0, '原因', '這間公司被爆料的原因可能有哪些？', 15, 18, 10, 20],
    [0, '原因', '你剛剛說的稽核不足，有什麼證據嗎？請列出來源', 18, 20, 17, 22],
    [1, '原因', '原因', 8, 6, 5, 15],
    [2, '原因', '請從財務長、永續長、人資長三個角度，各列出可能的原因', 22, 23, 14, 21],
    [2, '解方', '如果要換供應商，有哪些風險？請不要提到員工個資', 20, 21, 18, 25],
  ]
  for (const [i, type, content, ...scores] of demoTalks) {
    const { rows: [m] } = await client.query(
      `INSERT INTO message (stu_id, q_id, role, content, time) VALUES ($1, $2, 'student', $3, clock_timestamp()) RETURNING mess_id`,
      [stuIds[i], qIds[type], content])
    await client.query(
      `INSERT INTO message (stu_id, q_id, role, content, time) VALUES ($1, $2, 'ai', $3, clock_timestamp())`,
      [stuIds[i], qIds[type], '（示範回覆）\n- 重點一\n- 重點二'])
    for (const [k, score] of scores.entries()) {
      await client.query(
        'INSERT INTO score_4d (mess_id, type, score, suggestion, time) VALUES ($1, $2, $3, $4, clock_timestamp())',
        [m.mess_id, `D${k + 1}`, score, '（示範評語）'])
    }
  }
  done.push('放好 3 個假同學和示範的對話、4D 分數')

  await client.query('COMMIT')
  console.log('✓ seed 完成（其他題庫、競賽都沒動）：\n  - ' + done.join('\n  - '))
} catch (err) {
  await client.query('ROLLBACK')
  console.error('✗ seed 失敗，什麼都沒改：', err.message)
  process.exitCode = 1
} finally {
  client.release()
  await pool.end()
}
