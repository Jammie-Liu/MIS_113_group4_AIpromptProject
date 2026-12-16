import { pool, query } from '../db/pool.js'

/*
  題庫：issue（標題＋內容）＋固定兩題 question（原因、解方）＋ basic_ans（基本答案）＋標籤（label、issue_label）。
  看得到的題目＝自己的，或別人公開的（publicity = true）。
*/

export const STAGE_TYPES = { 1: '原因', 2: '解方' }
const TYPE_STAGE = { 原因: 1, 解方: 2 }

// 這個老師看得到的版本：自己的題庫全部看得到；別人的公開題庫只看得到「存檔當下是公開」的版本（私人時的草稿不給看）
const versionVisible = (prof) => `(i.prof_id = ${prof} OR v.publicity)`

// 列表和詳情共用的欄位：標籤、出題老師、用這份比過幾場、版本紀錄幾筆。prof：目前老師的參數（例如 '$1'）
const issueFields = (prof) => `
  i.issue_id, i.topic, i.content, i.publicity, i.prof_id, i.source_issue_id,
  i.baseline_status, i.created_at, i.updated_at, p.name AS owner_name,
  COALESCE((SELECT array_agg(l.l_name ORDER BY l.l_name)
              FROM issue_label il JOIN label l ON l.l_id = il.l_id
             WHERE il.issue_id = i.issue_id), '{}') AS labels,
  (SELECT count(*)::int FROM competition c WHERE c.issue_id = i.issue_id) AS competition_count,
  (SELECT count(*)::int FROM issue_version v WHERE v.issue_id = i.issue_id AND ${versionVisible(prof)}) AS version_count,
  src.topic AS source_topic, srcp.name AS source_owner_name`

// 改編自哪一份（原創的就是空的）
const ISSUE_JOINS = `
  JOIN professor p ON p.prof_id = i.prof_id
  LEFT JOIN issue src ON src.issue_id = i.source_issue_id
  LEFT JOIN professor srcp ON srcp.prof_id = src.prof_id`

// scope：'mine' 自己的、'shared' 別人公開的；labels：有其中任一個就列出
export async function listIssues(profId, scope, labels) {
  const params = [profId]
  let where = scope === 'mine' ? 'i.prof_id = $1' : 'i.publicity AND i.prof_id <> $1'
  if (labels.length > 0) {
    params.push(labels)
    where += ` AND EXISTS (SELECT 1 FROM issue_label il JOIN label l ON l.l_id = il.l_id
                            WHERE il.issue_id = i.issue_id AND l.l_name = ANY($2))`
  }
  const { rows } = await query(
    `SELECT ${issueFields('$1')} FROM issue i ${ISSUE_JOINS}
      WHERE ${where} ORDER BY i.issue_id DESC`,
    params,
  )
  return rows
}

// 看得到才回傳（自己的或公開的），否則 null
export async function findVisibleIssue(issueId, profId) {
  const { rows } = await query(
    `SELECT ${issueFields('$2')} FROM issue i ${ISSUE_JOINS}
      WHERE i.issue_id = $1 AND (i.prof_id = $2 OR i.publicity)`,
    [issueId, profId],
  )
  return rows[0] ?? null
}

// 兩個階段的基本答案：{ 1: [{ basic_ans_id, content }], 2: [...] }
export async function listBasicAnswersByStage(issueId) {
  const { rows } = await query(
    `SELECT q.type, b.basic_ans_id, b.content
       FROM question q LEFT JOIN basic_ans b ON b.q_id = q.q_id
      WHERE q.issue_id = $1 ORDER BY b.basic_ans_id`,
    [issueId],
  )
  const byStage = { 1: [], 2: [] }
  for (const r of rows) if (r.basic_ans_id) byStage[TYPE_STAGE[r.type]].push({ basic_ans_id: r.basic_ans_id, content: r.content })
  return byStage
}

// 把標籤名稱換成 l_id（沒有的就新增），整組換掉這個題目的標籤
async function replaceLabels(client, issueId, labels) {
  await client.query('DELETE FROM issue_label WHERE issue_id = $1', [issueId])
  for (const name of labels) {
    const { rows: [label] } = await client.query(
      `INSERT INTO label (l_name) VALUES ($1)
       ON CONFLICT (l_name) DO UPDATE SET l_name = EXCLUDED.l_name RETURNING l_id`,
      [name],
    )
    await client.query('INSERT INTO issue_label (issue_id, l_id) VALUES ($1, $2)', [issueId, label.l_id])
  }
}

async function inTransaction(fn) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

/*
  版本紀錄（docs/system-flow.md 八、migration 007）：存好題目和標籤之後、同一個交易裡呼叫，把現在的內容記一筆。
  kind：'create' 新增、'edit' 編輯、'fork' 改編建立。
  這份如果是改編別人的、而且現在是公開的，原本那份也多記一筆 'contrib'（別人改編後公開）。
*/
async function recordVersion(client, issueId, kind) {
  const snapshot = `i.prof_id, i.topic, i.content,
    COALESCE((SELECT array_agg(l.l_name ORDER BY l.l_name)
                FROM issue_label il JOIN label l ON l.l_id = il.l_id WHERE il.issue_id = i.issue_id), '{}'),
    i.publicity`
  await client.query(
    `INSERT INTO issue_version (issue_id, kind, prof_id, topic, content, labels, publicity)
     SELECT i.issue_id, $2, ${snapshot} FROM issue i WHERE i.issue_id = $1`,
    [issueId, kind],
  )
  await client.query(
    `INSERT INTO issue_version (issue_id, kind, from_issue_id, prof_id, topic, content, labels, publicity)
     SELECT src.issue_id, 'contrib', i.issue_id, ${snapshot}
       FROM issue i JOIN issue src ON src.issue_id = i.source_issue_id
      WHERE i.issue_id = $1 AND i.publicity AND src.prof_id <> i.prof_id`,
    [issueId],
  )
}

// 一份題庫的版本紀錄，新的在前（只列這個老師看得到的，筆數跟 version_count 一致）
export async function listVersions(issueId, profId) {
  const { rows } = await query(
    `SELECT v.ver_id, v.kind, v.prof_id, p.name AS editor_name, v.from_issue_id, v.topic, v.content, v.labels,
            v.publicity, v.saved_at
       FROM issue_version v
       JOIN issue i ON i.issue_id = v.issue_id
       JOIN professor p ON p.prof_id = v.prof_id
      WHERE v.issue_id = $1 AND ${versionVisible('$2')}
      ORDER BY v.saved_at DESC, v.ver_id DESC`,
    [issueId, profId],
  )
  return rows
}

// 新增題目：issue（baseline_status 預設 generating）＋兩題 question＋標籤，同一個交易
export async function createIssue(profId, { topic, content, labels, publicity }) {
  return inTransaction(async (client) => {
    const { rows: [issue] } = await client.query(
      `INSERT INTO issue (topic, content, publicity, prof_id) VALUES ($1, $2, $3, $4) RETURNING issue_id`,
      [topic, content, publicity, profId],
    )
    for (const type of Object.values(STAGE_TYPES)) {
      await client.query('INSERT INTO question (issue_id, type) VALUES ($1, $2)', [issue.issue_id, type])
    }
    await replaceLabels(client, issue.issue_id, labels)
    await recordVersion(client, issue.issue_id, 'create')
    return issue.issue_id
  })
}

/*
  改編（docs/api-teacher-competition.md 2.5.5）：新增一份自己的題目，source_issue_id 指回原本那份，
  兩題 question＋標籤，基本答案從原本那份複製。原本那份完全不動。同一個交易。
  回傳 { issueId, copied }：copied＝兩個階段都有複製到基本答案（沒有的話 controller 會叫 AI 重新產生）。
*/
export async function forkIssue(profId, sourceId, { topic, content, labels, publicity }) {
  return inTransaction(async (client) => {
    const { rows: [src] } = await client.query('SELECT baseline_status FROM issue WHERE issue_id = $1', [sourceId])
    const { rows: [issue] } = await client.query(
      `INSERT INTO issue (topic, content, publicity, prof_id, source_issue_id) VALUES ($1, $2, $3, $4, $5)
       RETURNING issue_id`,
      [topic, content, publicity, profId, sourceId],
    )
    let copiedStages = 0
    for (const type of Object.values(STAGE_TYPES)) {
      const { rows: [q] } = await client.query(
        'INSERT INTO question (issue_id, type) VALUES ($1, $2) RETURNING q_id', [issue.issue_id, type])
      if (src.baseline_status !== 'ready') continue // 原本那份還沒好：不複製，改由 AI 產生
      const { rowCount } = await client.query(
        `INSERT INTO basic_ans (q_id, content)
         SELECT $1, b.content FROM basic_ans b JOIN question sq ON sq.q_id = b.q_id
          WHERE sq.issue_id = $2 AND sq.type = $3 ORDER BY b.basic_ans_id`,
        [q.q_id, sourceId, type],
      )
      if (rowCount > 0) copiedStages++
    }
    const copied = copiedStages === 2
    if (copied) await client.query(`UPDATE issue SET baseline_status = 'ready' WHERE issue_id = $1`, [issue.issue_id])
    await replaceLabels(client, issue.issue_id, labels)
    await recordVersion(client, issue.issue_id, 'fork')
    return { issueId: issue.issue_id, copied }
  })
}

// 修改題目：只改有給的欄位；labels 有給就整組換掉
export async function updateIssue(issueId, { topic, content, publicity, labels }) {
  await inTransaction(async (client) => {
    await client.query(
      `UPDATE issue SET topic = COALESCE($2, topic), content = COALESCE($3, content),
              publicity = COALESCE($4, publicity), updated_at = now()
        WHERE issue_id = $1`,
      [issueId, topic ?? null, content ?? null, publicity ?? null],
    )
    if (labels) await replaceLabels(client, issueId, labels)
    await recordVersion(client, issueId, 'edit')
  })
}

// 自己看得到的題目上有的標籤（篩選器用）
export async function listVisibleLabels(profId) {
  const { rows } = await query(
    `SELECT DISTINCT l.l_name FROM label l
       JOIN issue_label il ON il.l_id = l.l_id JOIN issue i ON i.issue_id = il.issue_id
      WHERE i.prof_id = $1 OR i.publicity ORDER BY l.l_name`,
    [profId],
  )
  return rows.map((r) => r.l_name)
}

/* ---------- 基本答案 ---------- */

// 一格基本答案＋它屬於哪個題目、哪個階段、有沒有學生答到過
export async function findBasicAnswer(basicAnsId) {
  const { rows } = await query(
    `SELECT b.basic_ans_id, b.content, q.type, i.issue_id, i.prof_id,
            EXISTS (SELECT 1 FROM stu_ans a WHERE a.basic_ans_id = b.basic_ans_id) AS in_use
       FROM basic_ans b JOIN question q ON q.q_id = b.q_id JOIN issue i ON i.issue_id = q.issue_id
      WHERE b.basic_ans_id = $1`,
    [basicAnsId],
  )
  const row = rows[0]
  return row ? { ...row, stage: TYPE_STAGE[row.type] } : null
}

export async function updateBasicAnswer(basicAnsId, issueId, content) {
  await query('UPDATE basic_ans SET content = $2 WHERE basic_ans_id = $1', [basicAnsId, content])
  await query('UPDATE issue SET updated_at = now() WHERE issue_id = $1', [issueId])
}

export async function deleteBasicAnswer(basicAnsId, issueId) {
  await query('DELETE FROM basic_ans WHERE basic_ans_id = $1', [basicAnsId])
  await query('UPDATE issue SET updated_at = now() WHERE issue_id = $1', [issueId])
}

/* ---------- AI 產生基本答案用（Services/baselineService.js） ---------- */

// 只有還沒在產生中的才能改成 generating（避免同時產生兩次）；改成功回 true
export async function markBaselineGenerating(issueId) {
  const { rowCount } = await query(
    `UPDATE issue SET baseline_status = 'generating' WHERE issue_id = $1 AND baseline_status <> 'generating'`,
    [issueId],
  )
  return rowCount > 0
}

export async function getIssueForBaseline(issueId) {
  const { rows: [issue] } = await query('SELECT issue_id, topic, content FROM issue WHERE issue_id = $1', [issueId])
  const { rows: questions } = await query('SELECT q_id, issue_id, type FROM question WHERE issue_id = $1', [issueId])
  return { issue, questions }
}

// AI 產生好的基本答案整組換上去，狀態改 ready（同一個交易）
export async function saveBaseline(issueId, rows) {
  await inTransaction(async (client) => {
    await client.query(
      'DELETE FROM basic_ans WHERE q_id IN (SELECT q_id FROM question WHERE issue_id = $1)', [issueId])
    for (const r of rows) {
      await client.query('INSERT INTO basic_ans (q_id, content) VALUES ($1, $2)', [r.q_id, r.content])
    }
    await client.query(
      `UPDATE issue SET baseline_status = 'ready', updated_at = now() WHERE issue_id = $1`, [issueId])
  })
}

export async function markBaselineFailed(issueId) {
  await query(`UPDATE issue SET baseline_status = 'failed' WHERE issue_id = $1`, [issueId])
}
