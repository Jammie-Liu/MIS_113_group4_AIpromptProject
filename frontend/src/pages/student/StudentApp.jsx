import { useEffect, useRef, useState } from 'react';
import './student.css';
import './arena-theme.css';
import './arena-light.css';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import HeroBackground from '../landing/HeroBackground.jsx';
import { LogoMark } from '../landing/Landing.jsx';
import Home from './screens/Home.jsx';
import Dojo from './screens/Dojo.jsx';
import Profile from './screens/Profile.jsx';
import Settings from './screens/Settings.jsx';
import Courses from './screens/Courses.jsx';
import CourseDetail from './screens/CourseDetail.jsx';
import StudentDetail from './screens/StudentDetail.jsx';
import TeacherDetail from './screens/TeacherDetail.jsx';
import History from './screens/History.jsx';
import Arena from './screens/Arena.jsx';
import Results from './screens/Results.jsx';
import TeamForm from './screens/TeamForm.jsx';
import RankingReveal from './screens/RankingReveal.jsx';
import {
  seedDemoProgress, allProblemIdsInOrder, isProblemClickable, freshPracticeState,
  DEFAULT_MY_NAME, DEFAULT_MY_EMAIL, DEFAULT_VISIBILITY, DEMO_HINT_TEXT,
  // freshArenaState：已改接後端（useArenaSync.js），先註解保留
} from './data.js';
import { applyUiScale, getUiScaleId, resetUiScale } from './uiScale.js';
import { ApiError, clearToken, devResetDemo, getCompetition, getMe, hasToken, joinCompetition } from '../../api/student.js';
import { useArenaSync } from './useArenaSync.js';
import { useResults } from './useResults.js';
import { isSubmitEnter } from './keys.js';

/*
  背景小裝飾：做法跟教師端 TeacherApp.jsx 的 BgDecor 一樣（固定鋪在畫面後面的一層小圖示，
  純裝飾、pointer-events:none、aria-hidden），但不是直接複製教師端那組星星／閃光／愛心——
  形狀換成葉子／水滴／菱形／泡泡／三角形，顏色用學生端本來就在用的 --d1~d4 教學面色票
  （比教師端那組高飽和彩虹色更沉穩一點），動畫也換成「左右搖擺」跟「上下浮動＋呼吸縮放」
  （見 student.css 的 stuDecoDrift／stuDecoBob），同樣的手法、不同的風格。
*/
const STU_D_COLORS = ['#C1495B', '#C98A2E', '#2F8F6C', '#3B6EA5'];
const STU_BG_DECO = [
  { shape: 'drop',     x: '2%',  y: '14%', size: 26, color: STU_D_COLORS[3], delay: .3,  anim: 'bob' },
  { shape: 'leaf',     x: '4%',  y: '34%', size: 30, color: STU_D_COLORS[2], delay: 1.1, anim: 'drift' },
  { shape: 'diamond',  x: '1%',  y: '58%', size: 16, color: STU_D_COLORS[1], delay: .7,  anim: 'bob' },
  { shape: 'triangle', x: '3%',  y: '78%', size: 22, color: STU_D_COLORS[0], delay: 1.6, anim: 'drift' },
  { shape: 'bubble',   x: '92%', y: '10%', size: 28, color: STU_D_COLORS[3], delay: 0,   anim: 'bob' },
  { shape: 'drop',     x: '96%', y: '28%', size: 20, color: STU_D_COLORS[0], delay: 1.3, anim: 'drift' },
  { shape: 'diamond',  x: '93%', y: '48%', size: 18, color: STU_D_COLORS[2], delay: .5,  anim: 'bob' },
  { shape: 'leaf',     x: '97%', y: '66%', size: 26, color: STU_D_COLORS[1], delay: 2.0, anim: 'drift' },
  { shape: 'triangle', x: '91%', y: '86%', size: 24, color: STU_D_COLORS[3], delay: 1.0, anim: 'bob' },
  { shape: 'bubble',   x: '98%', y: '94%', size: 18, color: STU_D_COLORS[0], delay: 1.8, anim: 'drift' },
  { shape: 'diamond',  x: '20%', y: '96%', size: 14, color: STU_D_COLORS[2], delay: .9,  anim: 'bob' },
  { shape: 'leaf',     x: '45%', y: '97%', size: 20, color: STU_D_COLORS[3], delay: 1.5, anim: 'drift' },
];

const STU_DECO_PATHS = {
  drop: <path d="M12 2C9 7 5 11.5 5 15.5a7 7 0 0 0 14 0C19 11.5 15 7 12 2z" fill="currentColor" />,
  leaf: (
    <>
      <path d="M3 21C3 12 9 3 21 3c0 12-9 18-18 18z" fill="currentColor" opacity=".9" />
      <path d="M21 3C13 9 8 14 3 21" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".4" />
    </>
  ),
  diamond: <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" fill="currentColor" />,
  bubble: (
    <>
      <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" opacity=".75" />
      <circle cx="9" cy="9" r="1.6" fill="currentColor" />
    </>
  ),
  triangle: <path d="M12 3l9 17H3z" fill="currentColor" strokeLinejoin="round" />,
};

function StuBgDecor() {
  return (
    <div className="stu-bg-deco" aria-hidden="true">
      {STU_BG_DECO.map((d, i) => (
        <svg
          key={i}
          className={`stu-bg-deco-item ${d.anim}`}
          viewBox="0 0 24 24"
          style={{ left: d.x, top: d.y, width: d.size, height: d.size, color: d.color, animationDelay: `${d.delay}s` }}
        >
          {STU_DECO_PATHS[d.shape]}
        </svg>
      ))}
    </div>
  );
}

const TITLES = {
  home: ['練習題', '選一題開始練習，跟 AI 多輪對話完成任務'],
  dojo: ['作答中', '跟 AI 多輪對話，完成這一題'],
  courses: ['我的課程', '選一門課程，查看目前正在進行的競賽'],
  'course-detail': ['課程詳情', '進行中的競賽與作業'],
  'student-detail': ['學生詳情', '這位同學公開的個人資料'],
  'teacher-detail': ['教師詳情', '這位教師的基本資料與開課紀錄'],
  history: ['競賽紀錄', '你參加過的商業兩難競技場，點開查看當時的完整回饋'],
  profile: ['個人資料', '基本資料與 4D 能力報表'],
  settings: ['設定', '帳號、通知與隱私設定'],
};

const COURSE_CLUSTER_SCREENS = ['courses', 'course-detail', 'student-detail', 'teacher-detail'];
const FIVE_MIN_WARNING_TEXT = '時間剩五分鐘，請盡快請 AI 彙整小組解方！';

// 目前主線只做競賽（找原因 module）：true 時學生端只有「輸入賽場代碼 → 賽場 → 結果」，
// 側邊欄、上方列、賽場入口都不顯示。練習題、課程等畫面的程式都還在，改成 false 就恢復
const COMPETITION_ONLY = true;
// 競賽畫面的淺色版（2026-12-10 layoutFE_1 試做，樣式在 arena-light.css）：改成 false 就回到深色。
// 2026-12-15 起套在學生端所有畫面（賽場代碼、選組、作答、排名揭曉、結果頁）；原本只套在作答畫面
const ARENA_LIGHT = true;

// 網址上的加入代碼（?join=代碼）：教師端監控台的 QR Code 就是這種網址（pages/teacher/components/JoinQr.jsx）。
// 只取英數字、轉大寫、最多 6 碼，跟手動輸入的規則一樣；沒有就回傳空字串
function readJoinCode() {
  const raw = new URLSearchParams(window.location.search).get('join') ?? '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

// 測試用：預填假資料（backend 的 npm run seed）裡那場競賽的代碼
const TEST_ARENA_CODE = '000000';
// 「回到競賽」確認畫面上顯示的競賽狀態
const STATUS_LABELS = { waiting: '等待開始', running: '進行中', paused: '暫停中', ended: '已結束' };

export default function StudentApp({ onBack }) {
  const [screen, setScreen] = useState(COMPETITION_ONLY ? 'join' : 'home');
  const [practiceState, setPracticeState] = useState(() => seedDemoProgress());
  const [currentProblemId, setCurrentProblemId] = useState(null);
  const [toast, setToast] = useState(null);
  const [teacherHintToast, setTeacherHintToast] = useState(null);
  const [myName, setMyName] = useState(DEFAULT_MY_NAME);
  const [myEmail, setMyEmail] = useState(DEFAULT_MY_EMAIL);
  const [myBio, setMyBio] = useState('');
  const [visibility, setVisibility] = useState(DEFAULT_VISIBILITY);
  const [darkMode, setDarkMode] = useState(false);
  // 一進網站先呈現收合狀態，跟教師端一致（見 TeacherApp.jsx 的 sidebarOpen 預設值）
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [selectedTeacherId, setSelectedTeacherId] = useState(null);
  const [inArena, setInArena] = useState(false);
  const [hasActiveMatch, setHasActiveMatch] = useState(false);
  const [arenaState, setArenaState] = useState(null);
  const [codeModalOpen, setCodeModalOpen] = useState(COMPETITION_ONLY);
  // 一開始是空的（2026-12-10 拿掉預設的測試場代碼 000000，學生自己輸入）；
  // 掃教師端 QR Code 進來的（網址帶 ?join=代碼，2026-12-23）就先填好那個代碼
  const [codeInput, setCodeInput] = useState(() => readJoinCode());
  // 加入賽場分兩步：先輸入賽場代碼（'code'），再輸入名字（'name'）才進賽場。
  // 競賽模式沒有登入，系統不知道是誰，所以要學生自己填；名字存進 myName，之後組員名單都用這個
  // 這個分頁已經加入過（存著通行碼）：先 'checking' 找回自己，再到 'resume' 問要回到競賽還是用新學生加入
  // 掃 QR Code 進來、代碼已經填好：直接到輸入名字那一步（還是可以按「上一步」改代碼）
  const [joinStep, setJoinStep] = useState(() => (COMPETITION_ONLY && hasToken() ? 'checking' : (readJoinCode() ? 'name' : 'code')));
  // 「回到競賽」確認畫面要顯示的：{ name, groupId, code, status }
  const [resumeInfo, setResumeInfo] = useState(null);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [nameInput, setNameInput] = useState('');
  // 接後端：加入後拿到的學生 ID（認自己用，同名也分得出來）、送出中、錯誤訊息
  const [myStudentId, setMyStudentId] = useState(null);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const demoFailureShownRef = useRef(false);
  const toastTimerRef = useRef(null);
  const teacherHintTimerRef = useRef(null);
  // 教師推播提示的提醒視窗：賽場資料裡的 hints 多了一則，就把最新那則跳出來，要按「知道了」才關。
  // 用 ref 記上一次看到幾則，只有「變多」才跳；看過的提示還是留在賽場的「教師提示」清單裡。
  // 之後教師端推播接上後端，只要同步時把提示放進 arenaState.hints，這裡不用改就會跳。
  const [hintPopup, setHintPopup] = useState(null);
  const hintCountRef = useRef(0);
  const warnedFiveMinRef = useRef(false);
  const screenBeforeArenaRef = useRef('home');

  useEffect(() => {
    const hints = arenaState?.hints ?? [];
    if (hints.length > hintCountRef.current) setHintPopup(hints[hints.length - 1].text);
    hintCountRef.current = hints.length;
  }, [arenaState?.hints]);
  useEffect(() => {
    if (!hintPopup) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setHintPopup(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hintPopup]);

  // 打開頁面時：瀏覽器還存著通行碼，就先找回自己，但**不自動跳轉**，停在確認畫面讓學生選
  // 「回到競賽」或「用新學生加入」（以前會直接跳到選組→賽場→結果，想換學生也換不了）
  useEffect(() => {
    if (!COMPETITION_ONLY || !hasToken()) return;
    getMe()
      .then(async (me) => {
        setMyName(me.name);
        setMyStudentId(me.studentId);
        let competition = null;
        try { competition = await getCompetition(); } catch (e) { /* 拿不到狀態就不顯示 */ }
        setResumeInfo({ name: me.name, groupId: me.groupId, code: competition?.code, status: competition?.status });
        setJoinStep('resume');
      })
      .catch(() => setJoinStep('code')); // 通行碼失效（已自動清掉）：改成輸入代碼
  }, []);

  // 回到競賽：結束了就直接看結果（不先進賽場再被丟出來）；還沒結束就回選組（已開始的話選組畫面會自動進賽場）
  function handleResume() {
    setCodeModalOpen(false);
    setJoinStep('code');
    if (resumeInfo?.status === 'ended') {
      setHasActiveMatch(false);
      goto('ranking-student');
    } else {
      goto('team');
    }
  }

  // （Demo）重置測試場 000000：回到「等待開始」，清掉這場的學生、對話、答案（backend/Routes/dev.js，正式上線沒有）
  // 正在用這場的人通行碼會失效，要重新加入
  async function handleResetDemo() {
    if (resettingDemo) return;
    setResettingDemo(true);
    setJoinError('');
    try {
      await devResetDemo();
      setCodeInput(TEST_ARENA_CODE);
      showToast(`測試場 ${TEST_ARENA_CODE} 已重新開啟（等待開始），可以加入了`);
    } catch (err) {
      setJoinError(err.message || '重置失敗，請稍後再試');
    } finally {
      setResettingDemo(false);
    }
  }

  // 用新學生加入：這時才清掉舊的通行碼（舊學生就回不來了，所以只在學生自己按的時候清）
  function handleNewStudent() {
    clearToken();
    setMyStudentId(null);
    setResumeInfo(null);
    setJoinError('');
    setJoinStep('code');
  }

  // 通行碼失效（例如資料被重置）：回到輸入賽場代碼
  function handleLostSession() {
    clearToken();
    setMyStudentId(null);
    setInArena(false);
    setHasActiveMatch(false);
    setJoinStep('code');
    setJoinError('連線資訊失效了，請重新輸入賽場代碼加入');
    setCodeModalOpen(true);
    goto('join');
  }

  // 結果（接後端，docs/api-student.md 8.6）：排名揭曉、結果頁共用
  const results = useResults(COMPETITION_ONLY && (screen === 'ranking-student' || screen === 'results-student'));

  // 賽場畫面接後端：每 2 秒同步倒數、階段、答案板、搶答區；老師結束就到結果頁
  useArenaSync({
    active: COMPETITION_ONLY && screen === 'arena-student',
    setArenaState,
    onEnded: () => handleEndCompetition(),
    onLost: () => handleLostSession(),
  });

  // 學生端整頁放大（預設「大」，畫面整體比較好讀），離開學生端時還原，不影響教師端
  useEffect(() => {
    applyUiScale(getUiScaleId());
    return () => resetUiScale();
  }, []);

  function goto(id) {
    setScreen(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showToast(message) {
    setToast(message);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4200);
  }

  // 賽場代碼畫面只有一個視窗，整頁固定不捲動（上方 demo 切換列會讓頁面比視窗高一點，不鎖會被滾動）
  useEffect(() => {
    if (!COMPETITION_ONLY || screen !== 'join') return undefined;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    window.scrollTo(0, 0);
    html.style.overflow = 'hidden';
    return () => { html.style.overflow = prevOverflow; };
  }, [screen]);

  // 比賽倒數：只要有進行中的比賽就持續倒數，不受畫面切換／離開賽場影響
  useEffect(() => {
    if (!hasActiveMatch) return undefined;
    const interval = setInterval(() => {
      setArenaState((prev) => {
        if (!prev || prev.isArenaPaused || prev.matchSecondsLeft <= 0) return prev;
        return { ...prev, matchSecondsLeft: prev.matchSecondsLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [hasActiveMatch]);

  // 剩五分鐘時跳一次系統提示（只提醒一次）
  useEffect(() => {
    if (arenaState && arenaState.matchSecondsLeft === 300 && !warnedFiveMinRef.current) {
      warnedFiveMinRef.current = true;
      showToast(FIVE_MIN_WARNING_TEXT);
    }
  }, [arenaState?.matchSecondsLeft]);

  function updateProblemState(id, updater) {
    setPracticeState((prev) => {
      const current = prev[id] || freshPracticeState();
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { ...prev, [id]: next };
    });
  }

  function handleSelectProblem(id) {
    setCurrentProblemId(id);
    goto('dojo');
  }

  function handleGoToNextProblem() {
    const ids = allProblemIdsInOrder();
    const nextId = ids[ids.indexOf(currentProblemId) + 1];
    if (nextId && isProblemClickable(practiceState, nextId)) {
      handleSelectProblem(nextId);
    } else {
      goto('home');
    }
  }

  function handleToggleVisibility(key, value) {
    setVisibility((prev) => ({ ...prev, [key]: value }));
  }

  function handleSelectCourse(id) {
    setSelectedCourseId(id);
    goto('course-detail');
  }

  function handleSelectStudent(id) {
    setSelectedStudentId(id);
    goto('student-detail');
  }

  function handleSelectTeacher(id) {
    setSelectedTeacherId(id);
    goto('teacher-detail');
  }

  function enterArena() {
    if (!inArena) {
      screenBeforeArenaRef.current = screen;
    }
    setInArena(true);
    if (COMPETITION_ONLY) {
      // 接後端：賽場資料由 useArenaSync 從後端載入（載好之前 arenaState 是 null，賽場先不顯示）
      setArenaState(null);
      setHasActiveMatch(true);
      warnedFiveMinRef.current = false;
    }
    // ⬇ 示範版（沒接後端、非競賽模式）的開新比賽，已改接後端，先註解保留
    // else if (!hasActiveMatch) {
    //   // 只有真的開始一場「新」比賽才重置——中途離開再回來要接續原本進度
    //   setHasActiveMatch(true);
    //   setArenaState(freshArenaState());
    //   warnedFiveMinRef.current = false;
    // }
    goto('arena-student');
  }

  function exitArena() {
    // 比賽仍在後台繼續進行（倒數不停），只是先離開畫面，回來時會接續原本進度
    setInArena(false);
    goto(screenBeforeArenaRef.current || 'home');
  }

  function handleEndCompetition() {
    setHasActiveMatch(false);
    goto('ranking-student'); // 先揭曉排名，按「查看完整結果」才到結果頁
  }

  function openCodeModal() {
    setCodeInput('');
    setJoinStep('code');
    setCodeModalOpen(true);
  }

  function handleCodeJoin() {
    setJoinError('');
    if (codeInput.trim().length > 0) {
      setNameInput(COMPETITION_ONLY ? '' : myName);
      setJoinStep('name');
    }
  }

  async function handleNameJoin() {
    const name = nameInput.trim();
    if (!name || joining) return;
    if (!COMPETITION_ONLY) {
      setMyName(name);
      setCodeModalOpen(false);
      setJoinStep('code');
      enterArena();
      return;
    }
    // 競賽模式：呼叫後端加入（docs/api-student.md 第 1 節），成功後先到「選擇組別」，老師開始後才進賽場
    setJoining(true);
    setJoinError('');
    try {
      const me = await joinCompetition(codeInput.trim(), name);
      setMyName(me.name);
      setMyStudentId(me.studentId);
      setCodeModalOpen(false);
      setJoinStep('code');
      goto('team');
    } catch (err) {
      setJoinError(err.message || '加入失敗，請稍後再試');
      // 代碼不對、或那場已經結束：回到輸入代碼那一步
      if (err instanceof ApiError && (err.code === 'COMPETITION_NOT_FOUND' || err.code === 'COMPETITION_ENDED')) setJoinStep('code');
    } finally {
      setJoining(false);
    }
  }

  function handleMascotClick() {
    if (inArena) { exitArena(); return; }
    // 還有一場先前退出、尚未結束的競賽時，先問使用者要不要直接接續，而不是直接跳去輸入代碼
    if (hasActiveMatch) { setResumeModalOpen(true); return; }
    openCodeModal();
  }

  function handleResumeYes() {
    setResumeModalOpen(false);
    enterArena();
  }

  function handleResumeNo() {
    setResumeModalOpen(false);
    openCodeModal();
  }

  // 比賽進度只存在這個畫面的 state，回首頁就沒了，所以賽場中要先確認
  function handleLogoClick(e) {
    e.preventDefault();
    if (screen === 'arena-student') setLeaveModalOpen(true);
    else onBack();
  }

  function handleReplayHint() {
    setTeacherHintToast(DEMO_HINT_TEXT);
    clearTimeout(teacherHintTimerRef.current);
    teacherHintTimerRef.current = setTimeout(() => setTeacherHintToast(null), 4200);
  }

  const [title, subtitle] = TITLES[screen] || ['', ''];
  const sidebarScreen = COURSE_CLUSTER_SCREENS.includes(screen) ? 'courses' : (screen === 'dojo' ? null : screen);
  const showAppChrome = !COMPETITION_ONLY && !inArena;

  return (
    <div className="stu-root" data-theme={COMPETITION_ONLY ? 'arena' : (darkMode ? 'dark' : 'light')} data-tone={COMPETITION_ONLY && ARENA_LIGHT ? 'light' : undefined}>
      {COMPETITION_ONLY ? (
        <div className={`stu-arena-bg${screen === 'arena-student' || screen === 'ranking-student' || screen === 'results-student' ? ' stu-arena-bg-play' : ''}`} aria-hidden="true">
          {/* 賽場代碼頁、選擇組別、賽場和結果頁都用首頁的星點、方塊、泡泡（HeroBackground lite）當動態背景 */}
          {(screen === 'join' || screen === 'team' || screen === 'arena-student' || screen === 'ranking-student' || screen === 'results-student') && <HeroBackground lite />}
        </div>
      ) : <StuBgDecor />}
      {showAppChrome && <Sidebar screen={sidebarScreen} onGoto={goto} name={myName} collapsed={!sidebarOpen} />}
      <div className={`stu-main-col${(!showAppChrome || !sidebarOpen) ? ' stu-main-col-full' : ''}`}>
        {COMPETITION_ONLY && (
          <header className="landing-nav">
            <div className="stu-nav-left">
              <a className="landing-logo" href="/" onClick={handleLogoClick} aria-label="Prompt Master">
                <LogoMark />
                {/* 賽場作答畫面只留 logo 圖案，右邊放組別、分數、階段（2026-12-15） */}
                {screen !== 'arena-student' && <span>Prompt Master</span>}
              </a>
              {/* 賽場的組別／分數／階段畫在這裡（screens/Arena.jsx 用 createPortal），其他畫面是空的 */}
              <div className="stu-nav-status" id="stu-nav-status" />
            </div>
            {/* 賽場的「題目敘述／教師提示／全班的答案」按鈕畫在這裡（screens/Arena.jsx 用 createPortal），其他畫面是空的 */}
            <div className="stu-nav-actions" id="stu-nav-actions" />
          </header>
        )}
        {showAppChrome && (
          <Topbar
            title={title}
            subtitle={subtitle}
            name={myName}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((v) => !v)}
            onGotoProfile={() => goto('profile')}
            onGotoSettings={() => goto('settings')}
          />
        )}
        <main className="stu-main">
          <div className="stu-screen-pop" key={screen}>
          {screen === 'home' && (
            <Home practiceState={practiceState} currentProblemId={currentProblemId} onSelectProblem={handleSelectProblem} myName={myName} />
          )}
          {screen === 'dojo' && currentProblemId && (
            <Dojo
              key={currentProblemId}
              problemId={currentProblemId}
              state={practiceState[currentProblemId] || freshPracticeState()}
              onUpdate={(updater) => updateProblemState(currentProblemId, updater)}
              onBack={() => goto('home')}
              onGoToNextProblem={handleGoToNextProblem}
              demoFailureShownRef={demoFailureShownRef}
              showToast={showToast}
            />
          )}
          {screen === 'profile' && (
            <Profile
              myName={myName}
              myEmail={myEmail}
              myBio={myBio}
              onSaveBio={setMyBio}
              visibility={visibility}
              onToggleVisibility={handleToggleVisibility}
              practiceState={practiceState}
              showToast={showToast}
            />
          )}
          {screen === 'settings' && (
            <Settings
              myName={myName}
              myEmail={myEmail}
              onSaveName={setMyName}
              onSaveEmail={setMyEmail}
              darkMode={darkMode}
              onToggleDarkMode={setDarkMode}
              showToast={showToast}
            />
          )}
          {screen === 'courses' && (
            <Courses onSelectCourse={handleSelectCourse} />
          )}
          {screen === 'course-detail' && selectedCourseId && (
            <CourseDetail
              courseId={selectedCourseId}
              myName={myName}
              onBack={() => goto('courses')}
              onSelectStudent={handleSelectStudent}
              onSelectTeacher={handleSelectTeacher}
              onJoinArena={enterArena}
              showToast={showToast}
            />
          )}
          {screen === 'student-detail' && selectedStudentId && (
            <StudentDetail
              studentId={selectedStudentId}
              courseId={selectedCourseId}
              myName={myName}
              myEmail={myEmail}
              myBio={myBio}
              visibility={visibility}
              onBack={() => goto('course-detail')}
            />
          )}
          {screen === 'teacher-detail' && selectedTeacherId && (
            <TeacherDetail
              teacherId={selectedTeacherId}
              onBack={() => goto('course-detail')}
              onSelectCourse={handleSelectCourse}
            />
          )}
          {screen === 'history' && <History />}
          {screen === 'arena-student' && arenaState && (
            <Arena
              arenaState={arenaState}
              onUpdate={setArenaState}
              onEndCompetition={handleEndCompetition}
              onReplayHint={handleReplayHint}
              showToast={showToast}
            />
          )}
          {screen === 'team' && <TeamForm myStudentId={myStudentId} onStart={enterArena} onLost={handleLostSession} />}
          {screen === 'ranking-student' && <RankingReveal onDone={() => goto('results-student')} results={COMPETITION_ONLY ? results : null} />}
          {screen === 'results-student' && <Results arenaState={arenaState} results={COMPETITION_ONLY ? results : null} />}
          </div>
        </main>
      </div>

      {!COMPETITION_ONLY && (
        <div className="stu-mascot-wrap">
          <button type="button" className="stu-mascot" aria-label={inArena ? '賽場出口' : '賽場入口'} onClick={handleMascotClick} />
          <div className="stu-mascot-label">{inArena ? '賽場出口' : '賽場入口'}</div>
        </div>
      )}

      {hintPopup && (
        <div className="stu-modal-veil stu-modal-veil-show" onClick={() => setHintPopup(null)}>
          <div className="stu-modal-box stu-hint-popup" role="alertdialog" aria-modal="true" aria-labelledby="stu-hint-popup-title" onClick={(e) => e.stopPropagation()}>
            <div className="stu-hint-popup-head">
              <span className="stu-hint-popup-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
              </span>
              <h3 id="stu-hint-popup-title">老師傳來提示</h3>
            </div>
            <p className="stu-hint-popup-text">{hintPopup}</p>
            <div className="stu-modal-actions">
              <button type="button" className="stu-btn stu-btn-sm" autoFocus onClick={() => setHintPopup(null)}>知道了</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        modal={leaveModalOpen ? { title: '離開賽場？', body: '回到首頁後，這場競賽的作答進度不會保留。' } : null}
        onCancel={() => setLeaveModalOpen(false)}
        onConfirm={onBack}
      />

      {resumeModalOpen && (
        <div className="stu-modal-veil stu-modal-veil-show">
          <div className="stu-modal-box">
            <h3>是否接續剛剛退出的競賽？</h3>
            <p>你有一場先前退出、還沒結束的競賽，可以直接回到原本的進度，或是改成輸入代碼加入別的賽場。</p>
            <div className="stu-modal-actions">
              <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={handleResumeNo}>否</button>
              <button type="button" className="stu-btn stu-btn-sm" onClick={handleResumeYes}>是</button>
            </div>
          </div>
        </div>
      )}

      {codeModalOpen && (
        <div className={`stu-modal-veil stu-modal-veil-show${COMPETITION_ONLY ? ' stu-modal-veil-plain' : ''}`}>
          {joinStep === 'checking' ? (
            <div className="stu-modal-box">
              <h3>確認身分中…</h3>
            </div>
          ) : joinStep === 'resume' ? (
            <div className="stu-modal-box">
              <h3>這個分頁已經加入過競賽</h3>
              <p>
                你目前是 <b>{resumeInfo?.name}</b>
                {resumeInfo?.groupId ? `（第 ${resumeInfo.groupId} 組）` : '（還沒選組）'}
                {resumeInfo?.code && <>・賽場 {resumeInfo.code}</>}
                {resumeInfo?.status && <>・{STATUS_LABELS[resumeInfo.status] ?? resumeInfo.status}</>}
              </p>
              <div className="stu-modal-actions">
                <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={handleNewStudent}>用新學生加入</button>
                <button type="button" className="stu-btn stu-btn-sm" autoFocus onClick={handleResume}>
                  {resumeInfo?.status === 'ended' ? '查看這場的結果' : '回到競賽'}
                </button>
              </div>
            </div>
          ) : joinStep === 'code' ? (
            <div className="stu-modal-box">
              <h3>輸入賽場代碼</h3>
              <input
                className="stu-code-input"
                maxLength={6}
                placeholder="XXXXXX"
                value={codeInput}
                autoFocus
                // 代碼一律顯示成大寫：打小寫也會自動轉大寫，送出去的也是大寫
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => { if (isSubmitEnter(e)) handleCodeJoin(); }}
              />
              {joinError && <p className="stu-form-error" role="alert">{joinError}</p>}
              <div className="stu-modal-actions">
                <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={COMPETITION_ONLY ? onBack : () => setCodeModalOpen(false)}>{COMPETITION_ONLY ? '返回' : '取消'}</button>
                <button type="button" className="stu-btn stu-btn-sm" onClick={handleCodeJoin}>加入賽場</button>
              </div>
              {/* 開發測試用（npm run dev 才有，build 出來的正式版不會出現）：把測試場 000000 重開 */}
              {import.meta.env.DEV && (
                <div className="stu-demo-reset">
                  <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={handleResetDemo} disabled={resettingDemo}>
                    {resettingDemo ? '重置中…' : `（Demo）重置測試場 ${TEST_ARENA_CODE}`}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="stu-modal-box">
              <h3>輸入你的名字</h3>
              <input
                className="stu-code-input stu-name-input"
                maxLength={20}
                placeholder="例如：王小明"
                value={nameInput}
                autoFocus
                aria-label="你的名字"
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => { if (isSubmitEnter(e)) handleNameJoin(); }}
              />
              {joinError && <p className="stu-form-error" role="alert">{joinError}</p>}
              <div className="stu-modal-actions">
                <button type="button" className="stu-btn stu-btn-ghost stu-btn-sm" onClick={() => { setJoinError(''); setJoinStep('code'); }} disabled={joining}>上一步</button>
                <button type="button" className="stu-btn stu-btn-sm" onClick={handleNameJoin} disabled={!nameInput.trim() || joining}>{joining ? '加入中…' : '進入賽場'}</button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className={`stu-toast${teacherHintToast ? ' stu-toast-show' : ''}`}>
        <div className="stu-toast-who"><span className="stu-toast-badge">來自教師</span>C 隊 · 引導提示</div>
        <div className="stu-toast-body">{teacherHintToast || '—'}</div>
      </div>
      <div className={`stu-toast stu-toast-upper${toast ? ' stu-toast-show' : ''}`}>
        <div className="stu-toast-body">{toast || '—'}</div>
      </div>
    </div>
  );
}
