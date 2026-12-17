import {
  listAnswers, listBoard, listFourDScores, listStudentFourD, listStudentsWithActivity,
} from '../Models/teacherCompetitionModel.js'
import { listLatestFourD } from '../Models/fourDModel.js'

/*
  4D 彙整與結果頁的計算（docs/api-teacher-competition.md 3.6、3.8；docs/api-student.md 8.6）。
  教師 4D API、教師結果頁、學生結果頁、競賽列表的平均 4D 都用這裡，算法只有一份。

  ⚠️ migration 007 還沒做（2026-12-09 決定先不做）：老師調整（adjust）一律 0、評語一律 null，
  最終分數就是 AI 分數。007 做了之後，在 computeResults 讀 group_grade 補上。
*/

export const DIMS = ['D1', 'D2', 'D3', 'D4']
const round2 = (x) => Math.round(x * 100) / 100
const avg = (v) => v.reduce((a, b) => a + b, 0) / v.length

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

/*
  4D 彙整（3.6）：每個學生每個階段取最新一組，整場＝兩個階段平均；小組＝組員平均；全班＝平均／最低／最高。
  c：competition 那一列（要有 com_id、grp_num）。另外回傳 suggestions（學生結果頁的 my4D 用，API 不直接回）
*/
export async function computeFourD(c) {
  const [students, rows] = await Promise.all([listStudentsWithActivity(c.com_id), listStudentFourD(c.com_id)])

  const stageDims = new Map() // stu_id → { 1: {D1..}, 2: {..} }
  const graded = new Map()
  const latestSuggestion = new Map() // stu_id → { D1: { text, time } }：兩個階段裡最新的評語
  for (const r of rows) {
    const stage = r.stage_type === '原因' ? 1 : 2
    if (!stageDims.has(r.stu_id)) stageDims.set(r.stu_id, { 1: {}, 2: {} })
    stageDims.get(r.stu_id)[stage][r.dim] = r.score
    graded.set(`${r.stu_id}:${stage}`, r.graded)
    if (!latestSuggestion.has(r.stu_id)) latestSuggestion.set(r.stu_id, {})
    const prev = latestSuggestion.get(r.stu_id)[r.dim]
    if (!prev || new Date(r.time) > new Date(prev.time)) latestSuggestion.get(r.stu_id)[r.dim] = { text: r.suggestion, time: r.time }
  }

  const studentList = students.map((s) => {
    const st = stageDims.get(s.stu_id) ?? { 1: {}, 2: {} }
    const stages = { 1: withTotal(st[1]), 2: withTotal(st[2]) }
    return {
      studentId: s.stu_id,
      name: s.name,
      groupId: s.group_id,
      scoredMessages: (graded.get(`${s.stu_id}:1`) ?? 0) + (graded.get(`${s.stu_id}:2`) ?? 0),
      overall: aggregate([stages[1], stages[2]], avg),
      stages,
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
  const suggestions = new Map(
    [...latestSuggestion].map(([stuId, byDim]) => [stuId, Object.fromEntries(DIMS.map((d) => [d, byDim[d]?.text ?? null]))]),
  )
  return {
    summary: {
      class: {
        studentCount: scored.length,
        overall: aggregate(scored, avg),
        min: aggregate(scored, (v) => Math.min(...v)),
        max: aggregate(scored, (v) => Math.max(...v)),
      },
      groups,
      students: studentList,
    },
    suggestions,
  }
}

/*
  競賽列表的平均 4D（3.8）：一次算好幾場，回傳 Map：com_id → 全班平均總分（沒有分數的場次不在裡面）。
  算法跟 computeFourD 的 class.overall.total 一樣：每個學生兩個階段平均，再全班平均。
*/
export async function computeAverageFourD(comIds) {
  const byCom = new Map() // com_id → Map(stu_id → { 1: {D1..}, 2: {..} })
  for (const r of await listFourDScores(comIds)) {
    if (!byCom.has(r.com_id)) byCom.set(r.com_id, new Map())
    const students = byCom.get(r.com_id)
    if (!students.has(r.stu_id)) students.set(r.stu_id, { 1: {}, 2: {} })
    students.get(r.stu_id)[r.stage_type === '原因' ? 1 : 2][r.dim] = r.score
  }
  return new Map([...byCom].map(([comId, students]) => {
    const overall = [...students.values()].map((st) => aggregate([withTotal(st[1]), withTotal(st[2])], avg))
    return [comId, aggregate(overall, avg)?.total ?? null]
  }))
}

// 學生賽場的即時 4D（docs/api-student.md 8.7）：自己每個階段的目前分數＋評語，還沒被評過的階段是 null
export async function computeStudentFourD(stuId) {
  const dims = { 1: {}, 2: {} }
  const suggestions = { 1: {}, 2: {} }
  for (const r of await listLatestFourD(stuId)) {
    const stage = r.stage_type === '原因' ? 1 : 2
    dims[stage][r.dim] = r.score
    suggestions[stage][r.dim] = r.suggestion
  }
  const toStage = (n) => {
    const scores = withTotal(dims[n])
    return scores && { ...scores, suggestions: Object.fromEntries(DIMS.map((d) => [d, suggestions[n][d] ?? null])) }
  }
  return { 1: toStage(1), 2: toStage(2) }
}

// 名次：分數高的在前，同分同名次（1、2、2、4）；分數是 null 的不排名
function rankBy(groups, key) {
  const scored = groups.filter((g) => g[key] && g[key].final !== null)
  for (const g of scored) g[key].rank = 1 + scored.filter((o) => o[key].final > g[key].final).length
}

/*
  結果（3.8）：每一組的解方分數、4D 分數、名次。
  - 解方 AI 分數＝這組兩個階段 stu_ans.score 加總
  - 4D AI 分數＝這組兩個階段組 4D 總分的平均（scoring-design.md 七：各回合組 4D 分數的平均）
  - ⚠️ 老師調整還沒有（等 migration 007）：adjust 0、final＝ai、comment null
  - 沒人的組：solution、fourd 都是 null，不排名
*/
export async function computeResults(c) {
  const [{ summary, suggestions }, students, answers, board] = await Promise.all([
    computeFourD(c), listStudentsWithActivity(c.com_id), listAnswers(c.com_id), listBoard(c.issue_id),
  ])
  const stageOfQ = new Map(board.map((b) => [b.q_id, b.type === '原因' ? 1 : 2]))

  const groups = summary.groups.map((g4d) => {
    const groupId = g4d.groupId
    const members = students.filter((s) => s.group_id === groupId).map((s) => ({ studentId: s.stu_id, name: s.name }))
    const mine = answers.filter((a) => a.group_id === groupId)
    const revealed = { 1: 0, 2: 0 }
    const publicCount = { 1: 0, 2: 0 }
    for (const a of mine) {
      const stage = stageOfQ.get(a.q_id)
      if (!stage) continue
      if (a.result === 'basic') revealed[stage]++
      if (a.result === 'public') publicCount[stage]++
    }
    const solutionAi = round2(mine.reduce((sum, a) => sum + Number(a.score ?? 0), 0))
    const stageTotals = [g4d.stages[1]?.total, g4d.stages[2]?.total].filter((v) => v !== null && v !== undefined)
    const fourdAi = stageTotals.length ? round2(avg(stageTotals)) : null
    const score = (ai) => (ai === null ? null : { ai, adjust: 0, final: ai, rank: null })
    return {
      groupId,
      members,
      revealed,
      publicCount,
      solution: members.length ? score(solutionAi) : null,
      fourd: members.length ? score(fourdAi) : null,
      comment: null, // ⚠️ 老師評語等 migration 007
    }
  })
  rankBy(groups, 'solution')
  rankBy(groups, 'fourd')
  return { groups, fourd: summary, suggestions }
}
