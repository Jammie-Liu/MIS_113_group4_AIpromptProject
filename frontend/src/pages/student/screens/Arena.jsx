import { useEffect, useRef, useState } from 'react';
import {
  stageName, formatMatchTime, containsBannedWord, avatarColorFor,
  pushArenaUserMessage, removeCandidateText,
  setCurrentSubQ,
  DEMO_HINT_TEXT, pushHint,
} from '../data.js';
import { devCompetition } from '../../../api/student.js';
// 已改接後端、先註解保留的示範版（見 data.js 對應的註解）：
// ARENA_CASE, STAGE_COUNT, resolveArenaAIReply, submitArenaAnswers, unlockNextStage
import { IconSend } from '../icons.jsx';
import ClassAnswersMap, { STAR_PATH } from '../components/ClassAnswersMap.jsx';
import { sendArenaMessage, submitArenaAnswersLive } from '../useArenaSync.js';

function MessageText({ text }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, i) => (
        <span key={i}>{line}{i < lines.length - 1 && <br />}</span>
      ))}
    </>
  );
}

// 計時長條上的太空人：面向右邊、手上拿旗子；旗子顏色跟著長條狀態（currentColor）
function AstronautIcon() {
  return (
    <svg className="stu-timebar-astro-svg" viewBox="0 0 28 32" aria-hidden="true">
      <line x1="21" y1="3" x2="21" y2="23" stroke="#C9CEDD" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M21 3 L28 6 L21 9 Z" fill="currentColor" />
      <rect x="4" y="12" width="5" height="9" rx="1.5" fill="#B9BFD3" />
      <rect x="8" y="21" width="4" height="8" rx="2" fill="#E2E5F0" />
      <rect x="13" y="21" width="4" height="8" rx="2" fill="#E2E5F0" />
      <rect x="7" y="12" width="11" height="11" rx="4" fill="#F0F0FF" />
      <path d="M15 16 L21 15" stroke="#F0F0FF" strokeWidth="3" strokeLinecap="round" />
      <circle cx="12.5" cy="8" r="6.5" fill="#F0F0FF" />
      <ellipse cx="14" cy="8" rx="4" ry="3.2" fill="#0D0D15" />
      <ellipse cx="15.3" cy="7" rx="1.3" ry="0.9" fill="currentColor" />
    </svg>
  );
}

// 暫停圖示（兩條直槓）：教師暫停競賽時放在計時器旁、暫停提示前面
function PauseIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
      <rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
    </svg>
  );
}

// 鎖頭圖示：取代原本的 🔒 表情符號（不能作答的提示、還沒開放的階段）
function LockIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

// 計時長條的終點
function MoonIcon() {
  return (
    <svg className="stu-timebar-moon" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#E6E8F2" />
      <circle cx="11" cy="12" r="3" fill="#C3C7D6" />
      <circle cx="20" cy="20" r="4" fill="#C3C7D6" />
      <circle cx="20" cy="9" r="2" fill="#C3C7D6" />
      <circle cx="9" cy="21" r="1.6" fill="#C3C7D6" />
    </svg>
  );
}

// 狀態列和基本答案格共用的星星形狀

const LEFT_PANEL_TABS = {
  buzz: '全班的答案',
  info: '題目敘述',
  hints: '教師提示',
};

const LEFT_VIEWS = {
  buzz: '參賽者已送出的答案',
  info: '題目敘述與階段',
  hints: '教師提示',
};


export default function Arena({ arenaState, onUpdate, onEndCompetition, onReplayHint, showToast }) {
  const [leftView, setLeftView] = useState('buzz');
  // 全班答案／題目／教師提示不是主畫面：平常只在上方中間放三顆小按鈕，點了才打開一個
  // 蓋在作答區上面的視窗，後面調暗、不能操作；點暗的地方、按 Esc 或再按一次同一顆就收回
  const [leftCollapsed, setLeftCollapsed] = useState(true);
  useEffect(() => {
    if (leftCollapsed) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setLeftCollapsed(true); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leftCollapsed]);
  const [input, setInput] = useState('');
  const [aiPending, setAiPending] = useState(false);
  const [checked, setChecked] = useState({});
  const [manualInput, setManualInput] = useState('');
  const textareaRef = useRef(null);
  const manualInputRef = useRef(null);
  const threadRef = useRef(null);
  // 記「使用者上一次點進去打字的是哪一個輸入框」（AI 對話框還是中欄手動輸入），不是用 state
  // （不需要為了這個觸發重新渲染，純粹給下面的全域鍵盤監聽查）。使用者點擊畫面空白處時會被
  // 清成 null，打字才不會搶焦點——只有「上一個用過的輸入框」還算數時才自動幫使用者把焦點
  // 接回去，不是不管使用者在幹嘛都霸王硬上弓搶焦點。
  const lastActiveInputRef = useRef(null);
  const state = arenaState;
  // 一場競賽只有 1 題、固定 2 個階段（原因、解方），所以 state 直接就是這一題的資料
  const subqId = state.currentSubQ;
  const stage = state.stages[subqId];
  // 有接後端（state.live）時，題目和答案板來自後端（useArenaSync.js）；答案板還沒亮的格子是 null
  const caseInfo = state.caseInfo;
  const basicList = state.basicLists[subqId];
  const buzzList = state.publicBuzz[subqId];

  // 只有「目前教師開放到的那個階段」才能繼續對話／送出答案；
  // 競賽暫停、或正在看已經做完的階段（例如進到解方後回頭看原因），都只能檢視，不能再互動
  const stageIsLive = subqId === state.unlockedSubQ;
  let lockReason = null;
  if (state.isArenaPaused) lockReason = '競賽已暫停';
  else if (!stageIsLive) lockReason = '這個階段已經不是目前最新開放的階段，僅供查看，不能再對話或送出答案。';
  const interactive = !lockReason;

  // 切換案例／階段或這個階段有新訊息時，自動捲到對話最底部
  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [subqId, stage.messages.length]);

  // 「打字就直接進上一個用過的輸入框」：使用者不用每次都重新點一次輸入框才能打字，只有第一次
  // 用某個輸入框（或點了畫面空白處把 lastActiveInputRef 清掉之後）才需要真的點一下。在 window
  // 上掛鍵盤事件、不是掛在單一元素上——這樣不管目前焦點在頁面的哪裡（甚至沒有任何東西被選取），
  // 只要按下的是看起來像打字的鍵，都攔得到。偵測到的時候呼叫 focus() 是同步的，瀏覽器接著處理
  // 這個按鍵本身的預設動作（真正把字元打進輸入框）時，焦點已經換好了，字元會進到新焦點的輸入框
  // 裡，不會憑空消失也不會進錯地方。
  useEffect(() => {
    function handleGlobalKeydown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return; // 快捷鍵（複製貼上、瀏覽器快捷鍵等）不要攔
      if (e.key.length !== 1) return; // 只接可見字元，Enter／Backspace／方向鍵這些控制鍵不處理
      const active = document.activeElement;
      const isEditable = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
      if (isEditable) return; // 已經有輸入框被選取（不管是不是這兩個），不要搶走使用者現在的焦點
      const target = lastActiveInputRef.current === 'chat' ? textareaRef.current
        : lastActiveInputRef.current === 'manual' ? manualInputRef.current
        : null;
      if (target && !target.disabled) target.focus();
    }
    window.addEventListener('keydown', handleGlobalKeydown);
    return () => window.removeEventListener('keydown', handleGlobalKeydown);
  }, []);

  // 點到畫面空白處（沒點中任何輸入框／按鈕／連結／勾選框等互動元件）就把「上一個用過的輸入框」
  // 記錄清掉，使用者故意點開別的地方時，接下來打字才不會又被搶去塞進輸入框裡。
  function handleArenaBackgroundClick(e) {
    if (!e.target.closest('input, textarea, button, a, label, select, svg, [role="tab"]')) {
      lastActiveInputRef.current = null;
    }
  }

  function gotoStage(n) {
    if (n > state.unlockedSubQ) return; // 鎖住的階段點了沒反應
    onUpdate((s) => setCurrentSubQ(s, n));
  }

  function sendPrompt() {
    if (!interactive || aiPending) return;
    const val = input.trim();
    if (!val) return;
    if (containsBannedWord(val)) { showToast('內容包含不適當字詞，請修改後再送出。'); return; }
    const pendingIndex = stage.messages.length + 1;
    const isFirst = stage.messages.length === 0;
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = '';
    setAiPending(true);
    onUpdate((s) => pushArenaUserMessage(s, subqId, val));
    if (state.live) {
      // 接後端：送出後等 AI 回覆，把「思考中…」那則換成真正的回覆；失敗就拿掉那則、把字還給輸入框
      sendArenaMessage(subqId, val)
        .then((aiMessage) => onUpdate((s) => {
          const messages = s.stages[subqId].messages.slice();
          messages[pendingIndex] = aiMessage;
          return { ...s, stages: { ...s.stages, [subqId]: { ...s.stages[subqId], messages } } };
        }))
        .catch((err) => {
          onUpdate((s) => ({
            ...s,
            stages: { ...s.stages, [subqId]: { ...s.stages[subqId], messages: s.stages[subqId].messages.slice(0, pendingIndex - 1) } },
          }));
          setInput(val);
          showToast(err.message || '送出失敗，請再試一次');
        })
        .finally(() => setAiPending(false));
      textareaRef.current?.focus();
      return;
    }
    // ⬇ 已改接後端（上面那段），示範版先註解保留；確定不用再刪掉
    // setTimeout(() => {
    //   onUpdate((s) => resolveArenaAIReply(s, subqId, pendingIndex, isFirst));
    //   setAiPending(false);
    // }, 700);
    // 不管這次送出是按 Enter 還是點擊畫面上的送出按鈕（點擊按鈕會把焦點搶過去，按鈕送出後
    // 通常也會變成 disabled，瀏覽器就把焦點整個移開到 body），送出完都主動把焦點移回輸入框，
    // 不是被動等下一次按鍵才去偵測轉送（原因見下方 handleSubmitAll 同樣位置的說明：那套全域
    // 鍵盤監聽對輸入法合成中的按鍵不一定接得到）。
    textareaRef.current?.focus();
  }

  // 候選清單：AI 在這個階段所有回覆的列點，加上使用者自己打字加進來的想法，去掉重複（同一句
  // 文字只留一筆）；已經送出過的（不管結果是命中基本答案、搶答成功還是重複不計分）標成
  // submitted，畫面上用灰階＋停用勾選框呈現，但不會整筆從清單上消失。
  function candKey(text) {
    return `${subqId}|${text}`;
  }
  const candidateList = (() => {
    const seen = new Set();
    const list = [];
    const pushCandidate = (text) => {
      if (seen.has(text)) return;
      seen.add(text);
      list.push({ text, submitted: stage.submittedTexts.includes(text) });
    };
    stage.messages.forEach((m) => { if (m.role === 'ai' && !m.pending) m.points.forEach(pushCandidate); });
    stage.manualCandidates.forEach(pushCandidate);
    return list;
  })();

  function toggleCandidate(text) {
    const key = candKey(text);
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  // 全選：已經送出過的項目本來就不能再勾，不算在「可選」範圍內，勾選框打勾／打叉、點下去要
  // 全部選或全部取消，都只看這些還沒送出的項目，不會動到已經停用的那些。someSelected 用來
  // 讓全選框顯示「部分選取」的三態樣式（勾一半的樣子），不是只有全勾／全不勾兩態。
  const selectableCandidates = candidateList.filter((c) => !c.submitted);
  const allSelected = selectableCandidates.length > 0 && selectableCandidates.every((c) => checked[candKey(c.text)]);
  const someSelected = selectableCandidates.some((c) => checked[candKey(c.text)]);
  function handleToggleSelectAll() {
    if (!interactive || selectableCandidates.length === 0) return;
    const next = !allSelected;
    setChecked((prev) => {
      const updated = { ...prev };
      selectableCandidates.forEach((c) => { updated[candKey(c.text)] = next; });
      return updated;
    });
  }

  // 刪掉候選清單裡一項還沒送出的內容：候選清單是從 AI 回覆訊息的 points 陣列即時彙整出來的，
  // 不是獨立的一份清單，所以刪除要透過 removeCandidateText 回頭去源頭拿掉，光改本地畫面狀態
  // 的話下次重新渲染又會從訊息裡重新長出來。已經送出過的項目不給刪（刪了也不會真的影響已經
  // 算完的分數，留著只會讓使用者誤以為刪除等於取消送出，乾脆直接不給刪，跟勾選框停用邏輯一致）。
  function handleDeleteCandidate(text) {
    if (!interactive) return;
    onUpdate((s) => removeCandidateText(s, subqId, text));
    setChecked((prev) => {
      const next = { ...prev };
      delete next[candKey(text)];
      return next;
    });
  }

  const selectedTexts = candidateList.filter((c) => !c.submitted && checked[candKey(c.text)]).map((c) => c.text);

  // 中欄手動輸入框目前打的字（還沒送出的），trim 過；拿去跟已勾選的 AI 列點候選項目合併送出。
  const pendingManualText = manualInput.trim();
  const submitCount = selectedTexts.length + (pendingManualText ? 1 : 0);

  // 「送出答案」按鈕跟手動輸入框按 Enter 共用同一套送出邏輯：把目前勾選的 AI 列點候選項目，
  // 加上手動輸入框裡還沒送出的文字（如果有打字的話）一次送出，不是兩條分開、互不相干的路徑
  // ——使用者打完字除了按 Enter，直覺上也會想直接按畫面上的「送出答案」鈕送出，這兩種操作要有
  // 一樣的效果，不能「送出答案」鈕只認勾選框、不認輸入框裡打的字（打了字那顆鈕還是不會亮）。
  // 先用目前的 state 算出要跳什麼提示，再透過 onUpdate 用 React 給的最新 s 實際套用——避免
  // 連續快速點擊時用到過期的 state。
  function handleSubmitAll() {
    if (!interactive) return;
    if (pendingManualText && containsBannedWord(pendingManualText)) {
      showToast('內容包含不適當字詞，請修改後再送出。');
      return;
    }
    const texts = pendingManualText ? [...selectedTexts, pendingManualText] : selectedTexts;
    if (texts.length === 0) return;
    if (state.live) {
      submitLive(texts);
      return;
    }
    // ⬇ 已改接後端（上面那段），示範版先註解保留；確定不用再刪掉
    // const { summary } = submitArenaAnswers(state, subqId, texts);
    // onUpdate((s) => submitArenaAnswers(s, subqId, texts).state);
    // setChecked((prev) => {
      // const next = { ...prev };
      // selectedTexts.forEach((text) => { delete next[candKey(text)]; });
      // return next;
    // });
    // if (pendingManualText) setManualInput('');
    // const parts = [];
    // if (summary.basicCount > 0) parts.push(`命中基本答案 ${summary.basicCount} 格（+${summary.basicScore} 分）`);
    // if (summary.publicCount > 0) parts.push(`搶答成功 ${summary.publicCount} 項（+${summary.publicScore} 分）`);
    // if (summary.dupCount > 0) parts.push(`重複不計分 ${summary.dupCount} 項`);
    // showToast(`送出 ${texts.length} 項：${parts.join('、')}`);
    // 不管這次送出是按 Enter（輸入框本來就還focus著）還是點「送出答案」鈕（點擊會把焦點搶去
    // 按鈕上，送出完按鈕通常也會變成 disabled，瀏覽器就把焦點整個移開到 body）觸發的，送出完
    // 都主動把焦點移回輸入框——不是被動等下一次按鍵時才去偵測、轉送焦點（那套全域鍵盤監聽對
    // 中文注音／拼音輸入法不一定可靠：輸入法合成中的按鍵，瀏覽器收到的 keydown.key 常常是
    // "Process" 這種特殊值，不是真的那個字元，會被原本的判斷式過濾掉，導致合成期間的按鍵
    // 沒辦法觸發自動轉焦點）。主動呼叫 focus() 不管送出方式是什麼、也不管接下來要打的是英文
    // 還是中文輸入法，都能直接把焦點準備好。
    manualInputRef.current?.focus();
  }

  // 接後端時的送出答案：由後端判斷命中基本答案／搶答／重複（docs/api-student.md 第 6 節）。
  // 送出成功後：標成已送出、加分、先把亮的格子標起來（格子的文字下一次同步就會出現）
  const [submitting, setSubmitting] = useState(false);
  async function submitLive(texts) {
    if (submitting) return;
    setSubmitting(true);
    try {
      const { results, summary } = await submitArenaAnswersLive(subqId, texts);
      const newlyRevealed = results.filter((r) => r.result === 'basic').map((r) => r.boardIndex);
      onUpdate((s) => {
        const st = s.stages[subqId];
        return {
          ...s,
          // 先加上這次拿到的分數，馬上看得到；下一次同步（2 秒內）會換成後端算的這組總分
          myScore: s.myScore + summary.totalScore,
          stages: {
            ...s.stages,
            [subqId]: {
              ...st,
              submittedTexts: [...st.submittedTexts, ...texts],
              revealed: [...new Set([...st.revealed, ...newlyRevealed])],
            },
          },
        };
      });
      setChecked((prev) => {
        const next = { ...prev };
        texts.forEach((text) => { delete next[candKey(text)]; });
        return next;
      });
      if (texts.includes(pendingManualText)) setManualInput('');
      const parts = [];
      if (summary.basicCount > 0) parts.push(`命中基本答案 ${summary.basicCount} 格（+${summary.basicScore} 分）`);
      if (summary.publicCount > 0) parts.push(`搶答成功 ${summary.publicCount} 項（+${summary.publicScore} 分）`);
      if (summary.dupCount > 0) parts.push(`重複不計分 ${summary.dupCount} 項`);
      if (summary.noneCount > 0) parts.push(`跟題目無關 ${summary.noneCount} 項`);
      showToast(`送出 ${texts.length} 項：${parts.join('、')}`);
    } catch (err) {
      showToast(err.message || '送出失敗，請再試一次');
    } finally {
      setSubmitting(false);
      manualInputRef.current?.focus();
    }
  }

  // Demo 教師按鈕：呼叫開發測試用的 API 改競賽狀態，畫面等下一次同步更新
  function demoTeacher(action, message) {
    devCompetition(action)
      .then(() => showToast(message))
      .catch((err) => showToast(err.message || '操作失敗'));
  }


  // ⬇ Demo 教師按鈕的動作：暫停／加時／開放階段／結束改由後端狀態決定（老師端操作），教師提示、示範命中也一起先註解保留
  // function handlePauseToggle() {
    // const next = !state.isArenaPaused;
    // showToast(next ? '競賽已暫停' : '競賽已恢復');
    // onUpdate((s) => ({ ...s, isArenaPaused: next }));
  // }

  // function handleExtend() {
    // onUpdate((s) => ({ ...s, matchSecondsLeft: s.matchSecondsLeft + 120, matchTotalSeconds: s.matchTotalSeconds + 120 }));
    // showToast('教師已為全班加時');
  // }

  // function handleUnlockNextStage() {
    // if (state.unlockedSubQ >= STAGE_COUNT) return;
    // onUpdate((s) => unlockNextStage(s));
    // showToast(`教師已開放${stageName(state.unlockedSubQ + 1)}`);
  // }

  // function handlePushHint() {
    // onUpdate((s) => pushHint(s, DEMO_HINT_TEXT));
    // onReplayHint(); // 畫面右下角的「來自教師」提示條，看過之後內容仍留在「教師提示」切換視圖裡
  // }

  // // 示範「答對一格基本答案」的效果：直接拿這個階段還沒亮起來的基本答案原文送出（跟真的使用者
  // // 自己打字送出走同一套 submitArenaAnswers，不是另外寫一條假的「亮格子」邏輯），文字送進去
  // // 一定會命中（textSimilarity 對完全一樣的文字算 1），示範效果才會跟真正命中時完全一樣：
  // // 基本答案板那一格從 ? 變亮、心智圖中間框更新、加 2 分、跳 toast。
  // const nextBasicIndex = basicList.findIndex((_, i) => !stage.revealed.includes(i));
  // function handleDemoFillBasicAnswer() {
    // if (!interactive || nextBasicIndex === -1) return;
    // const text = basicList[nextBasicIndex];
    // const { summary } = submitArenaAnswers(state, subqId, [text]);
    // onUpdate((s) => submitArenaAnswers(s, subqId, [text]).state);
    // showToast(`（Demo）示範命中基本答案：${text}（+${summary.basicScore} 分）`);
  // }

  // 計時長條：太空人從左邊出發，時間過了幾成就走到幾成的位置，時間到剛好抵達右邊的月球；
  // 剩 5 分鐘變黃、剩 1 分鐘變紅
  const timeLeftPct = Math.max(0, Math.min(100, (state.matchSecondsLeft / state.matchTotalSeconds) * 100));
  const elapsedPct = 100 - timeLeftPct;
  const timeLeftClass = state.matchSecondsLeft <= 60 ? ' stu-timebar-danger' : state.matchSecondsLeft <= 300 ? ' stu-timebar-warn' : '';

  return (
    <div className="stu-arena-main" onClick={handleArenaBackgroundClick}>
      <div className="stu-arena-status-row">
        <div className="stu-status-left">
          <span className="stu-status-dot" />
          <span className="stu-status-team">{state.myTeam}</span>
          <div className="stu-status-dots" title={`已答出 ${stage.revealed.length} / ${basicList.length} 格基本答案`}>
            {basicList.map((_, i) => (
              <svg className={`stu-status-star${stage.revealed.includes(i) ? ' stu-status-star-lit' : ''}`} viewBox="0 0 24 24" aria-hidden="true" key={i}>
                <path d={STAR_PATH} />
              </svg>
            ))}
          </div>
          <span className="stu-status-score">{state.myScore} 分</span>
        </div>
        <nav className="stu-arena-extras" aria-label="輔助資訊">
          {Object.entries(LEFT_PANEL_TABS).map(([id, label]) => {
            const on = !leftCollapsed && leftView === id;
            return (
              <button
                type="button"
                key={id}
                className={`stu-arena-extra-btn${on ? ' stu-arena-extra-btn-on' : ''}`}
                aria-expanded={on}
                onClick={() => {
                  if (on) { setLeftCollapsed(true); return; }
                  setLeftView(id);
                  setLeftCollapsed(false);
                }}
              >
                {label}
              </button>
            );
          })}
        </nav>
        <div className="stu-timer-wrap">
          {/* 只顯示數字（拿掉「全場剩餘時間」字樣），螢幕閱讀器仍會念出這是剩餘時間 */}
          <div className="stu-timer" role="timer" aria-label="全場剩餘時間">
            {state.isArenaPaused && <span className="stu-timer-paused" title="競賽已暫停" aria-label="競賽已暫停"><PauseIcon /></span>}
            {formatMatchTime(state.matchSecondsLeft)}
          </div>
        </div>
      </div>
      <div className={`stu-timebar${timeLeftClass}`} role="progressbar" aria-label="全場剩餘時間" aria-valuemin={0} aria-valuemax={state.matchTotalSeconds} aria-valuenow={state.matchSecondsLeft}>
        <div className="stu-timebar-lane">
          <div className="stu-timebar-fill" style={{ width: `${elapsedPct}%` }} />
          <div className="stu-timebar-astro" style={{ left: `${elapsedPct}%` }}><AstronautIcon /></div>
        </div>
        <MoonIcon />
      </div>

      {state.isArenaPaused && (
        <div className="stu-pause-banner"><PauseIcon className="stu-inline-icon" />競賽已暫停</div>
      )}

      <div className="stu-arena-layout-v2 stu-arena-layout-two">
        {!leftCollapsed && <div className="stu-knowledge-backdrop" onClick={() => setLeftCollapsed(true)} />}
        {!leftCollapsed && (
        <div className="panel stu-knowledge-panel stu-knowledge-drawer" role="dialog" aria-label={LEFT_PANEL_TABS[leftView]}>
          <div className="stu-drawer-head">
            <div>
              <div className="stu-drawer-title">{LEFT_PANEL_TABS[leftView]}</div>
              <div className="eyebrow">{LEFT_VIEWS[leftView]}</div>
            </div>
            <button type="button" className="stu-lpanel-collapse-btn" aria-label="關閉" title="關閉" onClick={() => setLeftCollapsed(true)}>✕</button>
          </div>

          {leftView === 'buzz' && (
            <ClassAnswersMap key={subqId} basicList={basicList} revealed={stage.revealed} buzzList={buzzList} />
          )}

          {leftView === 'info' && (
            <div className="stu-lpanel-scroll">
              <div className="stu-lpanel-subhead" style={{ margin: "0 0 8px" }}>{caseInfo.tag}</div>
              {caseInfo.brief.map((p, i) => <p className="stu-info-brief" key={i}>{p}</p>)}
              <div className="stu-lpanel-subhead" style={{ margin: "14px 0 8px" }}>階段</div>
              <div className="stu-info-list">
                {caseInfo.stages.map((s, i) => {
                  const n = i + 1;
                  const locked = n > state.unlockedSubQ;
                  const dim = n !== state.unlockedSubQ;
                  if (locked) {
                    return <div className="stu-case-item stu-case-item-locked" title="教師還沒開放這個階段" key={n}>{stageName(n)} <LockIcon className="stu-inline-icon" /></div>;
                  }
                  return (
                    <button
                      type="button"
                      key={n}
                      className={`stu-case-item${subqId === n ? ' stu-case-item-active' : ''}${dim ? ' stu-case-item-dim' : ''}`}
                      onClick={() => gotoStage(n)}
                    >
                      {stageName(n)}：{s.title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {leftView === 'hints' && (
            <div className="stu-lpanel-scroll">
              {state.hints.length === 0 ? (
                <div className="stu-observed-empty">目前還沒有教師提示。</div>
              ) : (
                <div className="stu-hint-list">
                  {state.hints.slice().reverse().map((h, i) => (
                    <div className="stu-hint-item" key={i}>{h.text}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        )}

        <div className="panel stu-candidates-panel">
          <div className="eyebrow">AI 列點答案統整<span className="stu-live-badge">勾選想送出的答案</span></div>
          <div className="stu-lpanel-scroll stu-candidates-scroll">
            {/* 還沒有 AI 列點時留白，不放說明文字 */}
            {candidateList.length === 0 ? null : (
              candidateList.map((c, i) => (
                <div className={`stu-candidate-row${c.submitted ? ' stu-candidate-row-disabled' : ''}`} key={i}>
                  <label className="stu-candidate-row-main">
                    <input
                      type="checkbox"
                      checked={!!checked[candKey(c.text)]}
                      disabled={c.submitted || !interactive}
                      onChange={() => toggleCandidate(c.text)}
                    />
                    <span className="stu-candidate-text">
                      <MessageText text={c.text} />
                      {c.submitted && <span className="stu-candidate-note">地圖上已存在</span>}
                    </span>
                  </label>
                  <button
                    type="button"
                    className="stu-candidate-delete-btn"
                    aria-label="刪除這個答案"
                    title="刪除這個答案"
                    disabled={c.submitted || !interactive}
                    onClick={() => handleDeleteCandidate(c.text)}
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
          {candidateList.length > 0 && (
            <label className="stu-candidate-select-all">
              <input
                type="checkbox"
                ref={(el) => { if (el) el.indeterminate = someSelected && !allSelected; }}
                checked={allSelected}
                disabled={!interactive || selectableCandidates.length === 0}
                onChange={handleToggleSelectAll}
              />
              全選
            </label>
          )}
          <div className="stu-candidate-manual-row">
            <input
              ref={manualInputRef}
              type="text"
              placeholder="自己打字提出想法…"
              value={manualInput}
              disabled={!interactive}
              onFocus={() => { lastActiveInputRef.current = 'manual'; }}
              onChange={(e) => setManualInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSubmitAll(); }}
            />
          </div>
          <button type="button" className="stu-candidate-submit-btn" disabled={!interactive || submitCount === 0 || submitting} onClick={handleSubmitAll}>
            送出答案{submitCount > 0 ? `（共 ${submitCount} 項）` : ''}
          </button>
        </div>

        <div className="panel stu-chat-panel stu-arena-chat-panel">
          <div className="eyebrow">與 AI 對話 · {stageName(subqId)}：{caseInfo.stages[subqId - 1].title}</div>
          <div className="stu-chat-conv">
            <div className="stu-chat-thread" ref={threadRef}>
              {/* 還沒有對話時：可以作答就留白（不放提示文字）；不能作答（例如看舊階段）才提示沒有紀錄 */}
              {stage.messages.length === 0 ? (
                !interactive && <div className="stu-chat-empty">這裡還沒有任何對話紀錄。</div>
              ) : (
                stage.messages.map((m, mi) => (
                  <div className={`stu-bubble stu-bubble-${m.role}${m.pending ? ' stu-bubble-pending' : ''}`} key={mi}>
                    {/* AI 回覆：有自然語言的回答就顯示回答（列點只放勾選區）；示範資料沒有回答時才顯示列點 */}
                    {m.role === 'ai' && !m.pending && !m.text ? (
                      m.points.map((p, pi) => (
                        <div className="stu-point-row stu-point-row-readonly" key={pi}>
                          <span className="stu-point-text">・<MessageText text={p} /></span>
                        </div>
                      ))
                    ) : (
                      <MessageText text={m.text} />
                    )}
                  </div>
                ))
              )}
            </div>

            {interactive ? (
              <div className="stu-composer">
                <textarea
                  ref={textareaRef}
                  placeholder="跟 AI 討論這個階段的想法……"
                  rows={1}
                  value={input}
                  onFocus={() => { lastActiveInputRef.current = 'chat'; }}
                  onChange={(e) => {
                    setInput(e.target.value);
                    const el = e.target;
                    el.style.height = 'auto';
                    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendPrompt(); }
                  }}
                />
                <button type="button" className="stu-send-btn" aria-label="送出" title="送出" disabled={aiPending || !input.trim()} onClick={sendPrompt}>
                  <IconSend />
                </button>
              </div>
            ) : (
              <div className="stu-chat-readonly-note"><LockIcon className="stu-inline-icon" />{lockReason}</div>
            )}
          </div>
        </div>
      </div>

      {/* Demo 教師按鈕：接後端時先藏起來（狀態由後端決定，按了會跟真實狀態打架），等教師端 API 寫好由老師端控制 */}
      {/* Demo 教師按鈕（教師端 API 寫好之前的測試用）：按了會真的改後端的競賽狀態（backend/Routes/dev.js），
          畫面下一次同步（2 秒內）就會跟著變。教師提示還沒有後端，只加在自己的畫面上 */}
      <div className="stu-arena-demo-row">
        <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={() => onUpdate((s) => pushHint(s, DEMO_HINT_TEXT))}>（Demo）教師推播提示</button>
        <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={() => demoTeacher(state.isArenaPaused ? 'resume' : 'pause', state.isArenaPaused ? '競賽已恢復' : '競賽已暫停')}>{state.isArenaPaused ? '（Demo）教師恢復競賽' : '（Demo）教師暫停競賽'}</button>
        <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={() => demoTeacher('extend', '教師已為全班加時')}>（Demo）教師加時 +2 分鐘</button>
        {state.unlockedSubQ < 2 && (
          <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={() => demoTeacher('next-stage', '教師已開放階段二（解方）')}>（Demo）教師開放解方階段</button>
        )}
        <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={() => demoTeacher('end', '競賽結束')}>（Demo）結束本場競賽 → 查看結果</button>
      </div>

      {/* ⬇ Demo 教師按鈕：狀態改由後端決定（老師端操作），先註解保留；確定不用再刪掉
      <div className="stu-arena-demo-row">
        <button
          type="button"
          className="stu-btn stu-btn-ghost stu-btn-sm"
          disabled={!interactive || nextBasicIndex === -1}
          onClick={handleDemoFillBasicAnswer}
        >
          （Demo）示範答對一格基本答案
        </button>
        <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={handlePushHint}>（Demo）教師推播提示</button>
        <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={handlePauseToggle}>{state.isArenaPaused ? '（Demo）教師恢復競賽' : '（Demo）教師暫停競賽'}</button>
        <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={handleExtend}>（Demo）教師加時 +2 分鐘</button>
        {state.unlockedSubQ < STAGE_COUNT && (
          <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={handleUnlockNextStage}>（Demo）教師開放解方階段</button>
        )}
        <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={onEndCompetition}>（Demo）結束本場競賽 → 查看結果</button>
      </div>
      */}
    </div>
  );
}
