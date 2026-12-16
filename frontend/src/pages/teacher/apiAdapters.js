/*
  後端資料 → 教師端畫面原本用的資料格式（接後端時不用改畫面那幾百行）。
  畫面原本的格式見 library.js 的 SEED_BANKS、SEED_COMPETITIONS。
*/

// ISO 時間 → 畫面用的「YYYY-MM-DDTHH:mm」（本地時間），formatTime、排序都吃這個格式
export function toLocalStr(iso) {
  if (!iso) return null
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 老師：user.id 用資料庫的 teacherId（題庫的 ownerId 跟它比），畫面上顯示的 ID 用 loginId
export function toUser(t) {
  return { id: t.teacherId, loginId: t.loginId, name: t.name }
}

// 題目（issue）→ 題庫卡片
export function toBank(i) {
  return {
    id: i.issueId,
    topic: i.topic,
    content: i.content,
    tags: i.labels,
    visibility: i.publicity ? 'public' : 'private',
    ownerId: i.owner.teacherId,
    ownerName: i.owner.name,
    createdAt: toLocalStr(i.createdAt),
    updatedAt: toLocalStr(i.updatedAt),
    // 改編自哪一份（原創＝null）；格式照 library.js 原本的 forkOf
    forkOf: i.source ? { bankId: i.source.issueId, topic: i.source.topic, ownerName: i.source.ownerName } : null,
    scores: [], // 平均分數要等 4D 評分接上（avgScore 目前一律 null）
    competitionCount: i.competitionCount,
    versionCount: i.versionCount ?? 0, // 版本紀錄的內容打開題庫詳細時才拿（getIssueVersions）
    baselineStatus: i.baselineStatus,
  }
}

// 版本紀錄 → 題庫詳細「版本紀錄」的格式；kind 的名稱對到 library.js 的 VERSION_LABELS
export function toVersion(v) {
  return {
    id: v.versionId,
    kind: v.kind === 'fork' ? 'fork-create' : v.kind,
    at: toLocalStr(v.savedAt),
    editorId: v.editor.teacherId,
    editorName: v.editor.name,
    topic: v.topic,
    content: v.content,
    tags: v.labels,
    visibility: v.publicity ? 'public' : 'private',
    sourceBankId: v.fromIssueId,
  }
}

// 畫面上的題庫欄位 → 後端要的格式
export function toIssuePayload(data) {
  return { topic: data.topic, content: data.content, labels: data.tags, publicity: data.visibility === 'public' }
}

// 競賽 → 首頁卡片／歷史紀錄
export function toCompetition(c, ownerId) {
  return {
    id: c.competitionId,
    competitionId: c.competitionId,
    code: c.code,
    ownerId,
    bankId: c.issue.issueId,
    title: c.issue.topic,
    groupCount: c.groupCount,
    stuNum: c.stuNum,
    joinedCount: c.joinedCount,
    stageMinutes: c.stageMinutes,
    currentStage: c.currentStage,
    serverStatus: c.status, // waiting／running／paused／ended
    status: c.status === 'ended' ? 'ended' : 'active', // 畫面原本只分 active／ended
    createdAt: toLocalStr(c.createdAt),
    endedAt: toLocalStr(c.endedAt),
    avgScore: null,
    // 歷史競賽紀錄要顯示的三個數字（2026-12-02）。後端目前還沒有回傳，先接好欄位：
    //   avgAnswerScore 參賽者作答平均分數、avg4dScore 參賽者 prompt 的平均 4D 分數、
    //   startedAt 老師按「開始競賽」的時間（比賽時長＝endedAt − startedAt）。沒有就顯示「—」
    avgAnswerScore: c.avgAnswerScore ?? null,
    avg4dScore: c.avg4dScore ?? null,
    durationMin: durationMinutes(c.startedAt, c.endedAt),
    startedAt: toLocalStr(c.startedAt),
  }
}

// 競賽日期：有開始時間用開始那天，沒有就用結束那天，再沒有就用建立那天（YYYY-MM-DD）
export function competitionDate(c) {
  return (c.startedAt ?? c.endedAt ?? c.createdAt ?? '').slice(0, 10) || '—'
}

// 兩個 ISO 時間差幾分鐘（四捨五入）；缺一個就是 null
export function durationMinutes(startIso, endIso) {
  if (!startIso || !endIso) return null
  const ms = new Date(endIso) - new Date(startIso)
  return Number.isFinite(ms) && ms >= 0 ? Math.round(ms / 60000) : null
}

// 分鐘數 → 「1 小時 5 分」「45 分」
export function formatDuration(min) {
  if (min === null || min === undefined) return '—'
  if (min < 60) return `${min} 分`
  return `${Math.floor(min / 60)} 小時${min % 60 ? ` ${min % 60} 分` : ''}`
}

export const STATUS_LABELS = { waiting: '等待開始', running: '進行中', paused: '暫停中', ended: '已結束' }
