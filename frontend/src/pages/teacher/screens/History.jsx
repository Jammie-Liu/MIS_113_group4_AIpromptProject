import { competitionDate, formatDuration } from '../apiAdapters.js'

/*
  歷史競賽紀錄（2026-11-25）：首頁「進行中的競賽」標題旁邊按「查看歷史競賽紀錄」進來，
  完整列出自己發起、已經結束的競賽，新的在最上面。最上面的「← 回教師端首頁」由 TeacherApp 統一加。
  已結束＝老師按「確認評分」公布結果；一個回合都沒評完就結束的也算，但沒有分數。

  欄位（2026-12-02）：競賽、參賽者作答平均分數、參賽者 prompt 的平均 4D 分數、比賽時長、競賽日期。
  整列可以點，點了進這場的詳細資訊（screens/HistoryDetail.jsx）。
*/
export default function History({ history, onOpenDetail }) {
  return (
    <section className="home-section" aria-labelledby="histTitle">
      <div className="home-section-heading">
        <div>
          <p className="home-section-kicker">HISTORY</p>
          <h2 id="histTitle">歷史競賽紀錄</h2>
        </div>
      </div>
      {history.length === 0 ? <div className="nh-empty">還沒有結束的競賽。</div> : <HistoryTable history={history} onOpenDetail={onOpenDetail} />}
    </section>
  )
}

function HistoryTable({ history, onOpenDetail }) {
  const sorted = [...history].sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? ''))
  return (
    <div className="acc-history hist-table" role="table" aria-label="歷史競賽紀錄">
      <div className="acc-row hist-row head" role="row">
        <span role="columnheader">競賽</span>
        <span role="columnheader">作答平均分數</span>
        <span role="columnheader">平均 4D 分數</span>
        <span role="columnheader">比賽時長</span>
        <span role="columnheader">競賽日期</span>
        <span aria-hidden="true" />
      </div>
      {sorted.map((c) => (
        <button key={c.id} type="button" className="acc-row hist-row hist-link" role="row" onClick={() => onOpenDetail(c)} aria-label={`查看競賽詳細：${c.title}`}>
          <span role="cell">
            <b>{c.title}</b>
            <small className="mono">代碼 {c.code}</small>
          </span>
          <span role="cell" className="hist-num">{fmtScore(c.avgAnswerScore)}</span>
          <span role="cell" className="hist-num">{fmtScore(c.avg4dScore ?? c.avgScore)}</span>
          <span role="cell" className="hist-num">{formatDuration(c.durationMin)}</span>
          <span role="cell" className="mono">{competitionDate(c)}</span>
          <span className="hist-arrow" aria-hidden="true">→</span>
        </button>
      ))}
    </div>
  )
}

export function fmtScore(v) {
  return v === null || v === undefined ? '—' : Math.round(Number(v) * 10) / 10
}
