import { summarize4D } from '../data.js';

/*
  個人 4D 能力卡（2026-12-10）：賽場「我的 4D」視窗和結果頁「我的成績單」共用。
  - my4D：{ max, dims: [{ key, label, score, comment }] }（格式見 useResults.js 的 toMy4D）；null＝還沒有評分
  - showComments：每個維度底下列出評語（結果頁用）；沒有的話只顯示長條和一句小結
  - emptyText：還沒有評分時顯示的字
*/
export default function My4DCard({ my4D, showComments = false, emptyText = '還沒有 4D 評分。', title = '你的 4D 能力指標' }) {
  if (!my4D) {
    return (
      <section className="stu-my4d stu-my4d-empty" aria-label={title}>
        <div className="stu-my4d-title">{title}</div>
        <p className="stu-my4d-summary">{emptyText}</p>
      </section>
    );
  }
  return (
    <section className="stu-my4d" aria-label={title}>
      <div className="stu-my4d-title">{title}</div>
      <div className="stu-my4d-grid">
        {my4D.dims.map((d) => (
          <div className="stu-my4d-row" key={d.key}>
            <span className="stu-my4d-label">{d.label}</span>
            <span className="stu-my4d-bar"><span style={{ width: `${Math.min(100, (d.score / my4D.max) * 100)}%` }} /></span>
            <span className="stu-my4d-score">{d.score.toFixed(1)}</span>
          </div>
        ))}
      </div>
      {showComments ? (
        <ul className="stu-my4d-comments">
          {my4D.dims.map((d) => (
            <li key={d.key}><b>{d.label}</b>{d.comment}</li>
          ))}
        </ul>
      ) : (
        <p className="stu-my4d-summary">{summarize4D(my4D)}</p>
      )}
    </section>
  );
}
