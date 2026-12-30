import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconPause, IconPlay, IconCrown, IconScoring, IconCheckCircle, IconFlag } from '../icons.jsx'
import { TEAMS, KMAP_INITIAL, teamCoverage, INITIAL_LIVE_EVENTS, LIVE_EVENT_POOL, PUSH_SUGGESTIONS, copyText, roundSuggestion } from '../data.js'
import Modal from '../components/Modal.jsx'
import RoundSuggestion from '../components/RoundSuggestion.jsx'
import KnowledgeMap from '../components/KnowledgeMap.jsx'
import LiveFourD, { useFourD } from '../components/LiveFourD.jsx'
import ProjectorWindow, { ProjectorView, openProjectorWindow } from '../components/ProjectorWindow.jsx'
import { playToggle, playSuccess } from '../sound.js'
import { controlCompetition } from '../../../api/teacher.js'
import { LiveGroupsPanel, useMonitorSync } from '../components/LiveMonitor.jsx'
import LiveGroupsBoard from '../components/LiveGroupsBoard.jsx'
import MonitorQuestion from '../components/MonitorQuestion.jsx'
import { secondsLeft } from '../../../api/student.js'

function pad(n) { return String(n).padStart(2, '0') }

// 2026-12-02 拿掉「已提交」動態（監控台不再顯示繳交情況）
const EVENT_ICON = { newDim: '+', hint: '✉', redundant: '=' }
const BROADCAST_CARDS = PUSH_SUGGESTIONS.filter((card) => card.key !== 'time').map((card) => {
  const [title, desc] = card.label.split('：')
  return { ...card, title, desc }
})
const CARD_BY_KEY = Object.fromEntries(BROADCAST_CARDS.map((card) => [card.key, card]))

function relativeTime(at, now) {
  const sec = Math.max(0, Math.round((now - at) / 1000))
  if (sec < 5) return '剛剛'
  if (sec < 60) return `${sec} 秒前`
  return `${Math.floor(sec / 60)} 分前`
}

/*
  回合制（docs/system-flow.md）：一場競賽有 N 回合，每回合依序是
    ready 等老師按「開始競賽」（只有第 1 回合；學生看得到題目但還不能作答）→
    playing 作答中（老師按「開始競賽」／「開始第 N 回合」時，學生開始作答、同時開始倒數；
            學生在時間內可以一直上傳答案，有新面向或新答案、評分 AI 覺得合理就加分）→
    scoring 時間到，評分 AI 評分 → between 這回合結束、等老師開始下一回合 → …最後一回合評分完 → finished 所有回合結束，前往評分。
  競賽中不做即時評分（docs/scoring-design.md 十一）：監控台沒有 AI 分數、即時 4D 與即時幻覺，
  只有面向偵測 AI 產生的即時知識地圖、覆蓋率與各隊繳交情況。
  不再有組內投票（2026-10-24 決定）；評分的時間是示意（4 秒），接後端後由後端決定。
  老師從監控台跳去看隊伍詳情再回來，畫面會重新掛載，所以把回合進度存在這個模組層級的暫存裡，回來時接著看。
*/
const SCORING_SECONDS = 4
// 改善建議：全班評分完成後，評分 AI 另外呼叫一次產生（docs/scoring-design.md 十二）；產生中不擋住老師開始下一回合。示意 5 秒。
const SUGGEST_MS = 5000
const ARENA_CACHE = new Map()
// 投影視窗的標題（題目／全班答案／加入代碼共用同一個視窗，按哪顆就切成哪個內容）
const PROJECT_TITLES = { question: '題目', answers: '全班答案', code: '加入代碼' }
// 監控台倒數的方形外框：圓角方形，從上邊正中間開始順時針畫一圈

const CLOCK_LABEL = { ready: '等待開始競賽', playing: '本回合剩餘', scoring: 'AI 評分中', between: '回合結束', finished: '競賽結束' }
const PHASE_LABEL = { ready: '等待開始', playing: '進行中', scoring: '評分中', between: '已結束', finished: '已結束' }

/*
  接後端（2026-12-09）：真的競賽（config.competitionId 有值）用「即時模式」——
  階段、倒數、暫停都照後端（每 2 秒同步 GET /monitor），按鈕呼叫後端控制 API（docs/api-teacher-competition.md 3.4）；
  「回合」改叫「階段」（固定兩個：原因、解方），沒有 AI 評分中／回合之間這些示範流程；
  中間的知識地圖、即時動態、改善建議是假資料，即時模式改顯示「各組即時狀況」（components/LiveMonitor.jsx）。
  沒有 competitionId 的（示範用）照舊走下面的回合制示範。
*/
export default function Arena({ config, onBack, backLabel, onOpenTeam, onEnd, onToast, onStatusChange }) {
  const live = Boolean(config.competitionId)
  const monitor = useMonitorSync(config.competitionId)
  const rounds = config.rounds ?? 2
  const saved = ARENA_CACHE.get(config.code)
  const [round, setRound] = useState(saved?.round ?? 1)
  // 接後端的競賽：照後端狀態決定一進來的樣子，已經開始過的不會又出現「開始競賽」
  const serverStarted = config.serverStatus && config.serverStatus !== 'waiting'
  const [phase, setPhase] = useState(saved?.phase ?? (serverStarted ? 'playing' : 'ready'))
  const [completedRounds, setCompletedRounds] = useState(saved?.completedRounds ?? [])
  // 每回合改善建議的狀態：{ [回合]: 'generating' | 'ready' }；suggestRound 是建議視窗正在看第幾回合
  const [suggestStatus, setSuggestStatus] = useState(saved?.suggestStatus ?? {})
  const [suggestRound, setSuggestRound] = useState(null)
  /*
    提示條待送清單：老師可以從建議帶入多則（或自己新增），每一則各自修改文字、各自選要送給哪些隊伍，
    targets 是 ['all']（全班）或隊伍代號的陣列（可以多選，例如 ['B', 'D']）；送出後從清單移除，沒送的跨回合保留。
    只有作答中才能送（回合之間學生沒在作答）；回合之間寫好的會留在清單，下一回合開始後再送。
  */
  const [hintDrafts, setHintDrafts] = useState([])
  const [isPaused, setIsPaused] = useState(saved?.isPaused ?? config.serverStatus === 'paused')
  const [totalSeconds, setTotalSeconds] = useState(() => saved?.totalSeconds ?? config.timeLimit * 60)
  const [popover, setPopover] = useState(null)
  const [tab, setTab] = useState(null)
  const [alertsOpen, setAlertsOpen] = useState(false) // 右下角浮動按鈕展開的「需要你注意」小視窗
  const alertsRef = useRef(null)
  const [codeCopied, setCodeCopied] = useState(false)
  const [dismissed, setDismissed] = useState(() => new Set())
  const [hintedTeams, setHintedTeams] = useState(() => new Set(TEAMS.filter((team) => team.hinted).map((team) => team.name)))
  const [events, setEvents] = useState(() => {
    const now = Date.now()
    return INITIAL_LIVE_EVENTS.map((event, idx) => ({ ...event, id: idx, at: now - event.ago * 1000 }))
  })
  const [feedSeen, setFeedSeen] = useState(() => Date.now())
  const [kmap, setKmap] = useState(() => KMAP_INITIAL.map((node) => ({ ...node, teams: [...node.teams], answers: { ...node.answers } })))
  const [kmapFlash, setKmapFlash] = useState(null)
  // 各組平均 4D（即時）：一進監控台就開始輪詢，卡片摘要和點開的視窗共用同一份資料
  const fourd = useFourD(config.competitionId)
  const [questionMore, setQuestionMore] = useState(false) // 題目面板是否展開「角色與立場」等完整內容
  // 投影（測試用）：另開的投影視窗；null 表示沒在投影
  const [projectorWin, setProjectorWin] = useState(null)
  const projectorRef = useRef(null) // 離開監控台時要關掉投影視窗，用 ref 拿得到最新的視窗
  projectorRef.current = projectorWin
  useEffect(() => () => { if (projectorRef.current && !projectorRef.current.closed) projectorRef.current.close() }, [])

  // 投影分成「題目」「全班答案」兩個按鈕，共用同一個投影視窗（2026-12-02）：
  // 已經在投影時按另一個按鈕＝直接切換內容，視窗留在投影螢幕上、全螢幕也不會跑掉；按正在投影的那個＝結束投影
  // 上方選單列的兩個空位（components/Topbar.jsx 的 #tr-nav-status、#tr-nav-actions）：監控台把題目名稱、倒數放上去（2026-12-23，跟學生端一樣）
  const [navStatusSlot, setNavStatusSlot] = useState(null)
  const [navActionsSlot, setNavActionsSlot] = useState(null)
  useEffect(() => {
    setNavStatusSlot(document.getElementById('tr-nav-status'))
    setNavActionsSlot(document.getElementById('tr-nav-actions'))
  }, [])
  const [projectMode, setProjectMode] = useState('question') // 'question' 題目／'answers' 全班答案
  function toggleProjector(mode) {
    if (projectorWin && !projectorWin.closed) {
      if (projectMode === mode) { // 再按一次同一個＝結束投影
        projectorWin.close()
        setProjectorWin(null)
      } else {
        setProjectMode(mode)
        projectorWin.focus()
      }
      return
    }
    const win = openProjectorWindow()
    if (!win) { onToast('瀏覽器擋住了投影視窗，請允許這個網站開彈出視窗後再按一次'); return }
    win.focus()
    setProjectMode(mode)
    setProjectorWin(win)
  }
  const kmapRef = useRef(kmap)
  kmapRef.current = kmap
  const barRef = useRef(null)

  const statTime = `${pad(Math.floor(totalSeconds / 60))}:${pad(totalSeconds % 60)}`
  const playing = phase === 'playing'
  const countingDown = phase === 'playing' || phase === 'scoring'
  const ticking = !isPaused && countingDown
  const lowTime = playing && totalSeconds > 0 && totalSeconds <= 120
  const criticalTime = playing && totalSeconds > 0 && totalSeconds <= 10
  const ended = !playing // 不在「進行中」就不再產生即時動態、不能加時或推送提示
  const now = Date.now()
  const covByTeam = Object.fromEntries(TEAMS.map((team) => [team.name, teamCoverage(kmap, team.name.slice(0, 1))]))
  const leadingCov = Math.max(...Object.values(covByTeam))
  const emptyDims = kmap.filter((node) => node.teams.length === 0)
  const unseenFeed = tab === 'feed' ? 0 : events.filter((event) => event.live && event.at > feedSeen).length

  // 即時模式：每次拿到後端資料就把階段、暫停、倒數對齊後端
  useEffect(() => {
    const c = monitor.data?.competition
    if (!live || !c) return
    setPhase(c.status === 'waiting' ? 'ready' : c.status === 'ended' ? 'finished' : 'playing')
    setRound(Math.max(1, c.currentStage))
    setIsPaused(c.status === 'paused')
    setCompletedRounds(c.status === 'ended' ? [1, 2].slice(0, Math.max(1, c.currentStage)) : c.currentStage === 2 ? [1] : [])
    const left = secondsLeft(c, monitor.receivedAt)
    setTotalSeconds(left ?? c.stageMinutes * 60)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monitor.data, monitor.receivedAt])

  useEffect(() => {
    if (!ticking) return undefined
    const timer = window.setInterval(() => {
      setTotalSeconds((remaining) => Math.max(0, remaining - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [ticking, totalSeconds])

  // 倒數到 0 時進入下一個階段：進行中 → 評分 → 這回合結束（或全部結束）
  useEffect(() => {
    if (live) return // 即時模式：時間到不會自己換階段，由老師按「開放解方」或「結束整場」
    if (isPaused || totalSeconds > 0) return
    if (phase === 'playing') {
      setPhase('scoring')
      setTotalSeconds(SCORING_SECONDS)
      pushEvent({ team: '全班', kind: 'hint', text: `第 ${round} 回合時間到，評分 AI 開始評分` })
    } else if (phase === 'scoring') {
      setCompletedRounds((list) => (list.includes(round) ? list : [...list, round]))
      setPhase(round < rounds ? 'between' : 'finished')
      setSuggestStatus((map) => ({ ...map, [round]: 'generating' }))
      // 評分一結束就打開建議視窗，先顯示「產生中」，產生好之後內容直接出現在同一個視窗
      setSuggestRound(round)
      setTab('suggest')
      pushEvent({ team: '全班', kind: 'hint', text: `第 ${round} 回合 AI 評分完成，正在產生改善建議` })
      playSuccess()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalSeconds, phase, isPaused])

  // 改善建議產生完成（示意：產生中幾秒後完成），完成就自動跳出建議視窗；老師已經開始下一回合也照樣可以看
  useEffect(() => {
    const generating = Object.keys(suggestStatus).filter((r) => suggestStatus[r] === 'generating').map(Number)
    if (generating.length === 0) return undefined
    const timers = generating.map((r) => window.setTimeout(() => {
      setSuggestStatus((map) => ({ ...map, [r]: 'ready' }))
      pushEvent({ team: '全班', kind: 'hint', text: `第 ${r} 回合改善建議已產生` })
      setSuggestRound(r)
      setTab('suggest')
      playSuccess()
    }, SUGGEST_MS))
    return () => timers.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestStatus])

  // 進度存起來，從隊伍詳情回來時接著看
  useEffect(() => {
    ARENA_CACHE.set(config.code, { round, phase, completedRounds, isPaused, totalSeconds, suggestStatus })
  }, [config.code, round, phase, completedRounds, isPaused, totalSeconds, suggestStatus])

  useEffect(() => {
    if (live || isPaused || ended) return undefined // 即時模式不產生假的即時動態
    const timer = window.setInterval(() => {
      const pick = LIVE_EVENT_POOL[Math.floor(Math.random() * LIVE_EVENT_POOL.length)]
      applyLiveEvent(pick)
    }, 9000)
    return () => window.clearInterval(timer)
  }, [isPaused, ended])

  useEffect(() => {
    if (tab === 'feed') setFeedSeen(Date.now())
  }, [tab, events])

  useEffect(() => {
    if (!popover) return undefined
    function onDown(e) {
      if (barRef.current && !barRef.current.contains(e.target)) setPopover(null)
    }
    function onKey(e) {
      if (e.key === 'Escape') setPopover(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [popover])

  // 「需要你注意」小視窗：點視窗外面或按 Esc 關閉
  useEffect(() => {
    if (!alertsOpen) return undefined
    function onDown(e) {
      if (alertsRef.current && !alertsRef.current.contains(e.target)) setAlertsOpen(false)
    }
    function onKey(e) {
      if (e.key === 'Escape') setAlertsOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [alertsOpen])

  // 老師按「開始競賽」（第 1 回合）：學生從這時候起才能作答，同時開始倒數
  // 接後端的競賽（有 competitionId）先呼叫 start（docs/api-teacher-competition.md 3.4），成功才切畫面，
  // 再通知 TeacherApp 把這場的狀態改成 running，首頁卡片的標籤就會從「未開始」變「進行中」
  const [starting, setStarting] = useState(false)
  async function startCompetition() {
    if (starting) return
    if (config.competitionId) {
      setStarting(true)
      try {
        await controlCompetition(config.competitionId, 'start')
      } catch (err) {
        onToast(err.message || '開始競賽失敗，請再試一次')
        return
      } finally {
        setStarting(false)
      }
      onStatusChange?.(config.competitionId, 'running')
      monitor.refresh()
    }
    setPhase('playing')
    pushEvent({ team: '全班', kind: 'hint', text: `競賽開始：學生開始作答，第 1 回合開始倒數（${statTime}）` })
    playSuccess()
  }

  // 即時模式的控制按鈕：呼叫後端，成功後馬上同步一次
  const [controlling, setControlling] = useState(false)
  async function liveControl(action, { minutes, message, status } = {}) {
    if (controlling) return false
    setControlling(true)
    try {
      await controlCompetition(config.competitionId, action, minutes)
      if (status) onStatusChange?.(config.competitionId, status)
      if (message) onToast(message)
      playSuccess()
      monitor.refresh()
      return true
    } catch (err) {
      onToast(err.message || '操作失敗，請再試一次')
      return false
    } finally {
      setControlling(false)
    }
  }

  // 即時模式：開放找解方，重新計時
  function openStageTwo() {
    if (!window.confirm('開放找解方？找原因就不能再作答了，倒數會重新開始。')) return
    liveControl('next-stage', { message: '已開放找解方', status: 'running' })
  }

  // 老師按「開始第 N 回合」：學生開始作答、同時開始倒數；每回合開始時學生的對話記憶清空，所以知識地圖、提醒也一起重來
  function startNextRound() {
    const next = round + 1
    setRound(next)
    setPhase('playing')
    setTotalSeconds(config.timeLimit * 60)
    setIsPaused(false)
    setKmap(KMAP_INITIAL.map((node) => ({ ...node, teams: [...node.teams], answers: { ...node.answers } })))
    setKmapFlash(null)
    setDismissed(new Set())
    pushEvent({ team: '全班', kind: 'hint', text: `第 ${next} 回合開始：學生開始作答、開始倒數，對話記憶已清空` })
    playSuccess()
  }

  // 提前結束「這一回合」（不是整場）：例如時間還沒到、但學生都已提交；直接進入評分
  function endRoundEarly() {
    if (!window.confirm(`確定要提前結束第 ${round} 回合嗎？會直接進入評分。`)) return
    setIsPaused(false)
    setTotalSeconds(0)
    pushEvent({ team: '全班', kind: 'hint', text: `老師提前結束第 ${round} 回合` })
  }

  // 結束整場：提早結束時，排名只計已完成評分的回合（docs/scoring-design.md 七），把這個數字交給結果頁
  async function endCompetition() {
    if (live) {
      if (phase !== 'finished' && !window.confirm('結束整場競賽？學生端會跳到結果頁，之後不能再作答。')) return
      if (phase !== 'finished' && !(await liveControl('end', { status: 'ended' }))) return
      ARENA_CACHE.delete(config.code)
      onEnd({ scoredRounds: 0 })
      return
    }
    if (phase !== 'finished') {
      const done = completedRounds.length
      const message = done === 0
        ? '目前還沒有完成評分的回合，提早結束後沒有分數可以排名。確定要結束整場嗎？'
        : `提早結束整場：排名只計已完成評分的 ${done} 個回合（第 ${completedRounds.join('、')} 回合），進行中、還沒評分的回合不計入。確定要結束嗎？`
      if (!window.confirm(message)) return
    }
    ARENA_CACHE.delete(config.code)
    onEnd({ scoredRounds: completedRounds.length })
  }

  // 把建議的提示條加進待送清單（預設送全班，老師可以改成多個隊伍）；text 空白就是新增一則空的
  function addHintDraft(text = '') {
    setHintDrafts((list) => [...list, { id: Date.now() + Math.random(), text, targets: ['all'] }])
    playToggle()
  }

  function updateHintDraft(id, patch) {
    setHintDrafts((list) => list.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }

  // 選「全班」會清掉個別隊伍；選隊伍會取消「全班」；隊伍可以多選
  function toggleHintTarget(id, key) {
    setHintDrafts((list) => list.map((d) => {
      if (d.id !== id) return d
      if (key === 'all') return { ...d, targets: d.targets.includes('all') ? [] : ['all'] }
      const teams = d.targets.filter((t) => t !== 'all')
      return { ...d, targets: teams.includes(key) ? teams.filter((t) => t !== key) : [...teams, key] }
    }))
  }

  const draftReady = (d) => d.text.trim() !== '' && d.targets.length > 0
  const targetLabel = (targets) => (targets.includes('all') ? '全班' : targets.map((t) => `${t} 隊`).join('、'))

  // 送出一則或多則：每一則各自送給它選的隊伍
  function sendHintDrafts(ids) {
    const sending = hintDrafts.filter((d) => ids.includes(d.id) && draftReady(d))
    if (sending.length === 0) return
    sending.forEach((d) => {
      const names = d.targets.includes('all') ? TEAMS.map((team) => team.name) : d.targets.map((t) => `${t} 隊`)
      setHintedTeams((set) => new Set([...set, ...names]))
      pushEvent({ team: targetLabel(d.targets), kind: 'hint', text: `已推送提示條：${d.text.trim()}` })
    })
    onToast(sending.length === 1 ? sending[0].text.trim() : `已送出 ${sending.length} 則提示條`)
    playSuccess()
    setHintDrafts((list) => list.filter((d) => !sending.some((x) => x.id === d.id)))
  }

  const readyRounds = Object.keys(suggestStatus).filter((r) => suggestStatus[r] === 'ready').map(Number).sort((a, b) => a - b)
  const latestReady = readyRounds[readyRounds.length - 1]
  const generatingNow = Object.values(suggestStatus).includes('generating')
  const canSendHint = playing && !isPaused
  const sendBlockedReason = isPaused ? '暫停中不能送出提示條。' : phase === 'finished' ? '所有回合都結束了，提示條不會再送出。' : '學生作答中才能送出；寫好的會留在清單，下一回合開始後再送。'

  function openSuggestion(r) {
    setSuggestRound(r)
    setTab('suggest')
  }

  function applyLiveEvent(pick) {
    if (!pick.dim) {
      pushEvent({ ...pick, live: true })
      return
    }
    const letter = pick.team.slice(0, 1)
    const node = kmapRef.current.find((item) => item.dim === pick.dim)
    if (node && node.teams.includes(letter)) {
      pushEvent({ team: pick.team, kind: 'redundant', text: `「${pick.dim}」已談到過`, live: true })
      return
    }
    const answer = { who: pick.who, text: pick.answer }
    setKmap((list) => (node
      ? list.map((item) => (item.dim === pick.dim ? { ...item, teams: [...item.teams, letter], answers: { ...item.answers, [letter]: answer } } : item))
      : [...list, { dim: pick.dim, teams: [letter], origin: 'team', answers: { [letter]: answer } }]))
    setKmapFlash({ dim: pick.dim, team: letter, at: Date.now() })
    // 只是知識地圖長出新分支，不代表加分；加分要等回合結束由評分 AI 確認
    pushEvent({ team: pick.team, kind: 'newDim', text: node ? `談到「${pick.dim}」` : `可能的新面向「${pick.dim}」`, live: true })
  }

  function pushEvent(event) {
    setEvents((list) => [{ ...event, id: Date.now() + Math.random(), at: Date.now() }, ...list].slice(0, 40))
  }

  function broadcastCard(card) {
    setHintedTeams(new Set(TEAMS.map((team) => team.name)))
    pushEvent({ team: '全班', kind: 'hint', text: `已推送「${card.title}」給全部隊伍` })
    onToast(card.text)
    playSuccess()
    setPopover(null)
  }

  function togglePause() {
    if (live) {
      liveControl(isPaused ? 'resume' : 'pause', { message: isPaused ? '競賽已恢復' : '競賽已暫停', status: isPaused ? 'running' : 'paused' })
      setPopover(null)
      return
    }
    setIsPaused((value) => !value)
    setPopover(null)
    playToggle()
  }

  function addTime(mins) {
    if (live) {
      liveControl('extend', { minutes: mins, message: `教師已為全班加時 ${mins} 分鐘` })
      return
    }
    setTotalSeconds((remaining) => remaining + mins * 60)
    onToast(`教師已為全班加時 ${mins} 分鐘，把握機會補齊還沒探索的面向。`)
    playSuccess()
  }

  function copyCode() {
    copyText(config.code)
    setCodeCopied(true)
    window.setTimeout(() => setCodeCopied(false), 1600)
  }

  function togglePopover(name) {
    setPopover((current) => (current === name ? null : name))
  }

  function dismiss(key) {
    setDismissed((set) => new Set(set).add(key))
  }

  const alerts = []
  if (live) {
    const ungrouped = monitor.data?.ungrouped ?? []
    if (ungrouped.length > 0) alerts.push({ key: `ungrouped-${ungrouped.length}`, tone: 'amber', title: `${ungrouped.length} 位學生還沒選組`, desc: ungrouped.map((s) => s.name).join('、') })
  } else TEAMS.forEach((team) => {
    if (team.stalled) alerts.push({ key: `stall-${team.name}`, tone: 'amber', title: `${team.name} 停滯中`, desc: team.flags[0]?.t, action: { label: '發提示', run: () => onOpenTeam(team.name) } })
  })
  if (!live) emptyDims.forEach((dim) => {
    alerts.push({ key: `gap-${dim.dim}`, tone: 'blue', title: `「${dim.dim}」尚無隊伍涵蓋`, desc: '全班目前的空白面向', action: { label: '推送空白區域卡', resolve: true, run: () => broadcastCard(CARD_BY_KEY.blank) } })
  })
  const visibleAlerts = alerts.filter((alert) => !dismissed.has(alert.key))

  function runAlert(alert) {
    alert.action.run()
    if (alert.action.resolve) dismiss(alert.key)
  }

  const projectorEl = projectorWin && (
    <ProjectorWindow win={projectorWin} title={`${PROJECT_TITLES[projectMode] ?? '投影'}｜${config.caseName}`} onClose={() => setProjectorWin(null)}>
      <ProjectorView mode={projectMode} title={config.caseName} caseData={config.caseData} note={config.note} kmap={kmap} win={projectorWin} code={config.code} monitor={live ? monitor.data : null} />
    </ProjectorWindow>
  )

  const fabEl = createPortal(
    <div className="arena-fab-wrap" ref={alertsRef}>
      {alertsOpen && (
        <div className="arena-fab-panel" role="dialog" aria-label="需要你注意">
          <div className="arena-fab-head">
            <div>
              <h3>需要你注意</h3>
              <p>只列出需要老師介入的狀況</p>
            </div>
            <button type="button" className="arena-fab-close" aria-label="關閉" onClick={() => setAlertsOpen(false)}>×</button>
          </div>
          {visibleAlerts.length === 0 ? (
            <div className="arena-fab-empty">✓ 目前一切順利</div>
          ) : (
            <ul className="arena-attention-list">
              {visibleAlerts.map((alert) => (
                <li className={`arena-attention-item ${alert.tone}`} key={alert.key}>
                  <div className="arena-attention-body">
                    <b>{alert.title}</b>
                    {alert.desc && <span>{alert.desc}</span>}
                    {alert.action && (
                      <button type="button" className="arena-attention-action" onClick={() => runAlert(alert)} disabled={isPaused && alert.action.resolve}>{alert.action.label} →</button>
                    )}
                  </div>
                  <button type="button" className="arena-attention-dismiss" aria-label="先不處理" onClick={() => dismiss(alert.key)}>×</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <button
        type="button"
        className={`arena-fab${visibleAlerts.length === 0 ? ' calm' : ''}${alertsOpen ? ' open' : ''}`}
        aria-expanded={alertsOpen}
        aria-label={visibleAlerts.length === 0 ? '需要你注意：目前一切順利' : `需要你注意：${visibleAlerts.length} 件`}
        onClick={() => setAlertsOpen((v) => !v)}
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {visibleAlerts.length === 0
            ? <path d="M5 12.5l4.5 4.5L19 7.5" />
            : (<><path d="M6 10.5a6 6 0 0 1 12 0v3.3l1.6 2.7H4.4L6 13.8z" /><path d="M9.5 19a2.5 2.5 0 0 0 5 0" /></>)}
        </svg>
        {visibleAlerts.length > 0 && <span className="arena-fab-count">{visibleAlerts.length}</span>}
      </button>
    </div>,
    document.body,
  )

  /*
    即時模式（接後端的競賽）的新版面（2026-12-09）：三個區塊、一個畫面放得下，不用捲動。
    1. 題目名稱和倒數放在全站上方列；加時收在倒數旁的選單。
    2. 監控台工具列：左邊返回，右邊把投影內容收進一個選單，再放代碼複製、階段控制和結束競賽。
       「推播提示」2026-12-09 移到各組狀況標題列（人數旁邊）。
    3. 左邊「題目」：可以收合成一條窄邊（components/MonitorQuestion.jsx），附件也放這裡。
    4. 右邊「各組狀況」：原本的「各組平均 4D 能力」和「各組即時狀況」合成一塊（components/LiveGroupsBoard.jsx）。
    示範用的回合制（沒有 competitionId）還是用下面原本的版面。
  */
  if (live) {
    return (
      <div className="arena-screen mon-live">
        <header className="mon-bar" ref={barRef}>
          <div className="mon-bar-left">
            <button type="button" className="mon-back" onClick={onBack}>{backLabel ?? '← 返回'}</button>
          </div>

          <div className="mon-actions">
            {/* 2026-12-23 單排：投影按鈕＋代碼在左、恢復＋結束並評分在最右邊 */}
            <div className="mon-actions-sub">
              <div className="arena-popover-wrap mon-projector-wrap">
                <button type="button" className={`mon-sub-btn${projectorWin && !projectorWin.closed ? ' on' : ''}`} onClick={() => togglePopover('projector')} aria-expanded={popover === 'projector'}>
                  {projectorWin && !projectorWin.closed ? `投影中：${PROJECT_TITLES[projectMode]} ▾` : '投影 ▾'}
                </button>
                {popover === 'projector' && (
                  <div className="arena-popover mon-projector-menu" role="group" aria-label="選擇投影內容">
                    {[['question', '題目'], ['answers', '全班答案'], ['code', '加入代碼']].map(([mode, label]) => {
                      const active = projectorWin && !projectorWin.closed && projectMode === mode
                      return (
                        <button key={mode} type="button" className={`mon-projector-option${active ? ' on' : ''}`} aria-pressed={Boolean(active)} onClick={() => { toggleProjector(mode); setPopover(null) }}>
                          {label}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
              {/* 代碼：點一下就複製 */}
              <button type="button" className={`mon-sub-btn mon-code-btn${codeCopied ? ' copied' : ''}`} onClick={copyCode} title="點一下複製學生加入代碼">
                {codeCopied ? '✓ 已複製' : <>代碼 <b className="mono">{config.code}</b></>}
              </button>
            </div>
            <div className="mon-actions-main">
              {phase === 'ready' ? (
                <button className="hint-btn sm arena-pause start" disabled={starting} onClick={startCompetition}>
                  <span className="btn-ic"><IconPlay size={13} /></span>開始競賽
                </button>
              ) : (
                <button className={`hint-btn sm arena-pause${isPaused ? ' resumed' : ''}`} disabled={!playing || controlling} onClick={togglePause}>
                  <span className="btn-ic">{isPaused ? <IconPlay size={13} /> : <IconPause size={13} />}</span>{isPaused ? '恢復' : '暫停'}
                </button>
              )}
              {round === 1 && playing && (
                <button type="button" className="arena-tool-btn" disabled={controlling} onClick={openStageTwo} title="結束找原因，開放找解方，倒數重新開始">開放找解方</button>
              )}
              <button className="hint-btn sm mon-end-btn" disabled={controlling} onClick={endCompetition} title="提前結束整場競賽，直接前往評分">結束並評分 →</button>
            </div>
          </div>
        </header>

        {/* 題目名稱、倒數放在最上面的選單列（2026-12-23，跟學生端賽場一樣），找不到空位時就不顯示 */}
        {navStatusSlot && createPortal(
          <div className="mon-title">
            <span className="arena-live-dot" aria-hidden="true" />
            <h2 title={config.caseName}>{config.caseName}</h2>
          </div>,
          navStatusSlot,
        )}
        {navActionsSlot && createPortal(
          <div className={`mon-clock${lowTime ? ' low-time' : ''}${criticalTime ? ' critical-time' : ''}${isPaused ? ' paused' : ''}`}>
          {/* 倒數（2026-12-23 改成跟學生端一樣）：時間和加時選項集中放在一起；暫停時左邊多一個閃爍的暫停圖示 */}
              <div className="mon-timer" role="timer" aria-label={phase === 'playing' ? (isPaused ? '已暫停，本階段剩餘時間' : '本階段剩餘時間') : CLOCK_LABEL[phase]}>
                {isPaused && <span className="mon-timer-paused" title="競賽已暫停"><IconPause size={22} /></span>}
                <strong>{phase === 'finished' ? '— —' : statTime}</strong>
              </div>
              <details className="mon-add" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false }} onKeyDown={(event) => { if (event.key === 'Escape') event.currentTarget.open = false }}>
                <summary aria-label="加時選項">+ 加時</summary>
                <div className="mon-add-menu" role="group" aria-label="選擇加時長度">
                  <button type="button" title="全班加時 1 分鐘" disabled={!playing || controlling} onClick={(event) => { event.currentTarget.closest('details').open = false; addTime(1) }}>加 1 分鐘</button>
                  <button type="button" title="全班加時 5 分鐘" disabled={!playing || controlling} onClick={(event) => { event.currentTarget.closest('details').open = false; addTime(5) }}>加 5 分鐘</button>
                </div>
              </details>
            </div>,
          navActionsSlot,
        )}

        {/* 2026-12-23 拿掉「競賽已暫停」提示列：倒數旁邊已經有紅色暫停圖示、按鈕也變成「恢復」 */}
        {playing && !isPaused && totalSeconds === 0 && (
          <div className="mon-alert next" role="status">本階段時間到了。{round === 1 ? '按「開放找解方」進入下一階段，或' : '可以'}按「結束並評分」。（時間到學生還是可以作答，要停下來請按暫停）</div>
        )}

        <div className="mon-body">
          <MonitorQuestion caseData={config.caseData} note={config.note} attachments={config.attachments} basicAnswers={monitor.data?.basicAnswers} currentStage={monitor.data?.competition?.currentStage} />
          <LiveGroupsBoard monitor={monitor.data} fourd={fourd.data} error={monitor.error} onToast={onToast} competitionId={config.competitionId} groupCount={config.groupCount} />
        </div>

        {/* 右下角「需要你注意」在即時模式只會提醒「還沒選組」，各組狀況標題列已經有同樣的提示，所以新版面不放，空間留給各組卡片 */}
        {projectorEl}
      </div>
    )
  }

  return (
    <div className="arena-screen has-fab">
      <button className="hint-btn ghost sm arena-back" onClick={onBack}>{backLabel ?? '← 返回課程'}</button>
      <section className="arena-console" aria-label="教師即時競賽監控台">
        <div className="arena-bar" ref={barRef}>
          <div className="arena-bar-title">
            <div className="arena-eyebrow"><span className="arena-live-dot" /> 即時</div>
            <h2>{config.caseName}</h2>
            <div className="arena-context-line">{live
              ? `2 個階段（原因、解方）・每階段 ${config.timeLimit} 分鐘・${config.groupCount} 組`
              : `共 ${rounds} 回合・每回合 ${config.timeLimit} 分鐘${config.groupCount ? `・${config.groupCount} 組` : ''}${config.groupCap ? `・每組上限 ${config.groupCap} 人` : ''}`}</div>
            <ol className="arena-rounds" aria-label="回合進度">
              {Array.from({ length: rounds }, (_, i) => i + 1).map((n) => {
                const done = completedRounds.includes(n)
                const current = n === round && phase !== 'finished' && !done
                return (
                  <li key={n} className={done ? 'done' : current ? 'current' : ''}>
                    <b>{live ? (n === 1 ? '找原因' : '找解方') : `回合 ${n}`}</b>
                    <span>{done ? '✓ 已完成' : current ? PHASE_LABEL[phase] : '尚未開始'}</span>
                  </li>
                )
              })}
            </ol>
          </div>

          <div className={`arena-clock${lowTime ? ' low-time' : ''}${criticalTime ? ' critical-time' : ''}`}>
            <div className="arena-clock-copy">
              <span className="arena-clock-label">
                {live && phase === 'playing' ? '本階段剩餘' : CLOCK_LABEL[phase]}
                {playing && isPaused ? '（暫停）' : ''}
              </span>
              <strong className="arena-clock-value">{countingDown || phase === 'ready' ? statTime : '— —'}</strong>
            </div>
            <div className="arena-time-add">
              <button className="time-add-btn" title="全班加時 1 分鐘" disabled={!playing || controlling} onClick={() => addTime(1)}>+1</button>
              <button className="time-add-btn" title="全班加時 5 分鐘" disabled={!playing || controlling} onClick={() => addTime(5)}>+5</button>
            </div>
          </div>

          <div className="arena-bar-actions">
            {[['question', '投影題目'], ['answers', '投影全班答案']].map(([mode, label]) => {
              const on = projectorWin && projectMode === mode
              return (
                <button
                  key={mode}
                  type="button"
                  className={`arena-tool-btn arena-project-btn${on ? ' on' : ''}`}
                  onClick={() => toggleProjector(mode)}
                  aria-pressed={Boolean(on)}
                  title={on ? '再按一次結束投影' : projectorWin ? '投影視窗切換成這個內容' : '另開投影視窗（接投影機／外接螢幕時放到那個螢幕給全班看）'}
                >
                  {on ? `結束${label}` : label}
                </button>
              )
            })}
            <div className="arena-popover-wrap">
              <button type="button" className="arena-tool-btn" onClick={() => togglePopover('code')} aria-expanded={popover === 'code'}>分享代碼 ▾</button>
              {popover === 'code' && (
                <div className="arena-popover code-popover" role="dialog" aria-label="學生加入代碼">
                  <span>學生加入代碼</span>
                  <strong className="mono">{config.code}</strong>
                  <button type="button" className="arena-popover-copy" onClick={copyCode}>{codeCopied ? '✓ 已複製' : '複製代碼'}</button>
                </div>
              )}
            </div>
            <div className="arena-popover-wrap">
              <button type="button" className="arena-tool-btn" onClick={() => togglePopover('hints')} aria-expanded={popover === 'hints'} disabled={isPaused || !playing}>推送引導卡 ▾</button>
              {popover === 'hints' && (
                <div className="arena-popover hints-popover" role="dialog" aria-label="推送引導卡給全班">
                  <p>推送後學生會在右下角看到提示條，不會打斷輸入。</p>
                  {BROADCAST_CARDS.map((card) => (
                    <div className={`arena-broadcast-card tone-${card.key}`} key={card.key}>
                      <div className="arena-broadcast-title">{card.title}</div>
                      <p>{card.desc}</p>
                      <button type="button" className="arena-broadcast-btn" onClick={() => broadcastCard(card)}>推送全班</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* 開始／暫停是同一顆按鈕（2026-12-02）：
                等待開始 → 「開始競賽」；回合之間 → 「開始第 N 回合」；作答中 → 「暫停」／「恢復」；
                評分中、全部結束 → 停用的「暫停」 */}
            {phase === 'ready' || phase === 'between' ? (
              <button className="hint-btn arena-pause start" id="pauseBtn" disabled={starting} onClick={phase === 'ready' ? startCompetition : startNextRound}>
                <span className="btn-ic"><IconPlay size={14} /></span>{phase === 'ready' ? '開始競賽' : `開始第 ${round + 1} 回合`}
              </button>
            ) : (
              <button className={`hint-btn arena-pause${isPaused ? ' resumed' : ''}`} id="pauseBtn" disabled={!playing || controlling} onClick={togglePause}>
                <span className="btn-ic">{isPaused ? <IconPlay size={14} /> : <IconPause size={14} />}</span>{isPaused ? '恢復' : '暫停'}
              </button>
            )}
            {live ? (
              round === 1 && playing && (
                <button type="button" className="arena-tool-btn" disabled={controlling} onClick={openStageTwo} title="結束找原因，開放找解方，倒數重新開始">開放找解方</button>
              )
            ) : (
              <button type="button" className="arena-tool-btn" disabled={!playing} onClick={endRoundEarly} title="只結束這一回合，直接進入評分">結束第 {round} 回合</button>
            )}
            <button className="hint-btn end-comp-btn" disabled={controlling} onClick={endCompetition} title="提前結束整場競賽，直接前往評分">結束整場並評分 <span aria-hidden="true">→</span></button>
          </div>
        </div>

        {isPaused && (
          <div className="arena-alert paused-alert" role="status"><IconPause size={14} /> 競賽已暫停，學生端目前無法送出提示。</div>
        )}
        {live && playing && !isPaused && totalSeconds === 0 && (
          <div className="arena-alert phase-alert next" role="status">
            <span className="alert-text">本階段時間到了。{round === 1 ? '按上方的「開放找解方」進入下一階段，或' : '可以'}按「結束整場並評分」結束競賽。（時間到學生還是可以作答，要停下來請按暫停）</span>
          </div>
        )}
        {phase === 'scoring' && (
          <div className="arena-alert phase-alert" role="status"><span className="alert-text"><IconScoring /> 時間到，評分 AI 正在為第 {round} 回合評分…</span></div>
        )}
        {phase === 'between' && (
          <div className="arena-alert phase-alert next" role="status">
            <span className="alert-text">
              {suggestStatus[round] === 'generating' ? <i className="sg-spinner" aria-hidden="true" /> : <IconCheckCircle />} 第 {round} 回合結束，AI 評分完成。
              {suggestStatus[round] === 'generating' ? 'AI 正在產生本回合改善建議（不影響開始下一回合）…' : '先看本回合改善建議，準備好再按上方的「開始第 ' + (round + 1) + ' 回合」（學生的對話記憶會清空）。'}
            </span>
            {suggestStatus[round] === 'ready' && <button type="button" className="arena-tool-btn" onClick={() => openSuggestion(round)}>本回合改善建議</button>}
          </div>
        )}
        {phase === 'finished' && (
          <div className="arena-alert phase-alert next" role="status">
            <span className="alert-text">
              {suggestStatus[round] === 'generating' ? <i className="sg-spinner" aria-hidden="true" /> : <IconFlag />} 所有 {rounds} 回合都結束了，AI 評分完成。
              {suggestStatus[round] === 'generating' ? '整場 4D 總結產生中…' : '可以看整場 4D 總結，或前往評分。'}
            </span>
            {suggestStatus[round] === 'ready' && <button type="button" className="arena-tool-btn" onClick={() => openSuggestion(round)}>整場 4D 總結</button>}
            <button type="button" className="hint-btn sm" onClick={endCompetition}>前往評分 →</button>
          </div>
        )}

        {config.caseData && (
          <section className="arena-question" aria-label="本題題目">
            <div className="arena-question-head">
              <span className="arena-question-kicker">本題題目</span>
              {config.caseData.roles && <button type="button" className="arena-question-toggle" aria-expanded={questionMore} onClick={() => setQuestionMore((v) => !v)}>
                {questionMore ? '收起 ▲' : '看完整題目 ▼'}
              </button>}
            </div>
            <p className="arena-question-bg">{config.caseData.bg}</p>
            {config.caseData.task && <p className="arena-question-task"><span>目標</span>{config.caseData.task}</p>}
            {config.caseData.tension && <div className="arena-question-tension"><span>兩難</span>{config.caseData.tension}</div>}
            {config.note && <p className="arena-question-note"><b>老師補充</b>{config.note}</p>}
            {questionMore && config.caseData.roles && (
              <div className="arena-question-more">
                <div>
                  <h4>角色與立場</h4>
                  <ul>{config.caseData.roles.split('\n').map((line) => <li key={line}>{line}</li>)}</ul>
                </div>
              </div>
            )}
          </section>
        )}

        <div className="arena-dashboard">
          {/* 主畫面：各組平均 4D 能力（2026-12-03 再跟集體知識地圖對換回來，地圖移到下方「更多即時資訊」的卡片）；
              接後端的競賽在下面再放「各組即時狀況」（LiveGroupsPanel） */}
          <section className="arena-panel arena-fourd-main" aria-labelledby="fourd-main-heading">
            <div className="arena-section-heading">
              <div>
                <h3 id="fourd-main-heading">各組平均 4D 能力（即時）</h3>
                <p>組平均＝組員個人 4D 的平均（只算已經有分數的組員），每 5 秒更新；點一組看組員個人的 4D</p>
              </div>
            </div>
            <LiveFourD data={fourd.data} error={fourd.error} />
          </section>
          {live && <LiveGroupsPanel data={monitor.data} error={monitor.error} />}

        </div>

        {/* 接後端的競賽：這區三張卡片（即時動態、改善建議、知識地圖）都還是示範資料，先整區不顯示 */}
        {!live && (
        <section className="arena-more" aria-label="更多資訊">
          <div className="arena-more-title">更多即時資訊 <span>點選卡片開啟詳細內容</span></div>
          <div className="arena-more-grid">
            {!live && <button type="button" className={`arena-more-card tone-feed${unseenFeed > 0 ? ' alert' : ''}`} onClick={() => setTab('feed')}>
              <span className="arena-more-icon" aria-hidden="true">動態</span>
              <span className="arena-more-main">
                <b>即時動態</b>
                <small>{events[0] ? `${events[0].team}：${events[0].text}` : '目前沒有動態'}</small>
              </span>
              {unseenFeed > 0 && <i className="tab-dot new">{unseenFeed}</i>}
              <span className="arena-more-go" aria-hidden="true">查看 ↗</span>
            </button>}
            {!live && <button type="button" className={`arena-more-card tone-suggest${latestReady ? '' : ' empty'}`} onClick={() => latestReady && openSuggestion(latestReady)} disabled={!latestReady}>
              <span className="arena-more-icon" aria-hidden="true">
                {generatingNow ? <i className="sg-spinner" /> : (<>
                {/* 改善建議：燈泡 */}
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18h6" /><path d="M10 21h4" />
                  <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
                </svg>
                </>)}
              </span>
              <span className="arena-more-main">
                <b>改善建議</b>
                <small>{generatingNow ? '建議產生中…' : latestReady ? `第 ${latestReady} 回合的 4D 建議（只有你看得到）` : '每回合評分完成後產生'}</small>
              </span>
              {latestReady && <span className="arena-more-go" aria-hidden="true">查看 ↗</span>}
            </button>}
            {!live && <button type="button" className={`arena-more-card tone-map${emptyDims.length > 0 ? ' alert' : ''}`} onClick={() => setTab('map')}>
              <span className="arena-more-icon" aria-hidden="true">地圖</span>
              <span className="arena-more-main">
                <b>集體知識地圖</b>
                <small>{kmap.length} 個面向，{emptyDims.length} 個尚無隊伍涵蓋</small>
              </span>
              {emptyDims.length > 0 && <i className="tab-dot warn">{emptyDims.length}</i>}
              <span className="arena-more-go" aria-hidden="true">查看 ↗</span>
            </button>}
          </div>
        </section>
        )}

        <Modal show={tab === 'feed'} onClose={() => setTab(null)} boxClassName="arena-modal" boxStyle={{ maxWidth: 560 }} labelledBy="feed-modal-title">
          <div className="modal-head" id="feed-modal-title">
            <div className="name">即時動態</div>
            <div className="arena-modal-sub">知識地圖的新面向、繳交與教師推送的紀錄（即時，不是正式評分）</div>
          </div>
          <ul className="arena-feed-list">
            {events.map((event) => (
              <li className={`arena-feed-item ${event.kind}`} key={event.id}>
                <span className="arena-feed-icon" aria-hidden="true">{EVENT_ICON[event.kind]}</span>
                <div><b>{event.team}</b><span>{event.text}</span></div>
                <time>{relativeTime(event.at, now)}</time>
              </li>
            ))}
          </ul>
        </Modal>

        <Modal show={tab === 'suggest' && suggestRound !== null} onClose={() => setTab(null)} boxClassName="arena-modal" boxStyle={{ maxWidth: 820 }} labelledBy="suggest-modal-title">
          {suggestRound !== null && (
            <>
              <div className="modal-head" id="suggest-modal-title">
                <div className="name">{suggestRound >= rounds ? '整場 4D 總結' : `第 ${suggestRound} 回合改善建議`}</div>
                <div className="arena-modal-sub">評分 AI 依這回合全班的評分結果整理，以學生使用 4D 的狀況為主</div>
              </div>
              {readyRounds.length > 1 && (
                <div className="rs-round-switch" role="tablist" aria-label="選擇回合">
                  {readyRounds.map((r) => (
                    <button type="button" role="tab" aria-selected={suggestRound === r} className={suggestRound === r ? 'on' : ''} key={r} onClick={() => setSuggestRound(r)}>第 {r} 回合</button>
                  ))}
                </div>
              )}
              {suggestStatus[suggestRound] !== 'ready' ? (
                <div className="sg-loading" role="status">
                  <i className="sg-spinner lg" aria-hidden="true" />
                  <b>AI 正在產生{suggestRound >= rounds ? '整場 4D 總結' : `第 ${suggestRound} 回合改善建議`}…</b>
                  <span>評分 AI 正在整理全班這回合的 4D 狀況，產生好之後會直接顯示在這裡。{suggestRound < rounds ? '產生中也可以先關掉視窗、開始下一回合，之後再到「改善建議」卡片看。' : ''}</span>
                </div>
              ) : (<>
              <RoundSuggestion suggestion={roundSuggestion(suggestRound, rounds)} onUseHint={addHintDraft} addedHints={hintDrafts.map((d) => d.text)} />
              {suggestRound < rounds && (
                <div className="sg-compose">
                  <div className="sg-compose-head">
                    <b>提示條待送清單<small>可以放很多則，每一則各自選要送給全班或哪幾隊</small></b>
                    <button type="button" className="sg-add-btn" onClick={() => addHintDraft()}>＋ 新增一則</button>
                  </div>
                  {hintDrafts.length === 0 ? (
                    <p className="sg-empty">按上面的「帶入提示條」，或「＋ 新增一則」自己寫。</p>
                  ) : (
                    <ol className="sg-drafts">
                      {hintDrafts.map((d, idx) => (
                        <li key={d.id}>
                          <div className="sg-draft-top">
                            <span className="sg-draft-no">{idx + 1}</span>
                            <textarea value={d.text} aria-label={`第 ${idx + 1} 則提示條`} placeholder="輸入提示條文字……" onChange={(e) => updateHintDraft(d.id, { text: e.target.value })} />
                            <button type="button" className="sg-draft-remove" aria-label={`刪掉第 ${idx + 1} 則`} onClick={() => setHintDrafts((list) => list.filter((x) => x.id !== d.id))}>×</button>
                          </div>
                          <div className="sg-draft-bottom">
                            <div className="sg-targets" role="group" aria-label="送給誰（可以多選）">
                              <button type="button" className={d.targets.includes('all') ? 'on' : ''} aria-pressed={d.targets.includes('all')} onClick={() => toggleHintTarget(d.id, 'all')}>全班</button>
                              {TEAMS.map((team) => {
                                const key = team.name.slice(0, 1)
                                return <button type="button" key={key} className={d.targets.includes(key) ? 'on' : ''} aria-pressed={d.targets.includes(key)} style={{ '--team-color': team.dot }} onClick={() => toggleHintTarget(d.id, key)}>{team.name}</button>
                              })}
                            </div>
                            <button type="button" className="sg-send-one" disabled={!canSendHint || !draftReady(d)} title={canSendHint ? '' : sendBlockedReason} onClick={() => sendHintDrafts([d.id])}>{canSendHint ? '送出這則' : '作答中才能送出'}</button>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                  <div className="sg-compose-row">
                    <span>
                      {hintDrafts.some((d) => !draftReady(d)) ? '有提示條還沒寫文字或還沒選隊伍，那幾則不會送出。' : ''}
                      {canSendHint ? '' : sendBlockedReason}
                    </span>
                    <button type="button" className="hint-btn sm" disabled={!canSendHint || !hintDrafts.some(draftReady)} onClick={() => sendHintDrafts(hintDrafts.map((d) => d.id))}>
                      全部送出（{hintDrafts.filter(draftReady).length} 則）
                    </button>
                  </div>
                </div>
              )}
              </>)}
            </>
          )}
        </Modal>

        <Modal show={tab === 'map'} onClose={() => setTab(null)} boxClassName="arena-modal" boxStyle={{ maxWidth: 1120 }} labelledBy="map-modal-title">
          <div className="modal-head" id="map-modal-title">
            <div className="name">集體知識地圖</div>
            <div className="arena-modal-sub">面向偵測 AI 每隊每 1～2 分鐘更新一次，只看「有沒有談到」，不是正式評分；學生端也看得到這張地圖</div>
          </div>
          <KnowledgeMap topic={config.caseName} nodes={kmap} flash={kmapFlash} />
        </Modal>
      </section>

      {projectorEl}

      {fabEl}
    </div>
  )
}
