/*
  把「一場競賽」重置成剛發起的樣子（npm run reset、npm run seed 共用）：
  - 清掉這場的學生，以及他們的對話（message）、答案（stu_ans）、4D 分數（score_4d）、4D 評分紀錄（score_4d_state）
  - 清掉這場的教師提示（hint）
  - 狀態回到「等待開始」：status = waiting、current_stage = 0、倒數和結束／評分時間清空
  其他競賽、題庫、老師帳號完全不動。client 要在交易（BEGIN）裡。回傳清掉幾筆，給終端機印出來。
*/
export async function resetCompetition(client, comId) {
  const students = 'SELECT stu_id FROM student WHERE com_id = $1'
  const del = async (sql) => (await client.query(sql, [comId])).rowCount

  const counts = {}
  counts.score4d = await del(`
    DELETE FROM score_4d WHERE mess_id IN (SELECT mess_id FROM message WHERE stu_id IN (${students}))
       OR stu_ans_id IN (SELECT stu_ans_id FROM stu_ans WHERE stu_id IN (${students}))`)
  counts.score4dState = await del(`DELETE FROM score_4d_state WHERE stu_id IN (${students})`)
  counts.answers = await del(`DELETE FROM stu_ans WHERE stu_id IN (${students})`)
  counts.messages = await del(`DELETE FROM message WHERE stu_id IN (${students})`)
  counts.hints = await del('DELETE FROM hint WHERE com_id = $1')
  counts.students = await del('DELETE FROM student WHERE com_id = $1')
  await client.query(
    `UPDATE competition SET status = 'waiting', current_stage = 0, stage_ends_at = NULL, remaining_sec = NULL,
            ended_at = NULL, graded_at = NULL
      WHERE com_id = $1`,
    [comId],
  )
  return counts
}
