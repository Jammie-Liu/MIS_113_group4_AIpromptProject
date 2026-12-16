/*
  教師端呼叫後端的函式（規格：docs/api-teacher-competition.md）。用法跟 api/student.js 一樣：

    import { login, getIssues, ApiError } from '../../api/teacher.js';

  - 開發時前後端都要開；vite.config.js 的 proxy 會把 /api 轉給後端，這裡只寫相對路徑。
  - 老師的通行碼存在 localStorage（跟學生的分開）：重新整理、關掉分頁再開都還在，7 天後過期要重新登入。
  - 後端回錯誤時丟出 ApiError（status、code、可以直接顯示的中文 message），錯誤碼見文件第 4 節。
*/

import { ApiError } from './student.js';

export { ApiError };

const BASE = '/api/v1/teacher';
const TOKEN_KEY = 'mis113.teacherToken';

/* ---------- 通行碼 ---------- */

function getToken() {
  try { return window.localStorage.getItem(TOKEN_KEY); } catch (e) { return null; }
}

function setToken(token) {
  try { window.localStorage.setItem(TOKEN_KEY, token); } catch (e) { /* 瀏覽器不給存就算了 */ }
}

export function clearTeacherToken() {
  try { window.localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
}

export function hasTeacherToken() {
  return Boolean(getToken());
}

/* ---------- 共用的 fetch ---------- */

async function request(method, path, body) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch (e) {
    throw new ApiError(0, 'NETWORK_ERROR', '連不到伺服器，請檢查網路或稍後再試');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) clearTeacherToken();
    const err = data?.error;
    throw new ApiError(res.status, err?.code ?? 'UNKNOWN_ERROR', err?.message ?? `伺服器回應錯誤（${res.status}）`);
  }
  return data;
}

/* ---------- 1. 帳號 ---------- */

// 註冊／登入成功後自動存好通行碼，回傳 { teacherId, loginId, name }
export async function register(loginId, name) {
  const { teacher, token } = await request('POST', '/register', { loginId, name });
  setToken(token);
  return teacher;
}

export async function login(loginId) {
  const { teacher, token } = await request('POST', '/login', { loginId });
  setToken(token);
  return teacher;
}

export function logout() {
  clearTeacherToken();
}

export function getMe() {
  return request('GET', '/me');
}

export function updateMyName(name) {
  return request('PATCH', '/me', { name });
}

/* ---------- 2. 題庫 ---------- */

// scope：'mine' 我的題庫、'shared' 共享題庫；labels：標籤陣列（有其中任一個就列出）
export function getIssues(scope = 'mine', labels = []) {
  const q = labels.length ? `&labels=${encodeURIComponent(labels.join(','))}` : '';
  return request('GET', `/issues?scope=${scope}${q}`);
}

// 題目詳情，含兩個階段的基本答案和 baselineStatus（generating／ready／failed）
export function getIssue(issueId) {
  return request('GET', `/issues/${issueId}`);
}

// 版本紀錄，新的在前：{ versions: [{ versionId, kind, editor, fromIssueId, topic, content, labels, publicity, savedAt }] }
export function getIssueVersions(issueId) {
  return request('GET', `/issues/${issueId}/versions`);
}

// { topic, content, labels, publicity }；基本答案由 AI 在背景產生，看 getIssue 的 baselineStatus
export function createIssue(data) {
  return request('POST', '/issues', data);
}

export function updateIssue(issueId, changes) {
  return request('PATCH', `/issues/${issueId}`, changes);
}

// 改編別人的公開題庫：複製一份成我的（原本那份不動），基本答案一起複製。data 同 createIssue
export function forkIssue(issueId, data) {
  return request('POST', `/issues/${issueId}/fork`, data);
}

export function regenerateBasicAnswers(issueId) {
  return request('POST', `/issues/${issueId}/regenerate-basic-answers`);
}

export function updateBasicAnswer(basicAnswerId, content) {
  return request('PATCH', `/basic-answers/${basicAnswerId}`, { content });
}

export function deleteBasicAnswer(basicAnswerId) {
  return request('DELETE', `/basic-answers/${basicAnswerId}`);
}

export function getLabels() {
  return request('GET', '/labels');
}

/* ---------- 3. 競賽 ---------- */

// { issueId, groupCount, stuNum, stageMinutes }
export function createCompetition(data) {
  return request('POST', '/competitions', data);
}

// status：'active' 進行中、'history' 已結束
export function getCompetitions(status = 'active') {
  return request('GET', `/competitions?status=${status}`);
}

export function getCompetition(competitionId) {
  return request('GET', `/competitions/${competitionId}`);
}

// action：'start'、'pause'、'resume'、'extend'（可帶 minutes）、'next-stage'、'end'
export function controlCompetition(competitionId, action, minutes) {
  return request('POST', `/competitions/${competitionId}/${action}`, action === 'extend' && minutes ? { minutes } : undefined);
}

export function getMonitor(competitionId) {
  return request('GET', `/competitions/${competitionId}/monitor`);
}

// 3.6 全班的 4D 能力（小組＋個人），監控台「各組 4D 能力（即時）」每 5 秒問一次
export function getFourD(competitionId) {
  return request('GET', `/competitions/${competitionId}/fourd`);
}

/* ---------- 3.7 教師推播提示 ---------- */

// groupId：null＝全班，數字＝第幾組
export function sendHint(competitionId, content, groupId = null) {
  return request('POST', `/competitions/${competitionId}/hints`, { content, groupId });
}

export function getHints(competitionId) {
  return request('GET', `/competitions/${competitionId}/hints`);
}

/* ---------- 3.8 結果、確認評分 ---------- */

// { competition, published, groups: [{ groupId, members, revealed, publicCount, solution, fourd, comment }], fourdClass }
export function getResults(competitionId) {
  return request('GET', `/competitions/${competitionId}/results`);
}

export function confirmGrading(competitionId) {
  return request('POST', `/competitions/${competitionId}/confirm-grading`);
}
