import { judgeAnswers } from './ai/grader.js'
import { bestBasicMatch, isDuplicate } from './answerMatch.js'

/*
  判斷學生送出的答案「對到什麼」（docs/api-student.md 第 6 節），回傳 AI 層 grader.js 的格式：
    [{ content, match: basic／public／duplicate／none, basic_ans_id?, stu_ans_id?, reason }]
  分數不在這裡算，接著交給 AI 層的 scoreAnswers（Services/ai/scoring.js）。

  - AI_MODE 是 nova／bedrock：用 AI 判斷（judgeAnswers），會判斷「答非所問」（none）
  - AI_MODE 沒設（mock），或 AI 暫時失敗：改用簡單的文字比對（answerMatch.js），學生送出不會因此失敗；
    文字比對不會判斷「答非所問」
*/

const useAI = () => (process.env.AI_MODE ?? 'mock') !== 'mock'

export async function judgeStudentAnswers({ stage, contents, basicAnswers, publicAnswers, revealedIds }) {
  if (useAI()) {
    try {
      return await judgeAnswers({ stage, contents, basicAnswers, publicAnswers })
    } catch (err) {
      console.error('評分 AI 失敗，改用文字比對：', err.message)
      return textJudge({ contents, basicAnswers, publicAnswers, revealedIds }, '（AI 暫時無法判斷，改用文字比對）')
    }
  }
  return textJudge({ contents, basicAnswers, publicAnswers, revealedIds })
}

// 簡單的文字比對：先找這組還沒亮的基本答案，再找已經亮過的（scoreAnswers 會算成重複），
// 再跟全班的搶答、這次前面送的比，都沒有就是新的
function textJudge({ contents, basicAnswers, publicAnswers, revealedIds }, note = '') {
  const revealed = new Set(revealedIds)
  const publicTexts = publicAnswers.map((p) => p.content)
  return contents.map((content) => {
    const fresh = bestBasicMatch(content, basicAnswers, revealed)
    if (fresh) {
      revealed.add(fresh.basic_ans_id)
      return { content, match: 'basic', basic_ans_id: fresh.basic_ans_id, reason: `文字比對：跟基本答案「${fresh.content}」相近${note}` }
    }
    const any = bestBasicMatch(content, basicAnswers, new Set())
    if (any) return { content, match: 'basic', basic_ans_id: any.basic_ans_id, reason: `文字比對：跟基本答案「${any.content}」相近${note}` }
    if (isDuplicate(content, publicTexts)) return { content, match: 'duplicate', reason: `文字比對：已經有人提過很像的${note}` }
    publicTexts.push(content)
    return { content, match: 'public', reason: `文字比對：沒有人提過${note}` }
  })
}
