/*
  AI 回覆的文字顯示（賽場 Arena.jsx、練習 Dojo.jsx 共用，2026-12-17 從兩邊各自的版本合併）。
  AI（Claude）回答常帶 Markdown 符號，原本直接把字印出來，畫面上會看到「**重點**」這種星號。
  這裡只處理幾種常見的，其他照原樣顯示：
  - **粗體** → 粗體字（<strong>）
  - 行首的 #、##、### 標題 → 拿掉井字號，整行變粗體
  - 行首的「- 」或「* 」列點 → 換成「•」
  - 換行照原本的位置換行
  為什麼不用 dangerouslySetInnerHTML 把 Markdown 轉成 HTML：AI 回答的內容不能完全信任，
  直接塞 HTML 有被插入惡意標籤的風險；這裡把文字切成一段一段，交給 React 當純文字顯示（會自動跳脫），
  只有粗體是我們自己包 <strong>，所以安全。
*/

// 把一行裡的 **粗體** 切開：split 用括號抓到的部分（奇數位置）就是星號中間的字
function renderInline(line, keyPrefix) {
  return line.split(/\*\*(.+?)\*\*/g).map((part, i) => (
    i % 2 === 1 ? <strong key={`${keyPrefix}-${i}`}>{part}</strong> : part
  ));
}

export default function MessageText({ text }) {
  const lines = (text ?? '').split('\n');
  return (
    <>
      {lines.map((raw, i) => {
        let line = raw;
        let heading = false;
        const h = line.match(/^\s*#{1,6}\s+(.*)$/);
        if (h) { line = h[1]; heading = true; }
        line = line.replace(/^(\s*)[-*]\s+/, '$1• ');
        const content = renderInline(line, i);
        return (
          <span key={i}>
            {heading ? <strong>{content}</strong> : content}
            {i < lines.length - 1 && <br />}
          </span>
        );
      })}
    </>
  );
}
