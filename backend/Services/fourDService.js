import { emptyState, update4DAnswer, update4DMessage } from './ai/round4D.js'
import { MESSAGE_INDICATORS } from './ai/indicators4D.js'
import {
  getFourDState, listAnswerContents, listConversationUpTo, saveFourD,
} from '../Models/fourDModel.js'

/*
  4D 評分（2026-12-03 決定：學生每問 AI 一次就評一次；backend/Services/ai/README.md「後端接 4D 評分的步驟」）。
  - 學生送出訊息、AI 回完之後：gradeMessage（評那一則學生訊息）
  - 學生送出答案之後：gradeAnswer（評盡-4：有沒有檢查 AI 的答案）
  都在背景做，學生不用等；失敗只記在後端 log，不影響學生作答。
  同一個學生、同一個階段要排隊：一則評完、存好，才評下一則（不然兩次更新會互相蓋掉 state）。
  後端只開一個的時候用記憶體排隊就夠；之後開好幾台要改成資料庫鎖。

  AI_MODE 沒設（mock）時，AI 層沒有假的 4D 判斷可以用，這裡給一份「每個指標都 1 分」的假判斷，
  讓沒開真的 AI 的組員也看得到分數（分數沒有意義，只是讓畫面有東西）。
*/

const isMock = () => (process.env.AI_MODE ?? 'mock') === 'mock'
const MOCK_MESSAGE = JSON.stringify({
  indicators: MESSAGE_INDICATORS.map((i) => ({ id: i.id, score: 1, reason: '（假 AI）示範' })),
  privacy: { triggered: false, reason: '' },
  comments: { 委託: '（假 AI 評語）', 描述: '', 辨識: '', 盡責: '' },
})
const MOCK_ANSWER = JSON.stringify({
  indicators: [{ id: '盡-4', score: 1, evidence: ['個人結果'], reason: '（假 AI）示範' }],
  comments: { 盡責: '（假 AI 評語）' },
})

const queues = new Map() // `${stuId}:${qId}` → 這個學生這個階段排隊中的最後一個工作

function enqueue(key, job) {
  const prev = queues.get(key) ?? Promise.resolve()
  const next = prev.then(job).catch((err) => console.error(`4D 評分失敗（${key}）：`, err.message))
  queues.set(key, next)
  next.finally(() => { if (queues.get(key) === next) queues.delete(key) })
  return next
}

// stageType：'原因' 或 '解方'（question.type）；messId：剛存好的那則學生訊息
export function gradeMessage({ stuId, qId, stageType, messId }) {
  return enqueue(`${stuId}:${qId}`, async () => {
    // 到這一則為止的對話，最後一則要是學生（AI 的回覆在它後面，不算進來）
    const messages = await listConversationUpTo(stuId, qId, messId)
    while (messages.length && messages.at(-1).role !== 'student') messages.pop()
    if (messages.length === 0) return
    const state = (await getFourDState(stuId, qId)) ?? emptyState()
    const r = await update4DMessage({ state, stage: stageType, messages, mock: isMock() ? MOCK_MESSAGE : undefined })
    await saveFourD({ stuId, qId, state: r.state, rows: r.rows, messId })
  })
}

// stuAnsId：這次送出的答案裡的最後一筆（score_4d 要對到一筆 stu_ans）
export function gradeAnswer({ stuId, qId, stageType, stuAnsId }) {
  return enqueue(`${stuId}:${qId}`, async () => {
    const messages = await listConversationUpTo(stuId, qId)
    const answers = await listAnswerContents(stuId, qId)
    const state = (await getFourDState(stuId, qId)) ?? emptyState()
    const r = await update4DAnswer({ state, stage: stageType, messages, answers, mock: isMock() ? MOCK_ANSWER : undefined })
    await saveFourD({ stuId, qId, state: r.state, rows: r.rows, stuAnsId })
  })
}
