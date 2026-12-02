import { competitionDate, formatDuration } from '../apiAdapters.js'
import CuteLoader from '../components/CuteLoader.jsx'

/*
  歷史競賽紀錄（2026-11-25）：首頁「進行中的競賽」標題旁邊按「查看歷史競賽紀錄」進來，
  完整列出自己發起、已經結束的競賽，新的在最上面。最上面的「← 回教師端首頁」由 TeacherApp 統一加。
  已結束＝老師按「確認評分」公布結果；一個回合都沒評完就結束的也算，但沒有分數。

  欄位（2026-12-02）：競賽、參賽者作答平均分數、參賽者 prompt 的平均 4D 分數、比賽時長、競賽日期。
  整列可以點，點了進這場的詳細資訊（screens/HistoryDetail.jsx）；競賽名稱是題庫的超連結（不再顯示賽場代碼）。
  從右上角頭像選單的「歷史競賽紀錄」進來（2026-12-02 從首頁移過去）。
*/
export default function History({ loading, history, banks, user, onOpenBank, onOpenDetail }) {
  return (
    <section className="home-section" aria-labelledby="histTitle">
      <div className="home-section-heading">
        <div>
          <p className="home-section-kicker">HISTORY</p>
          <h2 id="histTitle">歷史競賽紀錄</h2>
        </div>
      </div>
      {loading ? <CuteLoader messages={['正在翻閱過去的競賽', '把成績單一張張排好', '快好了，再等一下下']} />
        : history.length === 0 ? <div className="nh-empty">還沒有結束的競賽。</div> : <HistoryTable history={history} banks={banks} user={user} onOpenBank={onOpenBank} onOpenDetail={onOpenDetail} />}
    </section>
  )
}

function HistoryTable({ history, banks, user, onOpenBank, onOpenDetail }) {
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
      {sorted.map((c) => {
        // 競賽名稱本身就是題庫的超連結（點了開題庫詳細）；別人的私人題庫看不到，就只顯示文字
        const bank = banks.find((b) => b.id === c.bankId && (b.visibility === 'public' || b.ownerId === user.id))
        return (
        <div key={c.id} className="acc-row hist-row hist-link" role="row" tabIndex={0} aria-label={`查看競賽詳細：${c.title}`}
          onClick={() => onOpenDetail(c)}
          onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpenDetail(c) } }}>
          <span role="cell">
            {bank
              ? <button type="button" className="lib-link hist-bank" onClick={(e) => { e.stopPropagation(); onOpenBank(bank) }} title="看題庫">{c.title}</button>
              : <b>{c.title}</b>}
          </span>
          <span role="cell" className="hist-num">{fmtScore(c.avgAnswerScore)}</span>
          <span role="cell" className="hist-num">{fmtScore(c.avg4dScore ?? c.avgScore)}</span>
          <span role="cell" className="hist-num">{formatDuration(c.durationMin)}</span>
          <span role="cell" className="mono">{competitionDate(c)}</span>
          <span className="hist-arrow" aria-hidden="true">→</span>
        </div>
        )
      })}
    </div>
  )
}

export function fmtScore(v) {
  return v === null || v === undefined ? '—' : Math.round(Number(v) * 10) / 10
}
