import { HttpError } from '../Middleware/httpError.js'
import { createTeacherToken } from '../Middleware/teacherAuth.js'
import { createTeacher, findTeacherByLoginId, updateTeacherName } from '../Models/teacherModel.js'
import {
  STAGE_TYPES, createIssue, deleteBasicAnswer, findBasicAnswer, findVisibleIssue, forkIssue, listBasicAnswersByStage,
  listIssues, listVisibleLabels, markBaselineGenerating, updateBasicAnswer, updateIssue,
} from '../Models/issueModel.js'
import {
  createCompetition, findOwnCompetition, listAnswers, listBoard, listCompetitions, listStudentFourD,
  listStudentsWithActivity,
} from '../Models/teacherCompetitionModel.js'
import { CONTROL_ACTIONS, controlCompetition } from '../Models/competitionControl.js'
import { startBaselineGeneration } from '../Services/baselineService.js'
import { createHint, listHints } from '../Models/hintModel.js'

/* 教師端 API，規格見 docs/api-teacher-competition.md（節號標在每支前面） */

/* ---------- 共用的檢查與轉換 ---------- */

const LOGIN_ID_PATTERN = /^[A-Za-z0-9]{3,20}$/

function text(value, field, min, max) {
  const v = typeof value === 'string' ? value.trim() : ''
  if (v.length < min || v.length > max) throw new HttpError(400, 'VALIDATION_ERROR', `${field}要 ${min}～${max} 個字`)
  return v
}

function intInRange(value, field, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new HttpError(400, 'VALIDATION_ERROR', `${field}要是 ${min}～${max} 的整數`)
  }
  return value
}

function parseId(value) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'VALIDATION_ERROR', 'ID 格式不對')
  return id
}

function parseLabels(value) {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > 10) throw new HttpError(400, 'VALIDATION_ERROR', '標籤要是陣列，最多 10 個')
  return [...new Set(value.map((l) => text(l, '每個標籤', 1, 20)))]
}

const toTeacher = (t) => ({ teacherId: t.prof_id, loginId: t.login_id, name: t.name })

function toIssueSummary(i, profId) {
  return {
    issueId: i.issue_id,
    topic: i.topic,
    content: i.content,
    labels: i.labels,
    publicity: i.publicity,
    owner: { teacherId: i.prof_id, name: i.owner_name },
    sourceIssueId: i.source_issue_id,
    // 改編自哪一份（原創＝null）；原本那份被刪掉的話 topic 會是 null
    source: i.source_issue_id ? { issueId: i.source_issue_id, topic: i.source_topic, ownerName: i.source_owner_name } : null,
    competitionCount: i.competition_count,
    avgScore: null, // 要等 4D 評分接上資料庫才算得出來
    isMine: i.prof_id === profId,
    baselineStatus: i.baseline_status,
    createdAt: i.created_at,
    updatedAt: i.updated_at,
  }
}

function toCompetition(c) {
  return {
    competitionId: c.com_id,
    code: c.code,
    issue: { issueId: c.issue_id, topic: c.topic },
    groupCount: c.grp_num,
    stuNum: c.stu_num,
    joinedCount: c.joined_count,
    stageMinutes: c.time,
    currentStage: c.current_stage,
    status: c.status,
    stageEndsAt: c.stage_ends_at,
    remainingSec: c.remaining_sec,
    serverTime: c.server_time,
    createdAt: c.created_at,
    endedAt: c.ended_at,
    gradedAt: c.graded_at,
  }
}

async function issueDetail(issueId, profId) {
  const issue = await findVisibleIssue(issueId, profId)
  if (!issue) throw new HttpError(404, 'ISSUE_NOT_FOUND', '找不到這個題目')
  const byStage = await listBasicAnswersByStage(issueId)
  return {
    ...toIssueSummary(issue, profId),
    stages: [1, 2].map((stage) => ({
      stage,
      type: STAGE_TYPES[stage],
      basicAnswers: byStage[stage].map((b) => ({ basicAnswerId: b.basic_ans_id, content: b.content })),
    })),
  }
}

async function ownIssue(issueId, profId) {
  const issue = await findVisibleIssue(issueId, profId)
  if (!issue) throw new HttpError(404, 'ISSUE_NOT_FOUND', '找不到這個題目')
  if (issue.prof_id !== profId) throw new HttpError(403, 'NOT_OWNER', '只能修改自己的題目')
  return issue
}

async function ownCompetition(req) {
  const c = await findOwnCompetition(parseId(req.params.competitionId), req.teacher.prof_id)
  if (!c) throw new HttpError(404, 'COMPETITION_NOT_FOUND', '找不到這場競賽')
  return c
}

/* ---------- 1. 帳號 ---------- */

// 1.1 POST /teacher/register
export async function register(req, res) {
  const loginId = typeof req.body?.loginId === 'string' ? req.body.loginId.trim() : ''
  if (!LOGIN_ID_PATTERN.test(loginId)) throw new HttpError(400, 'VALIDATION_ERROR', 'ID 要是 3～20 個英文字母或數字')
  const name = text(req.body?.name, '姓名', 1, 50)
  try {
    const teacher = await createTeacher({ loginId, name })
    res.status(201).json({ teacher: toTeacher(teacher), token: createTeacherToken(teacher.prof_id) })
  } catch (err) {
    if (err.code === '23505') throw new HttpError(409, 'LOGIN_ID_TAKEN', '這個 ID 已經有人用了')
    throw err
  }
}

// 1.2 POST /teacher/login（目前沒有密碼）
export async function login(req, res) {
  const loginId = typeof req.body?.loginId === 'string' ? req.body.loginId.trim() : ''
  const teacher = loginId ? await findTeacherByLoginId(loginId) : null
  if (!teacher) throw new HttpError(401, 'INVALID_LOGIN', '找不到這個 ID')
  res.json({ teacher: toTeacher(teacher), token: createTeacherToken(teacher.prof_id) })
}

// 1.3 GET /teacher/me
export async function getMe(req, res) {
  res.json(toTeacher(req.teacher))
}

// 1.4 PATCH /teacher/me
export async function updateMe(req, res) {
  const name = text(req.body?.name, '姓名', 1, 50)
  res.json(toTeacher(await updateTeacherName(req.teacher.prof_id, name)))
}

/* ---------- 2. 題庫 ---------- */

// 2.1 GET /teacher/issues?scope=mine|shared&labels=a,b
export async function getIssues(req, res) {
  const scope = req.query.scope ?? 'mine'
  if (scope !== 'mine' && scope !== 'shared') throw new HttpError(400, 'VALIDATION_ERROR', 'scope 要是 mine 或 shared')
  const labels = typeof req.query.labels === 'string' && req.query.labels
    ? req.query.labels.split(',').map((l) => l.trim()).filter(Boolean) : []
  const issues = await listIssues(req.teacher.prof_id, scope, labels)
  res.json({ issues: issues.map((i) => toIssueSummary(i, req.teacher.prof_id)) })
}

// 2.2 GET /teacher/issues/:issueId
export async function getIssue(req, res) {
  res.json(await issueDetail(parseId(req.params.issueId), req.teacher.prof_id))
}

// 2.3 POST /teacher/issues：建好就回應，基本答案由 AI 在背景產生
export async function postIssue(req, res) {
  const issueId = await createIssue(req.teacher.prof_id, issueFields(req.body, false))
  startBaselineGeneration(issueId) // 新題目的 baseline_status 預設就是 generating
  res.status(201).json(await issueDetail(issueId, req.teacher.prof_id))
}

// 新增、改編共用：檢查題目的欄位
function issueFields(body, defaultPublicity) {
  const data = {
    topic: text(body?.topic, '標題', 1, 100),
    content: text(body?.content, '內容描述', 1, 5000),
    labels: parseLabels(body?.labels),
    publicity: body?.publicity === undefined ? defaultPublicity : body.publicity,
  }
  if (typeof data.publicity !== 'boolean') throw new HttpError(400, 'VALIDATION_ERROR', 'publicity 要是 true 或 false')
  return data
}

// 2.5.5 POST /teacher/issues/:issueId/fork：複製一份成我的改編版本，原本那份不動
export async function postFork(req, res) {
  const sourceId = parseId(req.params.issueId)
  if (!(await findVisibleIssue(sourceId, req.teacher.prof_id))) throw new HttpError(404, 'ISSUE_NOT_FOUND', '找不到這個題目')
  const { issueId, copied } = await forkIssue(req.teacher.prof_id, sourceId, issueFields(req.body, true))
  if (!copied) startBaselineGeneration(issueId) // 原本那份的基本答案還沒好：改由 AI 產生
  res.status(201).json(await issueDetail(issueId, req.teacher.prof_id))
}

// 2.4 PATCH /teacher/issues/:issueId
export async function patchIssue(req, res) {
  const issueId = parseId(req.params.issueId)
  await ownIssue(issueId, req.teacher.prof_id)
  const body = req.body ?? {}
  const changes = {}
  if (body.topic !== undefined) changes.topic = text(body.topic, '標題', 1, 100)
  if (body.content !== undefined) changes.content = text(body.content, '內容描述', 1, 5000)
  if (body.labels !== undefined) changes.labels = parseLabels(body.labels)
  if (body.publicity !== undefined) {
    if (typeof body.publicity !== 'boolean') throw new HttpError(400, 'VALIDATION_ERROR', 'publicity 要是 true 或 false')
    changes.publicity = body.publicity
  }
  await updateIssue(issueId, changes)
  res.json(await issueDetail(issueId, req.teacher.prof_id))
}

// 2.5 修改／刪除基本答案共用：自己的題目、還沒有學生答到
async function editableBasicAnswer(req) {
  const b = await findBasicAnswer(parseId(req.params.basicAnswerId))
  if (!b || !(await findVisibleIssue(b.issue_id, req.teacher.prof_id))) {
    throw new HttpError(404, 'BASIC_ANSWER_NOT_FOUND', '找不到這格基本答案')
  }
  if (b.prof_id !== req.teacher.prof_id) throw new HttpError(403, 'NOT_OWNER', '只能修改自己的題目')
  if (b.in_use) throw new HttpError(409, 'BASIC_ANSWER_IN_USE', '已經有學生答到這一格，不能改或刪')
  return b
}

// 2.5 PATCH /teacher/basic-answers/:basicAnswerId
export async function patchBasicAnswer(req, res) {
  const b = await editableBasicAnswer(req)
  const content = text(req.body?.content, '基本答案', 1, 500)
  await updateBasicAnswer(b.basic_ans_id, b.issue_id, content)
  res.json({ basicAnswerId: b.basic_ans_id, stage: b.stage, content })
}

// 2.5 DELETE /teacher/basic-answers/:basicAnswerId
export async function removeBasicAnswer(req, res) {
  const b = await editableBasicAnswer(req)
  await deleteBasicAnswer(b.basic_ans_id, b.issue_id)
  res.status(204).end()
}

// 2.5 POST /teacher/issues/:issueId/regenerate-basic-answers
export async function regenerateBasicAnswers(req, res) {
  const issueId = parseId(req.params.issueId)
  const issue = await ownIssue(issueId, req.teacher.prof_id)
  if (issue.competition_count > 0) throw new HttpError(409, 'ISSUE_IN_USE', '這個題目已經發起過競賽，不能重新產生基本答案')
  if (!(await markBaselineGenerating(issueId))) throw new HttpError(409, 'BASELINE_GENERATING', '基本答案正在產生中')
  startBaselineGeneration(issueId)
  res.status(202).json(await issueDetail(issueId, req.teacher.prof_id))
}

// 2.6 GET /teacher/labels
export async function getLabels(req, res) {
  res.json({ labels: await listVisibleLabels(req.teacher.prof_id) })
}

/* ---------- 3. 競賽 ---------- */

// 3.1 POST /teacher/competitions
export async function postCompetition(req, res) {
  const body = req.body ?? {}
  const issueId = intInRange(body.issueId, '題目 ID', 1, Number.MAX_SAFE_INTEGER)
  const groupCount = intInRange(body.groupCount, '組別數', 2, 12)
  const stuNum = intInRange(body.stuNum, '應到人數', 1, 200)
  const stageMinutes = intInRange(body.stageMinutes, '每階段分鐘數', 1, 60)

  const issue = await findVisibleIssue(issueId, req.teacher.prof_id)
  if (!issue) throw new HttpError(404, 'ISSUE_NOT_FOUND', '找不到這個題目')
  const byStage = await listBasicAnswersByStage(issueId)
  if (issue.baseline_status !== 'ready' || byStage[1].length === 0 || byStage[2].length === 0) {
    throw new HttpError(409, 'ISSUE_INCOMPLETE', '這個題目的基本答案還沒好，原因、解方都要有基本答案才能發起競賽')
  }
  const comId = await createCompetition(req.teacher.prof_id, { issueId, groupCount, stuNum, stageMinutes })
  res.status(201).json(toCompetition(await findOwnCompetition(comId, req.teacher.prof_id)))
}

// 3.2 GET /teacher/competitions?status=active|history
export async function getCompetitions(req, res) {
  const status = req.query.status ?? 'active'
  if (status !== 'active' && status !== 'history') throw new HttpError(400, 'VALIDATION_ERROR', 'status 要是 active 或 history')
  const list = await listCompetitions(req.teacher.prof_id, status)
  res.json({ competitions: list.map(toCompetition) })
}

// 3.3 GET /teacher/competitions/:competitionId
export async function getCompetition(req, res) {
  res.json(toCompetition(await ownCompetition(req)))
}

// 3.4 POST /teacher/competitions/:competitionId/<動作>
export async function controlAction(req, res) {
  const { action } = req.params
  if (!CONTROL_ACTIONS.includes(action)) throw new HttpError(404, 'NOT_FOUND', `沒有這個動作：${action}`)
  const c = await ownCompetition(req)
  let minutes = 2
  if (action === 'extend' && req.body?.minutes !== undefined) minutes = intInRange(req.body.minutes, '加時分鐘數', 1, 30)
  const ok = await controlCompetition(c.com_id, action, { minutes })
  if (!ok) throw new HttpError(409, 'INVALID_STATE', '現在的競賽狀態不能做這個動作')
  res.json(toCompetition(await findOwnCompetition(c.com_id, req.teacher.prof_id)))
}

// 3.5 GET /teacher/competitions/:competitionId/monitor
export async function getMonitor(req, res) {
  const c = await ownCompetition(req)
  const [board, students, answers] = await Promise.all([
    listBoard(c.issue_id), listStudentsWithActivity(c.com_id), listAnswers(c.com_id),
  ])

  // 答案板：每個階段各自從 0 編號（跟學生端的 index 一樣）
  const basicAnswers = { 1: [], 2: [] }
  const indexOf = new Map()
  const stageOfQ = new Map()
  for (const b of board) {
    const stage = b.type === '原因' ? 1 : 2
    stageOfQ.set(b.q_id, stage)
    indexOf.set(b.basic_ans_id, basicAnswers[stage].length)
    basicAnswers[stage].push({ index: basicAnswers[stage].length, basicAnswerId: b.basic_ans_id, content: b.content })
  }

  const groups = Array.from({ length: c.grp_num }, (_, i) => ({
    groupId: i + 1, members: [], revealed: { 1: new Set(), 2: new Set() }, score: 0,
  }))
  const ungrouped = []
  for (const s of students) {
    const member = { studentId: s.stu_id, name: s.name, messageCount: s.message_count, answerCount: s.answer_count }
    if (s.group_id && groups[s.group_id - 1]) groups[s.group_id - 1].members.push(member)
    else ungrouped.push({ studentId: s.stu_id, name: s.name })
  }

  const publicAnswers = { 1: [], 2: [] }
  for (const a of answers) {
    const group = groups[a.group_id - 1]
    const stage = stageOfQ.get(a.q_id)
    if (group) group.score += Number(a.score ?? 0)
    if (a.basic_ans_id && group && stage) group.revealed[stage].add(indexOf.get(a.basic_ans_id))
    if (a.result === 'public' && stage) {
      publicAnswers[stage].push({
        answerId: a.stu_ans_id, groupId: a.group_id, studentName: a.name,
        content: a.content, score: Number(a.score), time: a.time,
      })
    }
  }

  res.json({
    competition: toCompetition(c),
    basicAnswers,
    groups: groups.map((g) => ({
      ...g,
      revealed: { 1: [...g.revealed[1]].sort((x, y) => x - y), 2: [...g.revealed[2]].sort((x, y) => x - y) },
    })),
    ungrouped,
    publicAnswers,
  })
}

/* ---------- 3.6 4D ---------- */

const DIMS = ['D1', 'D2', 'D3', 'D4']
const round2 = (x) => Math.round(x * 100) / 100

// { D1, D2, D3, D4 } → 加上 total（四個加總）；四個都沒有就回 null
function withTotal(dims) {
  if (DIMS.every((d) => dims[d] === undefined)) return null
  const out = {}
  for (const d of DIMS) out[d] = dims[d] === undefined ? null : round2(dims[d])
  out.total = round2(DIMS.reduce((sum, d) => sum + (dims[d] ?? 0), 0))
  return out
}

// 好幾份分數的平均／最小／最大（null 的不算）
function aggregate(list, fn) {
  const valid = list.filter(Boolean)
  if (valid.length === 0) return null
  const out = {}
  for (const key of [...DIMS, 'total']) {
    const values = valid.map((x) => x[key]).filter((v) => v !== null)
    out[key] = values.length ? round2(fn(values)) : null
  }
  return out
}
const avg = (v) => v.reduce((a, b) => a + b, 0) / v.length

// GET /teacher/competitions/:competitionId/fourd
export async function getFourD(req, res) {
  const c = await ownCompetition(req)
  const [students, overallRows, stageRows] = await Promise.all([
    listStudentsWithActivity(c.com_id), listStudentFourD(c.com_id, false), listStudentFourD(c.com_id, true),
  ])

  const overallDims = new Map()
  const scoredMessages = new Map()
  for (const r of overallRows) {
    if (!overallDims.has(r.stu_id)) overallDims.set(r.stu_id, {})
    overallDims.get(r.stu_id)[r.dim] = r.score
    scoredMessages.set(r.stu_id, Math.max(scoredMessages.get(r.stu_id) ?? 0, r.messages))
  }
  const stageDims = new Map() // stu_id → { 1: {D1..}, 2: {..} }
  for (const r of stageRows) {
    const stage = r.stage_type === '原因' ? 1 : 2
    if (!stageDims.has(r.stu_id)) stageDims.set(r.stu_id, { 1: {}, 2: {} })
    stageDims.get(r.stu_id)[stage][r.dim] = r.score
  }

  const studentList = students.map((s) => {
    const st = stageDims.get(s.stu_id) ?? { 1: {}, 2: {} }
    return {
      studentId: s.stu_id,
      name: s.name,
      groupId: s.group_id,
      scoredMessages: scoredMessages.get(s.stu_id) ?? 0,
      overall: withTotal(overallDims.get(s.stu_id) ?? {}),
      stages: { 1: withTotal(st[1]), 2: withTotal(st[2]) },
    }
  })

  const groups = Array.from({ length: c.grp_num }, (_, i) => {
    const members = studentList.filter((s) => s.groupId === i + 1)
    return {
      groupId: i + 1,
      memberCount: members.length,
      overall: aggregate(members.map((m) => m.overall), avg),
      stages: {
        1: aggregate(members.map((m) => m.stages[1]), avg),
        2: aggregate(members.map((m) => m.stages[2]), avg),
      },
    }
  })

  const scored = studentList.map((s) => s.overall).filter(Boolean)
  res.json({
    class: {
      studentCount: scored.length,
      overall: aggregate(scored, avg),
      min: aggregate(scored, (v) => Math.min(...v)),
      max: aggregate(scored, (v) => Math.max(...v)),
    },
    groups,
    students: studentList,
  })
}

/* ---------- 3.7 教師推播提示 ---------- */

const toHint = (h) => ({ hintId: h.hint_id, groupId: h.group_id, content: h.content, time: h.time })

// POST /teacher/competitions/:competitionId/hints
export async function postHint(req, res) {
  const c = await ownCompetition(req)
  const content = text(req.body?.content, '提示內容', 1, 500)
  const groupId = req.body?.groupId ?? null
  if (groupId !== null && (!Number.isInteger(groupId) || groupId < 1 || groupId > c.grp_num)) {
    throw new HttpError(400, 'GROUP_OUT_OF_RANGE', `組別要在 1～${c.grp_num} 之間（全班就不要填）`)
  }
  if (c.status === 'ended') throw new HttpError(409, 'INVALID_STATE', '競賽已經結束，不能再送提示')
  res.status(201).json(toHint(await createHint(c.com_id, groupId, content)))
}

// GET /teacher/competitions/:competitionId/hints
export async function getHints(req, res) {
  const c = await ownCompetition(req)
  res.json({ hints: (await listHints(c.com_id)).map(toHint) })
}
