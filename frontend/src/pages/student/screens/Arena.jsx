import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  stageName, formatMatchTime, containsBannedWord, avatarColorFor,
  pushArenaUserMessage, setCurrentSubQ,
} from '../data.js';
// 已改接後端、先註解保留的示範版（見 data.js 對應的註解）：
// ARENA_CASE, STAGE_COUNT, resolveArenaAIReply, submitArenaAnswers, unlockNextStage
import { IconSend } from '../icons.jsx';
import ClassAnswersMap from '../components/ClassAnswersMap.jsx';
import { sendArenaMessage, submitArenaAnswersLive } from '../useArenaSync.js';
import { isSubmitEnter } from '../keys.js';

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

// 暫停圖示（兩條直槓）：教師暫停競賽時放在計時器旁、暫停視窗上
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

// 即時 4D 長條（2026-12-15）：放在計時器那一列，四條平均分配寬度；原本的「我的 4D」按鈕和視窗拿掉
// my4D 是目前這個階段的（state.my4D[階段]），格式 { max, dims: [{ key, label, score }] }；還沒評分（null）時四條都是空的，數字顯示「—」
const FOUR_D_DIMS = [
  { key: 'D1', label: '委託' },
  { key: 'D2', label: '描述' },
  { key: 'D3', label: '辨識' },
  { key: 'D4', label: '盡責' },
];

function Live4DBars({ my4D }) {
  const max = my4D?.max ?? 25;
  const dims = FOUR_D_DIMS.map((d) => ({ ...d, score: my4D?.dims.find((x) => x.key === d.key)?.score ?? null }));
  // 分數最低的那條用黃色標出來（跟 My4DCard 一樣）；還沒評分就不標
  const weakKey = my4D ? dims.reduce((low, d) => (low === null || d.score < low.score ? d : low), null)?.key : null;
  return (
    <div className="stu-live4d" role="group" aria-label={my4D ? '你的 4D 能力（即時）' : '你的 4D 能力：還沒有評分'}>
      {dims.map((d) => (
        <div className={`stu-live4d-dim${d.key === weakKey ? ' weak' : ''}`} key={d.key}>
          <span className="stu-live4d-label">{d.label}</span>
          <span className="stu-live4d-track"><span style={{ width: `${d.score === null ? 0 : Math.min(100, (d.score / max) * 100)}%` }} /></span>
          <span className="stu-live4d-value">{d.score === null ? '—' : d.score.toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
}

// 順序就是上方選單列的按鈕順序（2026-12-09 從狀態列中間移到選單列右邊）
const LEFT_PANEL_TABS = {
  info: '題目敘述',
  hints: '教師提示',
  buzz: '全班的答案',
};

// 選單列按鈕的小圖示：文件、燈泡、兩個人
const TAB_ICONS = {
  info: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h6" />
    </svg>
  ),
  hints: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
    </svg>
  ),
  buzz: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3a6.5 6.5 0 0 1 3.5 5.7" />
    </svg>
  ),
};

const LEFT_VIEWS = {
  info: '題目敘述',
  hints: '教師提示',
};


export default function Arena({ arenaState, onUpdate, onEndCompetition, onReplayHint, showToast }) {
  const [leftView, setLeftView] = useState('buzz');
  // 全班答案／題目／教師提示不是主畫面：平常只在上方中間放三顆小按鈕，點了才打開一個
  // 蓋在作答區上面的視窗，後面調暗、不能操作；點暗的地方、按 Esc 或再按一次同一顆就收回
  const [leftCollapsed, setLeftCollapsed] = useState(true);
  // 上方選單列右邊的空位（StudentApp 的 #stu-nav-actions）：賽場畫面打開後才找得到，所以放在 effect 裡拿
  const [navSlot, setNavSlot] = useState(null);
  useEffect(() => { setNavSlot(document.getElementById('stu-nav-actions')); }, []);
  // 上方選單列 logo 右邊的空位（StudentApp 的 #stu-nav-status）：組別、分數、階段放這裡
  const [statusSlot, setStatusSlot] = useState(null);
  useEffect(() => { setStatusSlot(document.getElementById('stu-nav-status')); }, []);
  useEffect(() => {
    if (leftCollapsed) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setLeftCollapsed(true); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leftCollapsed]);
  const [input, setInput] = useState('');
  const [aiPending, setAiPending] = useState(false);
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
  // 「全班的答案」視窗開著時換到還沒人答的階段，就把視窗關掉（按鈕這時是不能點的）
  const buzzEmpty = !(buzzList?.length > 0);
  useEffect(() => {
    if (buzzEmpty && leftView === 'buzz') setLeftCollapsed(true);
  }, [buzzEmpty, leftView]);

  // 只有「目前教師開放到的那個階段」才能繼續對話／送出答案；
  // 競賽暫停、時間到、或正在看已經做完的階段（例如進到解方後回頭看原因），都只能檢視，不能再互動
  // （2026-12-17 加「時間到」：倒數到 0 就鎖住輸入框和送出按鈕，等老師開下一階段或結束競賽）
  const stageIsLive = subqId === state.unlockedSubQ;
  const timeUp = state.matchSecondsLeft <= 0;
  let lockReason = null;
  if (state.isArenaPaused) lockReason = '競賽已暫停';
  else if (stageIsLive && timeUp) lockReason = '時間到，不能再對話或送出答案。';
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

  function sendPrompt() {
    if (!interactive || aiPending) return;
    const val = input.trim();
    if (!val) return;
    if (containsBannedWord(val)) { showToast('內容包含不適當字詞，請修改後再送出。'); return; }
    const pendingIndex = stage.messages.length + 1;
    const isFirst = stage.messages.length === 0;
    setInput('');
    if (textareaRef.current) { textareaRef.current.style.height = ''; textareaRef.current.style.overflowY = ''; }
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


  // 左欄（2026-12-10 改）：原本是 AI 列點＋勾選框，改成直接顯示這組的基本答案板；送答案只剩自己打字這條路。
  const pendingManualText = manualInput.trim();
  const submitCount = pendingManualText ? 1 : 0;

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
    const texts = pendingManualText ? [pendingManualText] : [];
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

  return (
    <div className="stu-arena-main" onClick={handleArenaBackgroundClick}>
      {/* 題目敘述／教師提示／全班的答案：畫在上方選單列右邊（白底按鈕）；全班的答案旁的數字＝這個階段全班已經送出的答案數 */}
      {/* 計時器：2026-12-16 從 4D 長條那一列搬到上方選單列最右邊（三顆按鈕右邊）。
          外框固定寬度、數字靠右對齊：秒數變化時數字寬度會差一點點，固定寬度才不會推動左邊的按鈕 */}
      {navSlot && createPortal(
        <div className="stu-nav-right">
        <nav className="stu-nav-tabs" aria-label="輔助資訊">
          {Object.entries(LEFT_PANEL_TABS).map(([id, label]) => {
            const on = !leftCollapsed && leftView === id;
            // 「全班的答案」還沒有人答時按鈕變淡、不能點（2026-12-16），有第一個答案才能打開
            const empty = id === 'buzz' && !(buzzList?.length > 0);
            return (
              <button
                type="button"
                key={id}
                className={`stu-nav-tab${on ? ' stu-nav-tab-on' : ''}`}
                disabled={empty}
                title={empty ? '還沒有人送出答案' : undefined}
                aria-expanded={on}
                onClick={() => {
                  if (on) { setLeftCollapsed(true); return; }
                  setLeftView(id);
                  setLeftCollapsed(false);
                }}
              >
                {TAB_ICONS[id]}
                <span className="stu-nav-tab-label">{label}</span>
                {id === 'buzz' && <span className="stu-nav-tab-count" aria-label={`${buzzList?.length ?? 0} 則`}><i />{buzzList?.length ?? 0}</span>}
              </button>
            );
          })}
        </nav>
        <div className="stu-timer-wrap stu-nav-timer">
          {/* 只顯示數字（拿掉「全場剩餘時間」字樣），螢幕閱讀器仍會念出這是剩餘時間 */}
          <div className="stu-timer" role="timer" aria-label="全場剩餘時間">
            {state.isArenaPaused && <span className="stu-timer-paused" title="競賽已暫停" aria-label="競賽已暫停"><PauseIcon /></span>}
            {formatMatchTime(state.matchSecondsLeft)}
          </div>
        </div>
        </div>,
        navSlot,
      )}
      {/* 組別、分數、階段：2026-12-15 搬到上方選單列 logo 右邊 */}
      {statusSlot && createPortal(
        <div className="stu-status-left">
          <span className="stu-status-team">{state.myTeam}</span>
          {/* 2026-12-10 拿掉基本答案的圓圈（答中亮燈）：基本答案直接顯示給學生參考、不計分，狀態列只顯示分數 */}
          <span className="stu-status-score">{state.myScore} 分</span>
          {/* 2026-12-15 目前階段從對話框上方搬到這裡。
              2026-12-17：老師開放第二階段後改成「找原因｜找解方」切換鈕，可以跳回第一階段看當時的對話、基本答案和全班的答案
              （回頭看的階段只能看、不能再對話或送答案，見上面的 lockReason）。12-15 拿掉題目敘述裡的階段列表時一起不見了，這裡補回來 */}
          {state.unlockedSubQ > 1 ? (
            <div className="stu-stage-switch" role="tablist" aria-label="切換階段">
              {Array.from({ length: state.unlockedSubQ }, (_, i) => i + 1).map((n) => (
                <button
                  type="button"
                  role="tab"
                  key={n}
                  aria-selected={subqId === n}
                  className={subqId === n ? 'on' : ''}
                  onClick={() => onUpdate((s) => setCurrentSubQ(s, n))}
                >
                  {stageName(n)}
                </button>
              ))}
            </div>
          ) : (
            <span className="stu-status-stage">{stageName(subqId)}</span>
          )}
        </div>,
        statusSlot,
      )}
      <div className="stu-arena-status-row">
        <Live4DBars my4D={state.my4D?.[subqId]} />
      </div>
      <div className="stu-arena-layout-v2 stu-arena-layout-two">
        {/* 教師暫停競賽（2026-12-09）：原本的太空人計時長條和「競賽已暫停」橫條拿掉，改成作答區整塊調暗、中間只放一個大的暫停圖示（2026-12-16 拿掉小視窗和文字）。
            遮罩只蓋作答區（候選清單＋AI 對話），上方「全班的答案／題目敘述／教師提示」三顆按鈕在遮罩外面，暫停時還是可以點；
            點開的視窗（z-index 比暫停遮罩高）會蓋在暫停視窗上面，關掉後暫停視窗又露出來。老師按恢復，遮罩就自動消失 */}
        {/* 第一階段的小成績單（2026-12-10）：老師開放第二階段時跳出來，個人和小組在第一階段的成績；按「繼續第二階段」關掉 */}
        {state.stageReport && (
          <>
            <div className="stu-pause-backdrop" />
            <div className="stu-pause-dialog stu-stage-report" role="dialog" aria-label="第一階段成績單">
              <b>{stageName(state.stageReport.stage)}結束</b>
              <div className="stu-stage-report-grid">
                <div className="stu-stage-report-card"><span>個人得分</span><strong>{state.stageReport.mine}</strong></div>
                <div className="stu-stage-report-card"><span>{state.myTeam}得分</span><strong>{state.stageReport.group}</strong></div>
              </div>
              <ul className="stu-stage-report-lines">
                <li>搶答成功<b>{state.stageReport.publicCount} 則</b></li>
              </ul>
              <button type="button" className="stu-btn" onClick={() => onUpdate((s) => ({ ...s, stageReport: null }))}>繼續第二階段</button>
            </div>
          </>
        )}
        {state.isArenaPaused && (
          <>
            <div className="stu-pause-backdrop" />
            {/* 2026-12-16 拿掉白色小視窗和「競賽已暫停」字樣，只留中間的暫停圖示；文字留給螢幕閱讀器念（畫面上看不到） */}
            <div className="stu-pause-dialog" role="status" aria-live="polite">
              <span className="stu-pause-dialog-icon"><PauseIcon /></span>
              <span className="stu-pause-sr">競賽已暫停</span>
            </div>
          </>
        )}
        {!leftCollapsed && <div className="stu-knowledge-backdrop" onClick={() => setLeftCollapsed(true)} />}
        {!leftCollapsed && (
        <div className="panel stu-knowledge-panel stu-knowledge-drawer" role="dialog" aria-label={LEFT_PANEL_TABS[leftView]}>
          <div className="stu-drawer-head">
            <div>
              <div className="stu-drawer-title">{LEFT_PANEL_TABS[leftView]}</div>
              {LEFT_VIEWS[leftView] && <div className="eyebrow">{LEFT_VIEWS[leftView]}</div>}
            </div>
            <button type="button" className="stu-lpanel-collapse-btn" aria-label="關閉" title="關閉" onClick={() => setLeftCollapsed(true)}>✕</button>
          </div>

          {leftView === 'buzz' && (
            <ClassAnswersMap key={subqId} buzzList={buzzList} emptyText="" />
          )}

          {leftView === 'info' && (
            <div className="stu-lpanel-scroll">
              <div className="stu-lpanel-subhead" style={{ margin: "0 0 8px" }}>{caseInfo.tag}</div>
              {caseInfo.brief.map((p, i) => <p className="stu-info-brief" key={i}>{p}</p>)}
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
          <div className="eyebrow">基本答案</div>
          {/* 基本答案（2026-12-10 取代原本的 AI 列點勾選區）：內容全部直接列出來給學生參考，學生從這些答案去延伸、想新的答案。
              基本答案不計分，所以沒有「答中亮燈」，每一格都長一樣 */}
          <ol className="stu-lpanel-scroll stu-candidates-scroll stu-board-list">
            {basicList.map((revealedText, i) => (
              <li className="stu-board-item" key={i}>
                <span className="stu-board-num">{i + 1}</span>
                <span className="stu-board-text">{state.boardTexts?.[subqId]?.[i] ?? revealedText ?? '載入中…'}</span>
              </li>
            ))}
          </ol>
          <div className="stu-candidate-manual-row">
            <input
              ref={manualInputRef}
              type="text"
              placeholder="自己打字提出想法…"
              value={manualInput}
              disabled={!interactive}
              onFocus={() => { lastActiveInputRef.current = 'manual'; }}
              onChange={(e) => setManualInput(e.target.value)}
              onKeyDown={(e) => { if (isSubmitEnter(e)) handleSubmitAll(); }}
            />
          </div>
          <button type="button" className="stu-candidate-submit-btn" disabled={!interactive || submitCount === 0 || submitting} onClick={handleSubmitAll}>
            送出答案{submitCount > 0 ? `（共 ${submitCount} 項）` : ''}
          </button>
        </div>

        <div className="panel stu-chat-panel stu-arena-chat-panel">
          <div className="stu-chat-conv">
            <div className="stu-chat-thread" ref={threadRef}>
              {/* 還沒有對話時：可以作答就留白（不放提示文字）；不能作答（例如看舊階段）才提示沒有紀錄 */}
              {stage.messages.length === 0 ? (
                !interactive && <div className="stu-chat-empty">這裡還沒有任何對話紀錄。</div>
              ) : (
                stage.messages.map((m, mi) => (
                  <div className={`stu-bubble stu-bubble-${m.role}${m.pending ? ' stu-bubble-pending' : ''}`} key={mi}>
                    {/* AI 回覆：顯示回答；示範資料沒有回答時才顯示列點 */}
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
                    // 高度會被四捨五入成整數 px（例如 34.4 → 34），差的那一點點會讓瀏覽器以為內容超出、跑出捲軸；
                    // 所以只有真的超過最高 160px 時才開捲軸（2026-12-15）
                    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
                    el.style.overflowY = el.scrollHeight > 160 ? 'auto' : 'hidden';
                  }}
                  onKeyDown={(e) => {
                    if (isSubmitEnter(e) && !e.shiftKey) { e.preventDefault(); sendPrompt(); }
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

    </div>
  );
}
