/*
  個人 4D 能力卡（2026-12-10）：賽場「我的 4D」視窗和結果頁「我的成績單」共用。
  樣子照教師端監控台的 4D 卡片（teacher/components/LiveFourD.jsx）：右上角總分（滿分 100）、
  委託／描述／辨識／盡責四條長條（各滿分 25），分數最低的那條用黃色標出來＋「待加強」標籤；
  每條長條下面直接接那個維度的評語（像評分結果的評語）。
  - my4D：{ max, dims: [{ key, label, score, comment }] }（格式見 useResults.js 的 toMy4D）；null＝還沒有評分
  - emptyText：還沒有評分時顯示的字
*/
const NO_COMMENT = '（還沒有評語）';

export default function My4DCard({ my4D, emptyText = '還沒有 4D 評分。', title = '你的 4D 能力' }) {
  if (!my4D) {
    return (
      <section className="stu-4dc" aria-label={title}>
        <div className="stu-4dc-top">
          <span className="stu-4dc-title">{title}</span>
          <span className="stu-4dc-total"><small>還沒有評分</small></span>
        </div>
        <p className="stu-4dc-empty">{emptyText}</p>
      </section>
    );
  }
  const total = my4D.dims.reduce((sum, d) => sum + d.score, 0);
  // 分數最低的維度＝最需要加強的（跟監控台一樣）
  const weak = my4D.dims.reduce((low, d) => (low === null || d.score < low.score ? d : low), null);
  return (
    <section className="stu-4dc" aria-label={title}>
      <div className="stu-4dc-top">
        <span className="stu-4dc-title">{title}</span>
        <span className="stu-4dc-total">{total.toFixed(1)}<small> / {my4D.max * my4D.dims.length}</small></span>
      </div>
      <div className="stu-4dc-dims">
        {my4D.dims.map((d) => (
          <div className={`stu-4dc-dim${d.key === weak?.key ? ' weak' : ''}`} key={d.key}>
            <div className="stu-4dc-row">
              <span className="stu-4dc-label">{d.label}</span>
              <span className="stu-4dc-track"><span style={{ width: `${Math.min(100, (d.score / my4D.max) * 100)}%` }} /></span>
              <span className="stu-4dc-value">{d.score.toFixed(1)}</span>
            </div>
            {d.comment && d.comment !== NO_COMMENT && <p className="stu-4dc-comment">{d.comment}</p>}
          </div>
        ))}
      </div>
      {weak && <div className="stu-4dc-weak-tag">待加強：{weak.label}</div>}
    </section>
  );
}
