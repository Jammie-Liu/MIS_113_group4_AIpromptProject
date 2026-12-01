import { generateBaseline } from './ai/baseline.js'
import { getIssueForBaseline, markBaselineFailed, saveBaseline } from '../Models/issueModel.js'

/*
  在背景用 AI 產生題目的基本答案（docs/api-teacher-competition.md 2.3、2.5）。
  呼叫的是 AI 層的 generateBaseline（backend/Services/ai/baseline.js），回傳的 rows 就是要存進 basic_ans 的資料列。
  - 開發時 AI_MODE 預設 mock：不連 AWS、不花錢，馬上產生假的基本答案
  - 真的 AI 要問好幾次，可能要幾十秒，所以 API 不等它：先回應，這裡做完再把 baseline_status 改成 ready／failed
  呼叫前要先把 baseline_status 設成 generating（Models/issueModel.js 的 markBaselineGenerating）。
*/
export function startBaselineGeneration(issueId) {
  run(issueId).catch(async (err) => {
    console.error(`題目 ${issueId} 產生基本答案失敗：`, err.message)
    await markBaselineFailed(issueId).catch(() => {})
  })
}

async function run(issueId) {
  const { issue, questions } = await getIssueForBaseline(issueId)
  const { rows } = await generateBaseline({ issue, questions })
  await saveBaseline(issueId, rows)
}
