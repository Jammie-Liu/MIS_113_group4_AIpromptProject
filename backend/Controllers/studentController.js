import { HttpError } from '../Middleware/httpError.js'
import {
  findCompetitionByCode, findQuestionId, getCompetitionForResults, getCompetitionInfo, STAGE_TYPES,
} from '../Models/competitionModel.js'
import {
  createStudent, listStudentsInCompetition, updateGroup,
} from '../Models/studentModel.js'
import { insertExchange, listMessages, toPoints, toReply } from '../Models/messageModel.js'
import {
  getScores, listBasicAnswers, listPublicAnswers, listRevealed, submitAnswers,
} from '../Models/answerModel.js'
import { askAnswerAI } from '../Services/ai/answerAI.js'
import { listHintsForStudent } from '../Models/hintModel.js'
import { isDuplicate } from '../Services/answerMatch.js'
import { judgeStudentAnswers } from '../Services/answerJudge.js'
import { scoreAnswers } from '../Services/ai/scoring.js'
import { gradeAnswer, gradeMessage } from '../Services/fourDService.js'
import { computeResults, computeStudentFourD } from '../Services/resultsService.js'

/* 學生端 API，規格見 docs/api-student.md（節號標在每支前面） */

// 資料庫的 snake_case → 回給前端的 camelCase
function toMe(s) {
  return { studentId: s.stu_id, name: s.name, groupId: s.group_id, competitionId: s.com_id }
}

// 1. POST /student/join：用賽場代碼＋名字加入
export async function join(req, res) {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : ''
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  if (!code) throw new HttpError(400, 'VALIDATION_ERROR', '請輸入賽場代碼')
  if (!name || name.length > 20) throw new HttpError(400, 'VALIDATION_ERROR', '名字要 1～20 個字')

  const competition = await findCompetitionByCode(code)
  if (!competition) throw new HttpError(404, 'COMPETITION_NOT_FOUND', '找不到這個賽場代碼')
  // 已經結束的競賽不能再加入新學生；原本就在裡面的人用通行碼（GET /student/me）回來看結果，不走這裡
  if (competition.status === 'ended') throw new HttpError(409, 'COMPETITION_ENDED', '這場競賽已經結束')

  const student = await createStudent({ name, comId: competition.com_id })
  res.status(201).json({ ...toMe(student), token: student.token })
}

// 2. GET /student/me：用通行碼找回自己的狀態
export async function getMe(req, res) {
  res.json(toMe(req.student))
}

// 3.1 GET /student/groups：各組名單（沒人的組也列出來）
export async function getGroups(req, res) {
  const { com_id, grp_num } = req.student
  const students = await listStudentsInCompetition(com_id)
  const groups = Array.from({ length: grp_num }, (_, i) => ({ groupId: i + 1, members: [] }))
  for (const s of students) {
    if (s.group_id) groups[s.group_id - 1]?.members.push({ studentId: s.stu_id, name: s.name })
  }
  res.json({ groupCount: grp_num, groups })
}

// 3.2 PUT /student/group：加入／換組／離開（groupId = null）
export async function setGroup(req, res) {
  const { groupId } = req.body ?? {}
  const { stu_id, group_id: currentGroup, grp_num, status } = req.student

  if (groupId !== null && !Number.isInteger(groupId)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'groupId 要是整數或 null')
  }
  if (groupId !== null && (groupId < 1 || groupId > grp_num)) {
    throw new HttpError(400, 'GROUP_OUT_OF_RANGE', `組別要在 1～${grp_num} 之間`)
  }
  // 開始後：還沒有組的人（例如遲到）可以選一次；已經有組的人不能再換或離開
  if (status !== 'waiting' && currentGroup !== null && groupId !== currentGroup) {
    throw new HttpError(409, 'COMPETITION_STARTED', '競賽已經開始，不能換組')
  }

  const student = await updateGroup(stu_id, groupId)
  res.json(toMe(student))
}

/* ---------- 下面幾支共用的檢查 ---------- */

// stage 要是 1 或 2
function parseStage(value) {
  const stage = Number(value)
  if (stage !== 1 && stage !== 2) throw new HttpError(400, 'VALIDATION_ERROR', 'stage 要是 1（原因）或 2（解方）')
  return stage
}

// 看：這個階段開放過就能看（舊階段可以點回去看）
function assertStageOpened(student, stage) {
  if (stage > student.current_stage) throw new HttpError(409, 'STAGE_NOT_OPEN', '這個階段還沒開放')
}

// 做（對話、送答案）：要有組、競賽進行中、而且是目前的階段
function assertCanAct(student, stage) {
  if (student.group_id === null) throw new HttpError(409, 'NO_GROUP', '請先選組別')
  if (student.status !== 'running') throw new HttpError(409, 'COMPETITION_NOT_RUNNING', '競賽還沒開始、暫停中或已經結束')
  if (stage !== student.current_stage) throw new HttpError(409, 'STAGE_NOT_OPEN', '只能在目前開放的階段作答')
}

function requireGroup(student) {
  if (student.group_id === null) throw new HttpError(409, 'NO_GROUP', '請先選組別')
}

function toMessage(m) {
  const out = { messageId: m.mess_id, role: m.role, content: m.content, time: m.time }
  if (m.role === 'ai') {
    out.content = toReply(m.content) // 聊天區顯示的回答（舊訊息後面的「【候選答案】」會拿掉）
    out.points = toPoints(m.content) // 勾選區已拿掉，一律是空陣列（保留欄位，前端拿掉勾選區後可以一起刪）
  }
  return out
}

// 4. GET /student/competition：賽場資訊（含倒數用的時間）
export async function getCompetition(req, res) {
  const { com_id, group_id, stu_id } = req.student
  const [c, scores] = await Promise.all([getCompetitionInfo(com_id), getScores(com_id, group_id, stu_id)])
  const sizeOf = (type) => c.stages.find((s) => s.type === type)?.board_size ?? 0
  res.json({
    competitionId: c.com_id,
    code: c.code,
    topic: c.topic,
    content: c.content,
    groupCount: c.grp_num,
    stageMinutes: c.time,
    currentStage: c.current_stage,
    status: c.status,
    stageEndsAt: c.stage_ends_at,
    remainingSec: c.remaining_sec,
    serverTime: c.server_time,
    stages: [1, 2].map((stage) => ({ stage, type: STAGE_TYPES[stage], boardSize: sizeOf(STAGE_TYPES[stage]) })),
    scores, // 本場分數：{ group: 這組總分, mine: 我自己的總分 }，兩個階段加起來
  })
}

// 5.1 GET /student/messages?stage=1：我在這個階段的對話
export async function getMessages(req, res) {
  const stage = parseStage(req.query.stage)
  assertStageOpened(req.student, stage)
  const qId = await findQuestionId(req.student.com_id, stage)
  const messages = await listMessages(req.student.stu_id, qId)
  res.json({ stage, messages: messages.map(toMessage) })
}

// 5.2 POST /student/messages：送訊息、拿 AI 回覆
//   回答 AI 是 AI 層的 askAnswerAI（Services/ai/answerAI.js）：帶著這個階段之前的對話一起問，
//   回覆是一般的回答（2026-12-10 拿掉勾選區，不再附候選答案列點），直接存進 message.content。
//   AI_MODE 沒設（mock）時是 AI 層的假回覆；AI 失敗時兩則都不存，回 502 讓學生再送一次。
export async function postMessage(req, res) {
  const stage = parseStage(req.body?.stage)
  const content = typeof req.body?.content === 'string' ? req.body.content.trim() : ''
  if (!content || content.length > 1000) throw new HttpError(400, 'VALIDATION_ERROR', '訊息要 1～1000 個字')
  assertCanAct(req.student, stage)

  const qId = await findQuestionId(req.student.com_id, stage)
  const history = (await listMessages(req.student.stu_id, qId)).map((m) => ({ role: m.role, content: m.content }))
  let aiContent
  try {
    aiContent = (await askAnswerAI(history, content)).at(-1).content
  } catch (err) {
    console.error('回答 AI 失敗：', err.message)
    throw new HttpError(502, 'AI_UNAVAILABLE', 'AI 暫時沒有回應，請再送一次')
  }
  const saved = await insertExchange(req.student.stu_id, qId, content, aiContent)
  res.status(201).json({ studentMessage: toMessage(saved.studentMessage), aiMessage: toMessage(saved.aiMessage) })
  // 4D：評這一則學生訊息（背景做，學生不用等；Services/fourDService.js）
  gradeMessage({ stuId: req.student.stu_id, qId, stageType: STAGE_TYPES[stage], messId: saved.studentMessage.mess_id })
}

// 6. POST /student/answers：送出勾選的答案
export async function postAnswers(req, res) {
  const stage = parseStage(req.body?.stage)
  const contents = req.body?.contents
  if (!Array.isArray(contents) || contents.length < 1 || contents.length > 10) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'contents 要是 1～10 項的陣列')
  }
  const texts = contents.map((t) => (typeof t === 'string' ? t.trim() : ''))
  if (texts.some((t) => !t || t.length > 500)) throw new HttpError(400, 'VALIDATION_ERROR', '每項答案要 1～500 個字')
  assertCanAct(req.student, stage)

  const { com_id, group_id, stu_id } = req.student
  const qId = await findQuestionId(com_id, stage)
  const basicAnswers = await listBasicAnswers(qId)
  const indexOf = new Map(basicAnswers.map((b, i) => [b.basic_ans_id, i]))

  // 1. 先判斷（AI 要等幾秒，不能鎖著資料庫等）：用現在的搶答區、這組已經亮的格子
  const publicBefore = await listPublicAnswers(com_id, qId)
  const revealedBefore = (await listRevealed(com_id, group_id, qId)).map((r) => r.basic_ans_id)
  const judgements = await judgeStudentAnswers({
    stage: STAGE_TYPES[stage], contents: texts, basicAnswers, publicAnswers: publicBefore, revealedIds: revealedBefore,
  })

  // 2. 再鎖住這場這個階段、讀最新狀態、算分、寫入（Models/answerModel.js 的 submitAnswers）
  //    判斷的這幾秒內別組剛好先搶答了一樣的，就改成重複；這組剛亮的格子，scoreAnswers 會算成重複
  const beforeIds = new Set(publicBefore.map((p) => p.stu_ans_id))
  const decisions = await submitAnswers({ comId: com_id, groupId: group_id, qId, stuId: stu_id }, ({ revealedIds, publicAnswers }) => {
    const justAdded = publicAnswers.filter((p) => !beforeIds.has(p.stu_ans_id)).map((p) => p.content)
    const adjusted = judgements.map((j) => (j.match === 'public' && isDuplicate(j.content, justAdded)
      ? { ...j, match: 'duplicate', reason: '剛剛已經有人先搶答了很像的' } : j))
    return scoreAnswers(adjusted, [...revealedIds]).rows
      .map((r) => ({ content: r.content, basicAnsId: r.basic_ans_id, score: r.score, result: r.result, reason: r.reason }))
  })

  // 4D：送出答案也評一次（盡-4，背景做）
  if (decisions.length > 0) gradeAnswer({ stuId: stu_id, qId, stageType: STAGE_TYPES[stage], stuAnsId: decisions.at(-1).stuAnsId })

  const results = decisions.map((d) => (d.result === 'basic'
    ? { content: d.content, result: 'basic', boardIndex: indexOf.get(d.basicAnsId), score: d.score }
    : { content: d.content, result: d.result, score: d.score }))
  const count = (r) => results.filter((x) => x.result === r).length
  res.status(201).json({
    results,
    summary: {
      basicCount: count('basic'),
      publicCount: count('public'),
      duplicateCount: count('duplicate'),
      noneCount: count('none'), // 答非所問：串 AI 之後才會出現
      totalScore: results.reduce((sum, r) => sum + r.score, 0),
    },
  })
}

// 7. GET /student/board?stage=1：我們這組的答案板（沒亮的格子不給內容）
export async function getBoard(req, res) {
  const stage = parseStage(req.query.stage)
  requireGroup(req.student)
  assertStageOpened(req.student, stage)
  const { com_id, group_id } = req.student
  const qId = await findQuestionId(com_id, stage)
  const basicAnswers = await listBasicAnswers(qId)
  const revealed = new Map((await listRevealed(com_id, group_id, qId)).map((r) => [r.basic_ans_id, r.name]))
  res.json({
    stage,
    boardSize: basicAnswers.length,
    // 2026-12-10 改：還沒亮的格子也回傳內容——基本答案直接給學生看，讓學生自己避開、去想新的答案
    // （原本還沒亮的不回內容，避免從網路請求偷看答案）
    cells: basicAnswers.map((b, index) => (revealed.has(b.basic_ans_id)
      ? { index, revealed: true, content: b.content, byName: revealed.get(b.basic_ans_id) }
      : { index, revealed: false, content: b.content })),
  })
}

// 8. GET /student/public-answers?stage=1：公開搶答區
export async function getPublicAnswers(req, res) {
  const stage = parseStage(req.query.stage)
  assertStageOpened(req.student, stage)
  const qId = await findQuestionId(req.student.com_id, stage)
  const answers = await listPublicAnswers(req.student.com_id, qId)
  res.json({
    stage,
    answers: answers.map((a) => ({
      answerId: a.stu_ans_id, groupId: a.group_id, studentName: a.name,
      content: a.content, score: Number(a.score), time: a.time,
    })),
  })
}

// 8.5 GET /student/hints：推給全班的＋推給自己這組的教師提示
export async function getHints(req, res) {
  const hints = await listHintsForStudent(req.student.com_id, req.student.group_id)
  res.json({
    hints: hints.map((h) => ({ hintId: h.hint_id, content: h.content, toGroup: h.group_id !== null, time: h.time })),
  })
}

// 8.7 GET /student/fourd：自己的即時 4D（兩個階段分開，只有自己看得到）
export async function getFourD(req, res) {
  res.json({ stages: await computeStudentFourD(req.student.stu_id) })
}

/* ---------- 8.6 結果 ---------- */

/*
  結果什麼時候公布給學生：照規格（docs/scoring-design.md 八），老師按「確認評分」之後才公布。
  （2026-12-09 曾暫時改成比賽一結束就公布，同一天改回規格。）測試時想一結束就看到結果，暫時改成 true 就好，不要 commit。
  另外老師調整、評語要等 migration 007（目前結果就是 AI 分數，見 Services/resultsService.js）。
*/
const PUBLISH_BEFORE_GRADING = false

// GET /student/results
export async function getResults(req, res) {
  const c = await getCompetitionForResults(req.student.com_id)
  const published = c.status === 'ended' && (PUBLISH_BEFORE_GRADING || c.graded_at !== null)
  if (!published) {
    res.json({ published: false, status: c.status })
    return
  }

  const { groups, fourd, suggestions } = await computeResults(c)
  const myGroupId = req.student.group_id
  const ranking = (key) => {
    const ranked = groups.filter((g) => g[key]?.rank).map((g) => ({ groupId: g.groupId, score: g[key].final, rank: g[key].rank }))
    const mine = ranked.find((g) => g.groupId === myGroupId) ?? null
    return { top3: ranked.filter((g) => g.rank <= 3).sort((a, b) => a.rank - b.rank), mine }
  }
  const me = fourd.students.find((s) => s.studentId === req.student.stu_id)
  res.json({
    published: true,
    confirmed: c.graded_at !== null,
    myGroupId,
    rankings: { solution: ranking('solution'), fourd: ranking('fourd') },
    teacherComment: groups.find((g) => g.groupId === myGroupId)?.comment ?? null,
    my4D: me?.overall ? { ...me.overall, suggestions: suggestions.get(req.student.stu_id) ?? null } : null,
  })
}
