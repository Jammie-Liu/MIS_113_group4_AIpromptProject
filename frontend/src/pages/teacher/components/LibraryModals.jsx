import { useEffect, useRef, useState } from 'react'
import Modal from './Modal.jsx'
import { Spinner } from './CuteLoader.jsx'
import AttachmentPicker from './AttachmentPicker.jsx'
import { GROUP_COUNT, PRESET_TAG_GROUPS, PRESET_TAGS, STU_NUM, STAGE_MINUTES, VERSION_LABELS, averageScore, formatTime, parseTags } from '../library.js'
import { getIssue, getIssueVersions, getLabels, regenerateBasicAnswers } from '../../../api/teacher.js'
import { toVersion } from '../apiAdapters.js'

function VisibilityChips({ value, onChange }) {
  return (
    <div className="cf-chips" role="radiogroup" aria-label="是否公開">
      <button type="button" role="radio" aria-checked={value === 'public'} className={value === 'public' ? 'on' : ''} onClick={() => onChange('public')}>公開</button>
      <button type="button" role="radio" aria-checked={value === 'private'} className={value === 'private' ? 'on' : ''} onClick={() => onChange('private')}>私人</button>
    </div>
  )
}

/*
  建立／編輯題庫：標題（topic）、內容描述（content）、標籤、是否公開。
  editing 是別人的題庫時，存檔會另存成「我的改編版本」，不會改到原本那份（規則見 library.js saveBank）。

  標籤（2026-12-02；2026-12-09 改成選填）：可以不選，最多 10 個，每個最多 20 字（後端 docs/api-teacher-competition.md 2.3 的限制，後端本來就允許不給標籤）。
  不讓老師直接打字，先從標籤庫點選，可以選好幾個：
  - 主題：預設標籤（library.js PRESET_TAG_GROUPS）
  - 自訂：老師們之前用「其他」新增過的標籤（後端 GET /teacher/labels：自己的題庫＋公開題庫上用過的標籤，扣掉預設的）
  標籤庫裡沒有的，點「其他」才會出現輸入框，自己打（逗號或空白隔開）；存檔後後端會自動把新標籤加進標籤庫，
  下次新增題庫就出現在「自訂」，首頁的「標籤分類」也會因為這份題庫有這個標籤而列出它。
  編輯舊題庫時，題庫原本的標籤都會變成已選的按鈕（不在清單裡的也一起放進「自訂」）。
*/
const TAG_LIMITS = { max: 10, maxLength: 20 }

function emptyBankForm() {
  return { topic: '', content: '', picked: [], otherOn: false, otherText: '', visibility: 'public' }
}

function TagPicker({ form, setForm, library, error }) {
  // 自訂＝標籤庫裡的＋這份題庫原本就有的，扣掉預設主題標籤
  const custom = [...new Set([...library, ...form.picked])].filter((t) => !PRESET_TAGS.includes(t)).sort((x, y) => x.localeCompare(y, 'zh-Hant'))
  const groups = [...PRESET_TAG_GROUPS, ...(custom.length ? [{ name: '自訂', tags: custom }] : [])]

  function toggle(t) {
    setForm((f) => ({ ...f, picked: f.picked.includes(t) ? f.picked.filter((x) => x !== t) : [...f.picked, t] }))
  }
  return (
    <div className="lib-tag-picker">
      {groups.map((g) => (
        <div key={g.name} className="lib-tag-group" role="group" aria-label={`${g.name}標籤`}>
          <span className="lib-tag-group-name">{g.name}</span>
          <div className="lib-tag-options">
            {g.tags.map((t) => (
              <button key={t} type="button" aria-pressed={form.picked.includes(t)} className={form.picked.includes(t) ? 'on' : ''} onClick={() => toggle(t)}>#{t}</button>
            ))}
          </div>
        </div>
      ))}
      <div className="lib-tag-group">
        <span className="lib-tag-group-name" />
        <div className="lib-tag-options">
          <button type="button" aria-pressed={form.otherOn} aria-expanded={form.otherOn} className={`lib-tag-other${form.otherOn ? ' on' : ''}`} onClick={() => setForm((f) => ({ ...f, otherOn: !f.otherOn }))}>＋ 其他</button>
        </div>
      </div>
      {form.otherOn && (
        <input id="bfTags" type="text" maxLength={80} placeholder="自己輸入標籤，用逗號或空白隔開" value={form.otherText} autoFocus
          onChange={(e) => setForm((f) => ({ ...f, otherText: e.target.value }))} />
      )}
      {error}
    </div>
  )
}

// 點選的標籤＋「其他」打的標籤，去掉重複（「其他」沒打開時不算它的內容）
function collectTags(form) {
  return [...new Set([...form.picked, ...(form.otherOn ? parseTags(form.otherText) : [])])]
}

function tagError(tags) {
  if (tags.length > TAG_LIMITS.max) return `標籤最多 ${TAG_LIMITS.max} 個（目前 ${tags.length} 個）`
  const long = tags.find((t) => t.length > TAG_LIMITS.maxLength)
  if (long) return `「${long}」太長了，每個標籤最多 ${TAG_LIMITS.maxLength} 個字`
  return ''
}

export function BankFormModal({ show, editing, user, onClose, onSave }) {
  const [form, setForm] = useState(emptyBankForm)
  const [tried, setTried] = useState(false)
  // 標籤庫：每次打開視窗跟後端拿一次（別的老師剛新增的標籤也拿得到）；拿不到就只顯示預設標籤
  const [library, setLibrary] = useState([])
  // fromVersion：從自己題庫的某個舊版另存一份（VersionView）；存檔跟改編一樣是新的一份，原本那份不動
  const isOwnCopy = Boolean(editing?.fromVersion && editing.ownerId === user.id)
  const isFork = Boolean(editing && (editing.fromVersion || editing.ownerId !== user.id))

  useEffect(() => {
    if (!show) return undefined
    let alive = true
    getLabels().then((res) => { if (alive) setLibrary(res.labels ?? []) }).catch(() => {})
    return () => { alive = false }
  }, [show])

  useEffect(() => {
    if (!show) return
    setTried(false)
    setForm(editing
      ? { topic: isOwnCopy ? `${editing.topic}（舊版）` : isFork ? `${editing.topic}（改編）` : editing.topic, content: editing.content, picked: [...editing.tags], otherOn: false, otherText: '', visibility: isOwnCopy ? 'private' : isFork ? 'public' : editing.visibility }
      : emptyBankForm())
  }, [show, editing, isFork, isOwnCopy])

  const errors = {
    topic: !form.topic.trim() ? '請填標題' : '',
    content: !form.content.trim() ? '請填內容描述' : '',
    tags: tagError(collectTags(form)),
  }

  function submit(e) {
    e.preventDefault()
    setTried(true)
    if (errors.topic || errors.content || errors.tags) return
    onSave({ topic: form.topic.trim(), content: form.content.trim(), tags: collectTags(form), visibility: form.visibility })
  }

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  const showErr = (field) => (tried && errors[field] ? <small className="field-error">{errors[field]}</small> : null)
  const title = !editing ? '新增題庫' : isOwnCopy ? '用這一版另存一份題庫' : isFork ? '改編這份題庫' : '編輯題庫'

  return (
    <Modal show={show} onClose={onClose} labelledBy="bankFormTitle">
      <div className="modal-head" id="bankFormTitle">
        <div className="name">{title}</div>
        {/* 改編別人的題庫時留這段提醒：存檔不會改到原本那份，是規則不是說明文字 */}
        {isOwnCopy && (
          <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 6 }}>
            這是舊版的內容。存檔後會變成新的一份題庫，目前那份不會被改到；基本答案會一起複製過來。
          </div>
        )}
        {isFork && !isOwnCopy && (
          <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 6 }}>
            這份是 {editing.ownerName} 的題庫。存檔後會變成你自己的一份改編版本，原本那份不會被改到；基本答案會一起複製過來，之後可以再改。
          </div>
        )}
      </div>
      <form className="case-form course-form lib-bank-form" onSubmit={submit} style={{ marginTop: 16 }}>
        <label htmlFor="bfTopic">標題<span className="required-mark">＊</span></label>
        <div className="cf-field">
          <input id="bfTopic" type="text" maxLength={40} placeholder="例：外送平台派單爭議兩難" value={form.topic} onChange={set('topic')} />
          {showErr('topic')}
        </div>
        <label htmlFor="bfContent">內容描述<span className="required-mark">＊</span></label>
        <div className="cf-field">
          <textarea id="bfContent" maxLength={5000} rows={6} placeholder="議題背景、利害關係人、要學生處理的兩難" value={form.content} onChange={set('content')} />
          {showErr('content')}
        </div>
        <label>標籤</label>
        <div className="cf-field">
          <TagPicker form={form} setForm={setForm} library={library} error={showErr('tags')} />
        </div>
        <label>是否公開<span className="required-mark">＊</span></label>
        <VisibilityChips value={form.visibility} onChange={(v) => setForm((f) => ({ ...f, visibility: v }))} />
        <div className="lib-form-actions">
          <button type="button" className="hint-btn ghost sm" onClick={onClose}>取消</button>
          <button type="submit" className="hint-btn sm">{isOwnCopy ? '另存成新題庫' : isFork ? '另存為我的改編版本' : editing ? '儲存修改' : '建立題庫'}</button>
        </div>
      </form>
    </Modal>
  )
}

/*
  題庫詳細：內容、標籤、平均分數、版本紀錄。
  自己的題庫可以「編輯」；別人的公開題庫按「改編」會另存一份。兩種都能直接「用這份發起競賽」。
*/
/*
  基本答案（接後端）：打開題庫就去拿這份題目的詳情（docs/api-teacher-competition.md 2.2）。
  基本答案由 AI 在背景產生：baselineStatus 是 generating 時每 2 秒再問一次，好了就顯示。
*/
// 「產生中」超過這麼久還沒好，就當作可能卡住了，顯示「重新產生」按鈕（真的 AI 通常幾十秒內會好）
const BASELINE_STUCK_MS = 60 * 1000

/*
  2026-12-17：自己的題目，「重新產生」按鈕不再藏起來（之前「產生中」和「發起過競賽」時按鈕直接不見，老師不知道為什麼）：
  - 產生中超過一分鐘 → 顯示「可能卡住了。重新產生」
  - 發起過競賽 → 按鈕照樣顯示，按下去後端會回 409（ISSUE_IN_USE），用 toast 把後端的原因顯示出來
  後端目前不允許「產生中」或「發起過競賽」的題目重新產生（docs/api-teacher-competition.md 2.5），
  這兩種情況按了會看到後端的錯誤訊息；要真的能重新產生，需要競賽後端那邊調整，前端不用再改。
*/
function BasicAnswers({ bankId, mine, onToast, onStatus }) {
  const [detail, setDetail] = useState(null)
  const [error, setError] = useState('')
  // 這個視窗第一次看到「產生中」的時間；輪詢每 2 秒會 setDetail 重畫，畫面重畫時拿現在時間比一下就知道等多久了
  const waitingSinceRef = useRef(null)

  useEffect(() => {
    let stopped = false
    let timer = null
    setDetail(null)
    setError('')
    waitingSinceRef.current = null
    const load = async () => {
      try {
        const d = await getIssue(bankId)
        if (stopped) return
        setDetail(d)
        onStatus?.(bankId, d.baselineStatus) // 讓首頁的題庫清單也知道最新狀態（發起競賽要看）
        if (d.baselineStatus === 'generating') timer = setTimeout(load, 2000)
      } catch (err) {
        if (!stopped) setError(err.message || '讀取失敗')
      }
    }
    load()
    return () => { stopped = true; clearTimeout(timer) }
  }, [bankId])

  async function regenerate() {
    try {
      waitingSinceRef.current = null
      setDetail(await regenerateBasicAnswers(bankId))
      onStatus?.(bankId, 'generating')
      // 重新產生後也要一直問到好為止：重新觸發上面的 useEffect 太繞，直接用同一套輪詢
      const poll = async () => {
        const d = await getIssue(bankId)
        setDetail(d)
        onStatus?.(bankId, d.baselineStatus)
        if (d.baselineStatus === 'generating') setTimeout(poll, 2000)
      }
      setTimeout(poll, 2000)
    } catch (err) {
      onToast?.(err.message || '重新產生失敗')
    }
  }

  if (detail?.baselineStatus === 'generating') {
    if (waitingSinceRef.current === null) waitingSinceRef.current = Date.now()
  } else {
    waitingSinceRef.current = null
  }
  const waitingLong = waitingSinceRef.current !== null && Date.now() - waitingSinceRef.current > BASELINE_STUCK_MS

  if (error) return <section className="lib-basic"><h3>基本答案</h3><p className="lib-basic-note">{error}</p></section>
  if (!detail) return <section className="lib-basic"><h3>基本答案</h3><Spinner label="基本答案載入中" /></section>
  return (
    <section className="lib-basic" aria-label="基本答案">
      <h3>基本答案 <small>由 AI 產生</small></h3>
      {detail.baselineStatus === 'generating' && (
        <Spinner label="AI 正在產生基本答案（真的 AI 可能要幾十秒，好了會自動出現）" />
      )}
      {detail.baselineStatus === 'generating' && mine && waitingLong && (
        <p className="lib-basic-note">等超過一分鐘還沒好，可能卡住了。<button type="button" className="lib-link" onClick={regenerate}>重新產生</button></p>
      )}
      {detail.baselineStatus === 'failed' && (
        <p className="lib-basic-note">AI 產生失敗。{mine && <button type="button" className="lib-link" onClick={regenerate}>重新產生</button>}</p>
      )}
      {detail.baselineStatus === 'ready' && detail.stages.map((s) => (
        <div key={s.stage} className="lib-basic-stage">
          <b>{s.type}</b>
          {s.basicAnswers.length === 0 ? <p className="lib-basic-note">（沒有）</p> : (
            <ol>{s.basicAnswers.map((b) => <li key={b.basicAnswerId}>{b.content}</li>)}</ol>
          )}
        </div>
      ))}
      {detail.baselineStatus === 'ready' && mine && (
        <button type="button" className="lib-link" onClick={regenerate}>整組重新產生</button>
      )}
    </section>
  )
}

// 從自己的舊版另存的，後端也記成 fork，名稱要跟「從別人的題庫改編」分開
function versionLabel(v, bank, banks) {
  if (v.kind === 'fork-create' && banks.find((b) => b.id === bank.forkOf?.bankId)?.ownerId === v.editorId) return '從自己的舊版另存'
  return VERSION_LABELS[v.kind]
}

// 這一版的內容是不是跟題庫目前的內容一樣
function sameContent(v, bank) {
  const tags = (list) => [...list].sort().join('\n')
  return v.topic === bank.topic && v.content === bank.content && tags(v.tags) === tags(bank.tags)
}

// 版本紀錄（接後端 GET /teacher/issues/:id/versions，新的在前）：打開題庫、或筆數變了就重新拿
// 整筆都可以點，點了進到那一版的完整內容（VersionView）
function Versions({ bank, banks, user, onOpenVersion }) {
  const [versions, setVersions] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let stopped = false
    setVersions(null)
    setError('')
    getIssueVersions(bank.id)
      .then((r) => { if (!stopped) setVersions(r.versions.map(toVersion)) })
      .catch((err) => { if (!stopped) setError(err.message || '讀取失敗') })
    return () => { stopped = true }
  }, [bank.id, bank.versionCount])

  return (
    <section className="lib-versions" aria-label="版本紀錄">
      <h3>版本紀錄 <small>{versions?.length ?? bank.versionCount} 筆</small></h3>
      {error && <p className="lib-basic-note">{error}</p>}
      {!versions && !error && <Spinner label="版本紀錄載入中" />}
      {versions && (
        <ol>
          {versions.map((v) => (
            <li key={v.id}>
              <button type="button" className={`lib-version ${v.kind}`} onClick={() => onOpenVersion(v)}>
                <span className="lib-version-kind">{versionLabel(v, bank, banks)}</span>
                <span className="lib-version-who">{v.editorName}{v.editorId === user.id ? '（我）' : ''}</span>
                <span className="lib-version-at mono">{formatTime(v.at)}</span>
                <span className="lib-version-go" aria-hidden="true">→</span>
                <span className="lib-version-topic">{v.topic}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

/*
  某一版：版面和按鈕跟點開一份題庫一樣（標題、內容、標籤、基本答案、編輯、發起競賽）。
  - base：這一版屬於哪份題庫。「別人改編後公開」的是對方那份，其他的就是目前這份
  - 內容跟 base 目前的一樣：按鈕直接用 base
  - 是舊內容：競賽一定是用題庫「目前」的內容，所以編輯、發起都先另存成新的一份，不動 base
  - 對方的改編版本已經改成私人（base 是 null）：只能看
  基本答案沒有分版本，顯示的是 base 目前的。
*/
function VersionView({ version: v, bank, banks, base, user, onBack, onOpenBank, onEdit, onLaunch, onCopyVersion }) {
  const mine = base?.ownerId === user.id
  const current = Boolean(base) && sameContent(v, base)
  const backRef = useRef(null)
  // 從清單下面點進來，捲回最上面才看得到標題
  useEffect(() => { backRef.current?.focus(); backRef.current?.scrollIntoView({ block: 'center' }) }, [v.id])
  const asBank = base && { ...base, topic: v.topic, content: v.content, tags: v.tags, fromVersion: v.id }

  return (
    <div className="lib-version-view">
      <button ref={backRef} type="button" className="lib-link" onClick={onBack}>← 回到題庫</button>
      <div className="modal-head">
        <div className="name">{v.topic}</div>
        <div className="lib-detail-meta">
          <span className={`lib-vis ${v.visibility}`}>{v.visibility === 'public' ? '公開' : '私人'}</span>
          <span>{versionLabel(v, bank, banks)}：{v.editorName}{v.editorId === user.id ? '（我）' : ''}</span>
          <span className="mono">{formatTime(v.at)}</span>
          <span>{current ? '跟目前的內容一樣' : base ? '舊版內容' : '對方已經改成私人，只能看'}</span>
        </div>
        {base && base.id !== bank.id && (
          <div className="lib-fork-note">
            {base.ownerName} 的改編題庫
            <button type="button" className="lib-link" onClick={() => onOpenBank(base)}>看這份題庫</button>
          </div>
        )}
      </div>
      <p className="lib-detail-content">{v.content}</p>
      {v.tags.length > 0 && <div className="lib-tags">{v.tags.map((t) => <span key={t} className="lib-tag">#{t}</span>)}</div>}
      {base && (
        <>
          <BasicAnswers bankId={base.id} mine={false} />
          <div className="lib-detail-actions">
            <button type="button" className="hint-btn ghost sm" onClick={() => (current ? onEdit(base) : onCopyVersion(asBank, false))}>
              {!mine ? '改編成我的版本' : current ? '編輯' : '編輯並另存一份'}
            </button>
            <button type="button" className="hint-btn sm" onClick={() => (current ? onLaunch(base) : onCopyVersion(asBank, true))}>用這份發起競賽</button>
          </div>
        </>
      )}
    </div>
  )
}

export function BankDetailModal({ bank, banks, user, onClose, onEdit, onLaunch, onOpenBank, onCopyVersion, onToast, onBaselineStatus }) {
  const mine = bank?.ownerId === user.id
  const avg = bank ? averageScore(bank) : null
  const origin = bank?.forkOf ? banks.find((b) => b.id === bank.forkOf.bankId) : null
  const originVisible = origin && (origin.visibility === 'public' || origin.ownerId === user.id)
  const [version, setVersion] = useState(null) // 正在看哪一版；null＝看題庫本身
  useEffect(() => { setVersion(null) }, [bank?.id])
  // 「別人改編後公開」的那一版屬於對方的題庫；對方改成私人就看不到了（null）
  const versionBase = version?.sourceBankId
    ? banks.find((b) => b.id === version.sourceBankId && (b.visibility === 'public' || b.ownerId === user.id)) ?? null
    : bank

  return (
    <Modal show={Boolean(bank)} onClose={onClose} labelledBy="bankDetailTitle">
      {bank && version && (
        <VersionView version={version} bank={bank} banks={banks} base={versionBase} user={user} onBack={() => setVersion(null)}
          onOpenBank={onOpenBank} onEdit={onEdit} onLaunch={onLaunch} onCopyVersion={onCopyVersion} />
      )}
      {bank && (
        // 看某一版時先藏起來、不拿掉，回來時不用重新讀取
        <div hidden={Boolean(version)}>
          <div className="modal-head" id="bankDetailTitle">
            <div className="name">{bank.topic}</div>
            <div className="lib-detail-meta">
              <span className={`lib-vis ${bank.visibility}`}>{bank.visibility === 'public' ? '公開' : '私人'}</span>
              <span>{mine ? '我建立的' : `建立者：${bank.ownerName}`}</span>
              <span>平均分數：{avg === null ? '還沒有競賽紀錄' : `${avg}（${bank.scores.length} 場）`}</span>
            </div>
            {bank.forkOf && (
              <div className="lib-fork-note">
                改編自 {bank.forkOf.ownerName} 的「{bank.forkOf.topic}」
                {originVisible && <button type="button" className="lib-link" onClick={() => onOpenBank(origin)}>看原題庫</button>}
              </div>
            )}
          </div>

          <p className="lib-detail-content">{bank.content}</p>
          {bank.tags.length > 0 && <div className="lib-tags">{bank.tags.map((t) => <span key={t} className="lib-tag">#{t}</span>)}</div>}

          <BasicAnswers bankId={bank.id} mine={mine} onToast={onToast} onStatus={onBaselineStatus} />

          <div className="lib-detail-actions">
            <button type="button" className="hint-btn ghost sm" onClick={() => onEdit(bank)}>{mine ? '編輯' : '改編成我的版本'}</button>
            <button type="button" className="hint-btn sm" onClick={() => onLaunch(bank)}>用這份發起競賽</button>
          </div>

          <Versions bank={bank} banks={banks} user={user} onOpenVersion={setVersion} />
        </div>
      )}
    </Modal>
  )
}

function NumberField({ id, label, value, onChange, limits, unit, hint }) {
  return (
    <>
      <label htmlFor={id}>{label}<span className="required-mark">＊</span></label>
      <div className="cf-field">
        <div className="lib-number">
          <input id={id} type="number" min={limits.min} max={limits.max} step={limits.step ?? 1} value={value} onChange={(e) => onChange(e.target.value)} />
          <span>{unit}</span>
        </div>
        {hint}
      </div>
    </>
  )
}

/*
  發起競賽：選題庫（我的題庫＋共享題庫）、組別數、應到人數、每階段分鐘數（2026-12-02 改：固定兩個階段、每組不設上限，
  所以拿掉原本的「每組上限人數、回合數」，見 docs/api-teacher-competition.md 3.1）。
  選到別人的公開題庫時可以先「改編後再用」，會打開改編視窗，存好後自動選到我的改編版本。
*/
export function LaunchModal({ show, initialBankId, mine, shared, onClose, onLaunch, onForkFirst }) {
  const [form, setForm] = useState({ bankId: '', groupCount: '4', stuNum: '20', stageMinutes: '10' })
  // 附件（2026-12-09 從新增題庫移過來）：這場競賽要給學生看的圖片、影片、簡報；每次打開視窗清空
  const [attachments, setAttachments] = useState([])
  const [tried, setTried] = useState(false)

  useEffect(() => {
    if (!show) return
    setTried(false)
    setAttachments([])
    setForm((f) => ({ ...f, bankId: initialBankId == null ? '' : String(initialBankId) }))
  }, [show, initialBankId])

  const all = [...mine, ...shared]
  // 下拉選單的值是字串，接後端後題庫 ID 是數字，所以都轉成字串比
  const bank = all.find((b) => String(b.id) === String(form.bankId)) ?? null
  const isShared = Boolean(bank && shared.some((b) => b.id === bank.id))
  const n = (key) => Number(form[key])
  const inRange = (key, limits) => Number.isInteger(n(key)) && n(key) >= limits.min && n(key) <= limits.max
  const errors = {
    bankId: !bank ? '請選一份題庫' : '',
    groupCount: !inRange('groupCount', GROUP_COUNT) ? `組別數要是 ${GROUP_COUNT.min}～${GROUP_COUNT.max} 的整數` : '',
    stuNum: !inRange('stuNum', STU_NUM) ? `應到人數要是 ${STU_NUM.min}～${STU_NUM.max} 的整數` : '',
    stageMinutes: !inRange('stageMinutes', STAGE_MINUTES) ? `每階段時間要是 ${STAGE_MINUTES.min}～${STAGE_MINUTES.max} 分鐘` : '',
  }
  const showErr = (field) => (tried && errors[field] ? <small className="field-error">{errors[field]}</small> : null)
  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }))

  function submit(e) {
    e.preventDefault()
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    onLaunch({ bank, groupCount: n('groupCount'), stuNum: n('stuNum'), stageMinutes: n('stageMinutes'), attachments: attachments.map((a) => a.file) })
  }

  return (
    <Modal show={show} onClose={onClose} labelledBy="launchTitle">
      <div className="modal-head" id="launchTitle">
        <div className="name">發起競賽</div>
      </div>
      <form className="case-form course-form" onSubmit={submit} style={{ marginTop: 16 }}>
        <label htmlFor="lmBank">題庫<span className="required-mark">＊</span></label>
        <div className="cf-field">
          <select id="lmBank" value={form.bankId} onChange={(e) => set('bankId')(e.target.value)}>
            <option value="">請選擇題庫</option>
            {mine.length > 0 && <optgroup label="我的題庫">{mine.map((b) => <option key={b.id} value={b.id}>{b.topic}</option>)}</optgroup>}
            {shared.length > 0 && <optgroup label="共享題庫">{shared.map((b) => <option key={b.id} value={b.id}>{b.topic}（{b.ownerName}）</option>)}</optgroup>}
          </select>
          {showErr('bankId')}
          {bank && <p className="lib-launch-preview">{bank.content}</p>}
          {bank && bank.baselineStatus && bank.baselineStatus !== 'ready' && (
            <small className="field-error">這份題庫的基本答案{bank.baselineStatus === 'generating' ? '還在由 AI 產生中' : '產生失敗'}，好了才能發起競賽</small>
          )}
          {isShared && (
            <div className="lib-launch-fork">
              這是 {bank.ownerName} 的公開題庫，可以直接用，也可以
              <button type="button" className="lib-link" onClick={() => onForkFirst(bank)}>先改編成我的版本再用</button>
            </div>
          )}
        </div>
        <NumberField id="lmGroups" label="組別數" value={form.groupCount} onChange={set('groupCount')} limits={GROUP_COUNT} unit="組" hint={showErr('groupCount')} />
        <NumberField id="lmStuNum" label="應到人數" value={form.stuNum} onChange={set('stuNum')} limits={STU_NUM} unit="人"
          hint={showErr('stuNum') ?? <small className="lib-hint">跟實際加入的人數比對，看誰缺席；每組不設人數上限</small>} />
        <NumberField id="lmStage" label="每階段時間" value={form.stageMinutes} onChange={set('stageMinutes')} limits={STAGE_MINUTES} unit="分鐘"
          hint={showErr('stageMinutes') ?? <small className="lib-hint">固定兩個階段：原因、解方，各 {n('stageMinutes') || '?'} 分鐘</small>} />
        <label>附件</label>
        <div className="cf-field">
          <AttachmentPicker files={attachments} onChange={setAttachments} />
        </div>
        <div className="lib-form-actions">
          <button type="button" className="hint-btn ghost sm" onClick={onClose}>取消</button>
          <button type="submit" className="hint-btn sm">建立競賽</button>
        </div>
      </form>
    </Modal>
  )
}
