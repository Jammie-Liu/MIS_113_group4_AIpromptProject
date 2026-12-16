import { useEffect, useRef } from 'react';
import {
  ApiError, getBoard, getCompetition, getFourD, getHints, getMe, getMessages, getPublicAnswers, poll, secondsLeft,
  sendMessage, submitAnswers,
} from '../../api/student.js';
import { toMy4D } from './useResults.js';

/*
  賽場接後端（docs/api-student.md 第 4～8 節）。

  Arena.jsx 原本整個畫面都靠一份本地的 arenaState（倒數、階段、對話、答案板、搶答區）。
  這裡不改那份資料的格式，只是改成「由後端的資料填進去」：
  - 進賽場時：拿自己的組別、賽場資訊、兩個階段的對話紀錄，組出第一份 arenaState
  - 之後每 2 秒：更新倒數／暫停／目前階段、自己這組的答案板、全班的公開搶答區
  - 老師結束競賽（status = ended）→ onEnded()；通行碼失效 → onLost()
  送訊息、送答案則用下面的 sendArenaMessage、submitArenaAnswersLive（Arena.jsx 呼叫）。

  教師提示（hints）也從後端拿（GET /student/hints）：多了一則，StudentApp 就會跳出「老師傳來提示」的視窗。
  本場分數（myScore）也從後端拿：這組兩個階段加起來的總分（GET /student/competition 的 scores.group），重新整理不會歸零。
  即時 4D（my4D）另外每 5 秒拿一次（GET /student/fourd）：評分在背景做、要好幾秒，不用跟著 2 秒一次；拿失敗也不影響作答。
*/

const POLL_MS = 2000;
const FOURD_POLL_MS = 5000; // 跟教師監控台的 4D 一樣
const STAGE_TITLES = { 原因: '找出問題發生的原因', 解方: '提出應對方案' };

const teamLabel = (groupId) => `第 ${groupId} 組`;

// 後端的對話紀錄 → Arena 用的訊息格式
function toArenaMessages(messages) {
  return messages.map((m) => (m.role === 'ai'
    ? { role: 'ai', text: m.content ?? '', points: m.points ?? [], pending: false }
    : { role: 'user', text: m.content }));
}

// 後端的賽場資訊 → arenaState 裡跟時間、階段有關的欄位
function timingFields(c, receivedAt) {
  const total = c.stageMinutes * 60;
  return {
    matchTotalSeconds: total,
    matchSecondsLeft: secondsLeft(c, receivedAt) ?? total,
    isArenaPaused: c.status === 'paused',
    unlockedSubQ: Math.max(1, c.currentStage),
  };
}

async function loadInitialState() {
  const me = await getMe();
  const c = await getCompetition();
  const receivedAt = Date.now();
  const opened = [1, 2].filter((n) => n <= c.currentStage);
  const histories = await Promise.all(opened.map((n) => getMessages(n)));
  const stages = {};
  const publicBuzz = {};
  const basicLists = {};
  [1, 2].forEach((n) => {
    const history = histories[opened.indexOf(n)];
    stages[n] = {
      messages: history ? toArenaMessages(history.messages) : [],
      revealed: [],
      submittedTexts: [],
      manualCandidates: [],
    };
    publicBuzz[n] = [];
    basicLists[n] = Array(c.stages.find((s) => s.stage === n)?.boardSize ?? 0).fill(null);
  });
  return {
    ...timingFields(c, receivedAt),
    currentSubQ: Math.max(1, c.currentStage),
    stages,
    publicBuzz,
    basicLists, // 每個階段的答案板：亮了的格子是答案文字，還沒亮的是 null（全班的答案地圖用）
    // 每個階段所有基本答案的內容（2026-12-10）：不管答中沒，左欄直接列出來讓學生避開
    boardTexts: {},
    caseInfo: {
      tag: c.topic,
      brief: [c.content],
      stages: c.stages.map((s) => ({ type: s.type, title: STAGE_TITLES[s.type] ?? s.type })),
    },
    hints: [],
    myTeam: teamLabel(me.groupId),
    myScore: c.scores?.group ?? 0, // 這組的總分（後端算）
    myPersonalScore: c.scores?.mine ?? 0, // 我自己送的答案拿到的總分（後端算）
    // 第一階段的小成績單（2026-12-10）：老師開放第二階段的那一刻存一份，Arena 跳視窗給學生看；看完按繼續就清掉
    stageReport: null,
    // 個人即時 4D：兩個階段分開，賽場顯示目前這個階段的；每份格式 { max, dims }，還沒評分是 null
    my4D: { 1: null, 2: null },
    live: true, // 有接後端：Arena.jsx 用這個決定要不要藏起 Demo 教師按鈕
  };
}

// 每 2 秒拿一次最新狀態，套進 arenaState
async function refresh(setArenaState) {
  const c = await getCompetition();
  const receivedAt = Date.now();
  const opened = [1, 2].filter((n) => n <= c.currentStage);
  const boards = await Promise.all(opened.map((n) => getBoard(n)));
  const buzzes = await Promise.all(opened.map((n) => getPublicAnswers(n)));
  const { hints } = await getHints();

  setArenaState((prev) => {
    if (!prev) return prev;
    const next = { ...prev, ...timingFields(c, receivedAt), myScore: c.scores?.group ?? prev.myScore, myPersonalScore: c.scores?.mine ?? prev.myPersonalScore, stages: { ...prev.stages }, publicBuzz: { ...prev.publicBuzz }, basicLists: { ...prev.basicLists }, boardTexts: { ...prev.boardTexts } };
    // 教師提示：只有數量變了才換掉（不然每 2 秒都是新陣列，會一直觸發畫面更新）
    if (hints.length !== (prev.hints?.length ?? 0)) {
      next.hints = hints.map((h) => ({ text: h.content, at: new Date(h.time).getTime() }));
    }
    // 老師開放了新的階段：自動切過去
    if (c.currentStage > prev.unlockedSubQ) next.currentSubQ = c.currentStage;
    opened.forEach((n, i) => {
      const board = boards[i];
      next.basicLists[n] = board.cells.map((cell) => (cell.revealed ? cell.content : null));
      next.boardTexts[n] = board.cells.map((cell) => cell.content ?? null);
      next.stages[n] = { ...prev.stages[n], revealed: board.cells.filter((cell) => cell.revealed).map((cell) => cell.index) };
      next.publicBuzz[n] = buzzes[i].answers.map((a) => ({
        team: teamLabel(a.groupId), text: a.content, score: a.score, at: new Date(a.time).getTime(),
      }));
    });
    // 第一階段結束（老師剛開放第二階段）：存一份第一階段的小成績單。
    // 這時候第二階段才剛開始、還沒有人送答案，所以後端給的總分就等於第一階段的分數
    if (prev.unlockedSubQ === 1 && c.currentStage >= 2 && next.stages[1]) {
      next.stageReport = {
        stage: 1,
        mine: c.scores?.mine ?? 0,
        group: c.scores?.group ?? 0,
        publicCount: (next.publicBuzz[1] ?? []).filter((a) => a.team === prev.myTeam && a.score > 0).length,
      };
    }
    return next;
  });
  return c;
}

export function useArenaSync({ active, setArenaState, onEnded, onLost }) {
  const handlersRef = useRef({ onEnded, onLost });
  handlersRef.current = { onEnded, onLost };

  useEffect(() => {
    if (!active) return undefined;
    let stopped = false;
    let timer = null;
    let stopFourD = null;

    const handleError = (err) => {
      if (err instanceof ApiError && err.status === 401) { handlersRef.current.onLost(); return true; }
      console.warn('賽場同步失敗，稍後重試：', err.message); // 網路不穩時下一輪會再試
      return false;
    };

    const tick = async () => {
      try {
        const c = await refresh(setArenaState);
        if (c.status === 'ended') { handlersRef.current.onEnded(); return; }
      } catch (err) {
        if (handleError(err)) return;
      }
      if (!stopped) timer = setTimeout(tick, POLL_MS);
    };

    (async () => {
      try {
        const initial = await loadInitialState();
        if (stopped) return;
        setArenaState(initial);
        tick();
        stopFourD = poll(getFourD, ({ stages }) => {
          setArenaState((prev) => prev && { ...prev, my4D: { 1: toMy4D(stages[1]), 2: toMy4D(stages[2]) } });
        }, FOURD_POLL_MS);
      } catch (err) {
        if (!handleError(err) && !stopped) timer = setTimeout(() => window.location.reload(), 3000);
      }
    })();

    return () => { stopped = true; clearTimeout(timer); stopFourD?.(); };
  }, [active]);
}

/* ---------- Arena.jsx 送出用 ---------- */

// 送訊息拿 AI 回覆；回傳 Arena 格式的 AI 訊息 { role: 'ai', text, points, pending: false }
// text：聊天區顯示的回答；points：後端已不再給列點（勾選區拿掉），一律是空陣列
export async function sendArenaMessage(stage, text) {
  const { aiMessage } = await sendMessage(stage, text);
  return { role: 'ai', text: aiMessage.content ?? '', points: aiMessage.points ?? [], pending: false };
}

// 送答案；回傳跟示範版一樣格式的 summary，Arena.jsx 的提示文字不用改
export async function submitArenaAnswersLive(stage, texts) {
  const { results, summary } = await submitAnswers(stage, texts);
  return {
    results,
    summary: {
      basicCount: summary.basicCount,
      basicScore: results.filter((r) => r.result === 'basic').reduce((s, r) => s + r.score, 0),
      publicCount: summary.publicCount,
      publicScore: results.filter((r) => r.result === 'public').reduce((s, r) => s + r.score, 0),
      dupCount: summary.duplicateCount,
      noneCount: summary.noneCount ?? 0, // 答非所問（串 AI 之後才會有）
      totalScore: summary.totalScore,
    },
  };
}
