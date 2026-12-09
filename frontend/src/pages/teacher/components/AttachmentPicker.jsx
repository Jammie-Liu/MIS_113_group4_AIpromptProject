import { useEffect, useRef, useState } from 'react'

/*
  發起競賽的「附件」區塊（2026-12-09；原本放在新增題庫，同一天改到發起競賽）：這場競賽要給學生的圖片、影片、簡報等補充資料。
  - 點區塊選檔，或直接把檔案拖進來；可以一次選好幾個
  - 接受：圖片（image/*）、影片（video/*）、簡報與文件（PDF、PPT／PPTX、Keynote、Word）
  - 限制：最多 10 個；影片每個最多 200 MB，其他每個最多 50 MB；同名同大小的檔案不重複加
  - 圖片顯示縮圖，其他顯示類型圖示；每個檔案都可以移除

  ⚠️ 後端還沒有存檔案的功能（沒有檔案的資料表、上傳 API、儲存空間），所以目前存檔時不會送出這些檔案。
  區塊裡有一行小字講清楚，免得老師以為存好了。目前只先存在畫面的記憶體裡（TeacherApp 的 attachmentsByComp），
  監控台的題目區看得到，重新整理就沒了。接後端時：LaunchModal 的 onLaunch 已經會帶 attachments（File 陣列），
  TeacherApp.handleLaunchCompetition 拿到競賽 ID 後再逐一上傳即可。
*/
export const ATTACH_LIMITS = { maxFiles: 10, maxMB: 50, maxVideoMB: 200 }
const ACCEPT = 'image/*,video/*,.pdf,.ppt,.pptx,.key,.doc,.docx'
const SLIDE_EXT = ['ppt', 'pptx', 'key']
const DOC_EXT = ['pdf', 'doc', 'docx']

export function fileKind(file) {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('video/')) return 'video'
  const ext = file.name.split('.').pop().toLowerCase()
  if (SLIDE_EXT.includes(ext)) return 'slides'
  if (DOC_EXT.includes(ext)) return 'doc'
  return null
}

const KIND_LABEL = { image: '圖片', video: '影片', slides: '簡報', doc: '文件' }

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

let seq = 0

export default function AttachmentPicker({ files, onChange }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')

  // 圖片縮圖用的暫時網址（URL.createObjectURL）用完要釋放，不然會一直佔記憶體。
  // 視窗關掉不會卸載這個元件（Modal 只是隱藏），表單重設時 files 直接被換成空的，
  // 所以每次 files 變了就檢查：之前建過、現在已經不在清單裡的網址都釋放掉。
  const urlsRef = useRef(new Set())
  useEffect(() => {
    const current = new Set(files.map((f) => f.url).filter(Boolean))
    urlsRef.current.forEach((url) => { if (!current.has(url)) URL.revokeObjectURL(url) })
    urlsRef.current = current
  }, [files])
  useEffect(() => () => urlsRef.current.forEach((url) => URL.revokeObjectURL(url)), [])

  function add(list) {
    const next = [...files]
    const problems = []
    for (const file of list) {
      const kind = fileKind(file)
      const limitMB = kind === 'video' ? ATTACH_LIMITS.maxVideoMB : ATTACH_LIMITS.maxMB
      if (!kind) { problems.push(`「${file.name}」不是圖片、影片、簡報或文件`); continue }
      if (file.size > limitMB * 1024 * 1024) { problems.push(`「${file.name}」超過 ${limitMB} MB`); continue }
      if (next.some((f) => f.file.name === file.name && f.file.size === file.size)) continue
      if (next.length >= ATTACH_LIMITS.maxFiles) { problems.push(`最多 ${ATTACH_LIMITS.maxFiles} 個檔案`); break }
      seq += 1
      next.push({ id: `att${seq}`, file, kind, url: kind === 'image' ? URL.createObjectURL(file) : null })
    }
    setError(problems.join('；'))
    onChange(next)
  }

  function remove(id) {
    onChange(files.filter((f) => f.id !== id))
    setError('')
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files?.length) add([...e.dataTransfer.files])
  }

  return (
    <div className="att-picker">
      <button
        type="button"
        className={`att-drop${dragOver ? ' over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        disabled={files.length >= ATTACH_LIMITS.maxFiles}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 16V4M7 9l5-5 5 5" />
          <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
        </svg>
        <b>{files.length >= ATTACH_LIMITS.maxFiles ? `已達 ${ATTACH_LIMITS.maxFiles} 個上限` : '點這裡選檔案，或把檔案拖進來'}</b>
        <small>圖片、影片、簡報（PPT、PDF）・影片 {ATTACH_LIMITS.maxVideoMB} MB 內、其他 {ATTACH_LIMITS.maxMB} MB 內・最多 {ATTACH_LIMITS.maxFiles} 個</small>
      </button>
      <input ref={inputRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => { add([...e.target.files]); e.target.value = '' }} />

      {error && <small className="field-error" role="alert">{error}</small>}

      {files.length > 0 && (
        <ul className="att-list">
          {files.map((f) => (
            <li key={f.id} className="att-item">
              <span className={`att-thumb ${f.kind}`} aria-hidden="true">
                {f.url ? <img src={f.url} alt="" /> : <KindIcon kind={f.kind} />}
              </span>
              <span className="att-info">
                <span className="att-name" title={f.file.name}>{f.file.name}</span>
                <small>{KIND_LABEL[f.kind]}・{formatSize(f.file.size)}</small>
              </span>
              <button type="button" className="att-remove" aria-label={`移除 ${f.file.name}`} onClick={() => remove(f.id)}>×</button>
            </li>
          ))}
        </ul>
      )}
      <small className="att-pending">附件還不會存到伺服器：這次開著的監控台看得到，重新整理就沒了，學生端也還看不到。</small>
    </div>
  )
}

function KindIcon({ kind }) {
  const paths = {
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10.5l5-3v9l-5-3z" /></>,
    slides: <><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4" /></>,
    doc: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  }
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[kind]}
    </svg>
  )
}
