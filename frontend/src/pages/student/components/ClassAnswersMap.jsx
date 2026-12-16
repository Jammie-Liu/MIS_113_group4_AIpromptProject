import { useCallback, useRef, useState } from 'react';
import { avatarColorFor, clusterPublicBuzz } from '../data.js';

/*
  「全班的答案」地圖：賽場（Arena.jsx 的「全班的答案」視窗）和競賽結束後的結果頁（Results.jsx）共用，
  兩邊長得一樣。中間是基本答案板（圓圈），四周是各隊搶答的答案（意思相近的併成同一個方框），
  可以縮放、拖曳，方框只顯示小標題、滑鼠移上去看完整答案。
  props：
  - basicList：基本答案板，每格是答案文字，還沒答中的是 null
  - revealed：已經答中的格子編號（亮圓圈）
  - buzzList：全班搶答紀錄 [{ team, text, score }]
  - emptyText：還沒有人搶答時顯示的文字；給空字串就什麼都不顯示（賽場 2026-12-15 起不顯示）
  換階段時由外層用 key 重新掛載，縮放／拖曳的視角就會重置。
*/

// 星星形狀：學生端已經改用下面的圓圈，但教師端 teacher/components/LiveClassMap.jsx 還在用，先留著
export const STAR_PATH = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z';

// 基本答案格的形狀（2026-12-09 從星星改成圓圈）：狀態列和基本答案板共用，還沒答出是空心、答出填色發光
export function AnswerDot({ className }) {
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /></svg>;
}

// 「全班的答案」版面（仿 Slido）：中間是基本答案框，四周是意思相近的答案併成的方框。
// 做法是先在 JS 裡算好每個方框的大小，再一個一個找不會重疊的位置放上去：
// 1. 大小：每行最多 10 個字（自己切行，不交給瀏覽器自動換行，才算得出準確的寬高）；
//    越多隊答到同一個意思，字越大，方框跟著變大。
// 2. 位置：從中心往外繞（每個方框的起始角度用黃金角錯開，才不會都擠在同一側），
//    半徑由小到大、角度左右輪流試，第一個「不壓到中間框、也不壓到已放好的方框」的位置就放。
//    橫向拉長成橢圓，因為抽屜是寬的。
// 3. 全部放好後量整體外框，畫布放不下就整體等比例縮小（之後還是可以手動放大、拖曳）。
// 座標都是 px、以畫布正中央為 (0,0)。
const KMAP_LINE_CHARS = 10;
const KMAP_CENTER = { w: 160, h: 126 }; // 中間基本答案框（.stu-kmap-center 的寬高）
const KMAP_GAP = 16; // 方框之間至少留的距離
const KMAP_TAG_H = 22; // 方框上方隊伍標籤那一列的高度
const KMAP_TAG_W = 52; // 一個隊伍標籤大約的寬度

// 英數字大約只有中文字一半寬
function kmapTextUnits(line) {
  return Array.from(line).reduce((sum, ch) => sum + (/[\x20-\x7e]/.test(ch) ? 0.58 : 1), 0);
}

// 切行：一行最多 10 個中文字寬。中文一個字一個字放；英文整個單字一起放，放不下就換行，
// 單字本身比一行還長才從中間切開
function splitKmapLines(text) {
  const tokens = text.trim().match(/[\x21-\x7e]+\s*|\s+|[^\x00-\x7f]/g) || [];
  const lines = [];
  let line = '';
  tokens.forEach((token) => {
    if (kmapTextUnits((line + token).trimEnd()) <= KMAP_LINE_CHARS) { line += token; return; }
    if (line.trim()) lines.push(line.trimEnd());
    line = '';
    let rest = token.trimStart();
    while (kmapTextUnits(rest.trimEnd()) > KMAP_LINE_CHARS) {
      let cut = '';
      for (const ch of rest) { if (kmapTextUnits(cut + ch) > KMAP_LINE_CHARS) break; cut += ch; }
      lines.push(cut);
      rest = rest.slice(cut.length);
    }
    line = rest;
  });
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

// 方框只顯示答案的小標題，完整答案滑鼠移上去才看得到（見下面 kmapTip）。
// 小標題怎麼取：答案裡有「：」就用冒號前面那段（AI 的列點常是「重點：說明」）；
// 沒有就取第一個逗號／句號之前那一句。超過兩行（20 個中文字寬）就截斷加「…」。
const KMAP_TITLE_MAX = KMAP_LINE_CHARS * 2;
function kmapTitle(text) {
  const t = text.trim().replace(/^[-•*\s]+/, '');
  const colon = t.match(/^(.+?)[：:]/);
  let title = colon ? colon[1] : t.split(/[，,。；;！!？?\n]/)[0];
  title = title.trim() || t;
  if (kmapTextUnits(title) <= KMAP_TITLE_MAX) return title;
  let cut = '';
  for (const ch of title) { if (kmapTextUnits(cut + ch) > KMAP_TITLE_MAX - 1) break; cut += ch; }
  return `${cut.trimEnd()}…`;
}

function rectsOverlap(a, b, gap) {
  return a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;
}

function layoutKmap(clusters) {
  const centerRect = { x: -KMAP_CENTER.w / 2, y: -KMAP_CENTER.h / 2, w: KMAP_CENTER.w, h: KMAP_CENTER.h };
  const placed = [];
  const nodes = clusters.map((cluster, index) => {
    const fontSize = Math.min(14 + (cluster.teams.length - 1) * 4, 26);
    const title = kmapTitle(cluster.text);
    const lines = splitKmapLines(title);
    const padX = Math.round(fontSize * 0.8);
    const padY = Math.round(fontSize * 0.6);
    const boxW = Math.ceil(Math.max(...lines.map(kmapTextUnits)) * fontSize) + padX * 2 + 4;
    const boxH = Math.ceil(lines.length * fontSize * 1.4) + padY * 2 + 4;
    const w = Math.max(boxW, cluster.teams.length * KMAP_TAG_W);
    const h = boxH + KMAP_TAG_H;
    // 第一個方框從左邊開始放（180°），之後用黃金角錯開；畫布是寬的，左右擺比上下擺更不會撐高整張圖
    const baseAngle = (index * 137.5 + 180) * (Math.PI / 180);
    let spot = null;
    for (let r = 60; r < 2000 && !spot; r += 10) {
      for (let k = 0; k < 24 && !spot; k += 1) {
        const offset = (k % 2 === 0 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 12);
        const cx = Math.cos(baseAngle + offset) * r * 1.6;
        const cy = Math.sin(baseAngle + offset) * r;
        // 方框中心在 (cx, cy)，標籤在方框上面，所以整塊的上緣要再往上 KMAP_TAG_H
        const rect = { x: cx - w / 2, y: cy - boxH / 2 - KMAP_TAG_H, w, h };
        if (!rectsOverlap(rect, centerRect, KMAP_GAP + 6) && placed.every((p) => !rectsOverlap(rect, p, KMAP_GAP))) {
          spot = { cx, cy, rect };
        }
      }
    }
    placed.push(spot.rect);
    return { cluster, title, fontSize, lines, padX, padY, boxW, x: spot.cx, y: spot.cy };
  });
  // 以正中央為準量左右、上下最遠到哪裡（對稱），縮放時中間框才會維持在正中間
  let halfW = KMAP_CENTER.w / 2;
  let halfH = KMAP_CENTER.h / 2;
  placed.forEach((r) => {
    halfW = Math.max(halfW, Math.abs(r.x), Math.abs(r.x + r.w));
    halfH = Math.max(halfH, Math.abs(r.y), Math.abs(r.y + r.h));
  });
  return { nodes, halfW, halfH };
}

export default function ClassAnswersMap({ basicList, revealed, buzzList, emptyText = '還沒有人搶答，搶第一個！' }) {
  const [kmapZoom, setKmapZoom] = useState(1);
  const [kmapPan, setKmapPan] = useState({ x: 0, y: 0 });
  // 心智圖畫布實際量到的寬高（CSS px，不受 --ui-zoom 那層縮放影響，因為量的是
  // clientWidth/clientHeight，不是 getBoundingClientRect——後者才會被祖先的 transform:scale
  // 影響）。畫布高度現在是用 flex 撐出來的（讓底下的圖例不用捲動），不是寫死的 px，所以不能再
  // 用寫死的百分比常數算節點位置，要用這組即時量到的尺寸現場算。
  const [kmapCanvasSize, setKmapCanvasSize] = useState({ width: 460, height: 370 });
  const kmapDragRef = useRef(null);
  // 滑鼠停在哪個方框上：{ cluster, x, y, below }，x／y 是相對畫布的座標（顯示完整答案的浮動框用）
  const [kmapTip, setKmapTip] = useState(null);
  const buzzClusters = clusterPublicBuzz(buzzList);
  const kmapLayout = layoutKmap(buzzClusters);
  // 預設視角：整張圖等比例縮放到剛好填滿畫布，四周留 24px。
  // 放不下就縮小；答案少、圖很小時也會放大，但最多 1.6 倍，不然只有一兩個答案時字會大得誇張
  const KMAP_FIT_MAX = 1.6;
  const kmapFit = Math.min(KMAP_FIT_MAX, (kmapCanvasSize.width / 2 - 24) / kmapLayout.halfW, (kmapCanvasSize.height / 2 - 24) / kmapLayout.halfH);

  // 心智圖像地圖一樣可以縮放／拖曳平移：縮放用 Ctrl／⌘＋滾輪或觸控板捏合（也給 +/- 按鈕，滑鼠沒有滾輪或在
  // 觸控裝置上也能用），平移用拖曳（pointer event，滑鼠／觸控都支援）。拖曳只記「這次拖曳的
  // 起點座標＋拖曳開始當下的 pan 值」（kmapDragRef），移動時用目前座標減起點算差值加回去，
  // 不是每次 move 都疊加（那樣會累積誤差，滑鼠移動速度一快還會飄移）。
  const KMAP_ZOOM_MIN = 0.6;
  const KMAP_ZOOM_MAX = 2.5;
  function kmapZoomBy(delta) {
    setKmapZoom((z) => Math.min(KMAP_ZOOM_MAX, Math.max(KMAP_ZOOM_MIN, +(z + delta).toFixed(2))));
  }
  // React 的 onWheel 是掛被動（passive）監聽器，裡面呼叫 preventDefault() 會被瀏覽器忽略還
  // 噴 console 警告（滾輪事件此時還是會讓頁面跟著捲動）。改用 callback ref 自己掛原生事件、
  // 手動指定 { passive: false }，滾輪滾動心智圖時才不會同時捲動到外層頁面。callback ref 在
  // 「全班的答案」切換視圖離開／回來時會整個卸載重掛（條件渲染），所以掛跟卸載監聽器都要在
  // 這支 callback 裡自己做，不能只掛一次。
  const kmapCanvasCleanupRef = useRef(null);
  const [kmapWheelHint, setKmapWheelHint] = useState(false);
  const kmapWheelHintTimerRef = useRef(null);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const attachKmapCanvas = useCallback((node) => {
    if (kmapCanvasCleanupRef.current) {
      kmapCanvasCleanupRef.current();
      kmapCanvasCleanupRef.current = null;
    }
    if (node) {
      // 2026-12-15 改：一般滾輪讓頁面照常捲動（結果頁很長，滑過答案圖時不該被卡住、變成縮放），
      // 按住 Ctrl／⌘ 滾輪才縮放；觸控板雙指捏合瀏覽器也是送「ctrlKey＝true 的 wheel」，所以捏合照樣能縮放。
      // 沒按鍵就滾的話，在圖上浮出提示 1.5 秒，告訴學生怎麼縮放。
      const onWheel = (e) => {
        if (!e.ctrlKey && !e.metaKey) {
          setKmapWheelHint(true);
          clearTimeout(kmapWheelHintTimerRef.current);
          kmapWheelHintTimerRef.current = setTimeout(() => setKmapWheelHint(false), 1500);
          return;
        }
        e.preventDefault();
        setKmapZoom((z) => Math.min(KMAP_ZOOM_MAX, Math.max(KMAP_ZOOM_MIN, z - e.deltaY * 0.0015)));
      };
      node.addEventListener('wheel', onWheel, { passive: false });
      setKmapCanvasSize({ width: node.clientWidth, height: node.clientHeight });
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) setKmapCanvasSize({ width, height });
      });
      observer.observe(node);
      kmapCanvasCleanupRef.current = () => {
        node.removeEventListener('wheel', onWheel);
        clearTimeout(kmapWheelHintTimerRef.current);
        observer.disconnect();
      };
    }
  }, []);
  function handleKmapPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    kmapDragRef.current = { startX: e.clientX, startY: e.clientY, originX: kmapPan.x, originY: kmapPan.y };
    setKmapTip(null);
  }
  // 浮動框不放在會縮放的那一層裡（不然字會跟著縮小／放大），而是放在畫布上：
  // 用方框跟畫布的 getBoundingClientRect 算出方框在畫布中的位置，方框上面、下面哪邊空間大
  // 就放哪邊，高度最多到畫布邊緣（太長就在框裡捲動）。getBoundingClientRect 會被外層的
  // --ui-zoom 縮放影響，所以要除以 scale 換回畫布自己的 px。拖曳中不顯示。
  function showKmapTip(e, cluster) {
    if (kmapDragRef.current) return;
    const canvas = e.currentTarget.closest('.stu-kmap-canvas');
    if (!canvas) return;
    const box = e.currentTarget.getBoundingClientRect();
    const area = canvas.getBoundingClientRect();
    const scale = area.width / canvas.clientWidth || 1;
    const top = (box.top - area.top) / scale - 26; // 方框上面還有一列隊伍標籤
    const bottom = (box.bottom - area.top) / scale + 8;
    const spaceAbove = top - 8;
    const spaceBelow = canvas.clientHeight - bottom - 8;
    const below = spaceBelow > spaceAbove;
    setKmapTip({
      cluster,
      x: (box.left + box.width / 2 - area.left) / scale,
      y: below ? bottom : top,
      below,
      maxHeight: Math.max(80, below ? spaceBelow : spaceAbove),
    });
  }
  function handleKmapPointerMove(e) {
    const drag = kmapDragRef.current;
    if (!drag) return;
    setKmapPan({ x: drag.originX + (e.clientX - drag.startX), y: drag.originY + (e.clientY - drag.startY) });
  }
  function handleKmapPointerUp(e) {
    kmapDragRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function kmapResetView() {
    setKmapZoom(1);
    setKmapPan({ x: 0, y: 0 });
  }

  return (
    <div className="stu-kmap-view">
      <div
        className="stu-kmap-canvas"
        ref={attachKmapCanvas}
        onPointerDown={handleKmapPointerDown}
        onPointerMove={handleKmapPointerMove}
        onPointerUp={handleKmapPointerUp}
        onPointerLeave={handleKmapPointerUp}
        onDoubleClick={kmapResetView}
      >
        <div className={`stu-kmap-wheel-hint${kmapWheelHint ? ' is-shown' : ''}`} aria-hidden="true">
          <span>按住 {isMac ? '⌘' : 'Ctrl'} 再滾動滑鼠，可以縮放答案圖</span>
        </div>
        <div className="stu-kmap-zoom-controls" onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
          <button type="button" className="stu-kmap-zoom-btn" aria-label="放大" onClick={() => kmapZoomBy(0.2)}>＋</button>
          <button type="button" className="stu-kmap-zoom-btn" aria-label="縮小" onClick={() => kmapZoomBy(-0.2)}>－</button>
          <button type="button" className="stu-kmap-zoom-btn stu-kmap-zoom-btn-reset" aria-label="重置視角" onClick={kmapResetView}>⟲</button>
        </div>

        <div
          className="stu-kmap-zoom-layer"
          style={{ transform: `translate(${kmapPan.x}px, ${kmapPan.y}px) scale(${kmapZoom * kmapFit})` }}
        >
          <div className="stu-kmap-origin">
            <svg className="stu-kmap-lines" width="1" height="1" aria-hidden="true">
              {kmapLayout.nodes.map((node) => (
                <line
                  key={node.cluster.text}
                  x1="0" y1="0" x2={node.x} y2={node.y}
                  stroke={avatarColorFor(node.cluster.teams[0])} strokeWidth={1 + node.cluster.teams.length * 0.5} strokeOpacity=".55"
                />
              ))}
            </svg>

          <div className="stu-kmap-center">
            <div className="stu-lpanel-subhead" style={{ marginBottom: 6, textAlign: 'center' }}>基本答案</div>
            <div className="stu-basic-chip-row">
              {basicList.map((answer, i) => {
                const lit = revealed.includes(i);
                return (
                  <span className={`stu-basic-chip${lit ? ' stu-basic-chip-revealed' : ''}`} key={i}>
                    <AnswerDot className="stu-basic-chip-star" />
                    <span className="stu-basic-chip-num">{i + 1}</span>
                    {lit && <span className="stu-basic-chip-tip">{answer}</span>}
                  </span>
                );
              })}
            </div>
          </div>

            {kmapLayout.nodes.map((node) => (
              <div
                className="stu-kmap-node"
                style={{ left: node.x, top: node.y, width: node.boxW, fontSize: node.fontSize, padding: `${node.padY}px ${node.padX}px` }}
                key={node.cluster.text}
                tabIndex={0}
                aria-label={`${node.cluster.teams.join('、')}：${node.cluster.text}`}
                onMouseEnter={(e) => showKmapTip(e, node.cluster)}
                onMouseLeave={() => setKmapTip(null)}
                onFocus={(e) => showKmapTip(e, node.cluster)}
                onBlur={() => setKmapTip(null)}
              >
                <div className="stu-kmap-node-teams">
                  {node.cluster.teams.map((team, i) => (
                    <span className="stu-kmap-node-team" style={{ background: avatarColorFor(team) }} key={team}>
                      {team}{i === 0 && ` +${node.cluster.score}`}
                    </span>
                  ))}
                </div>
                {node.lines.map((line, i) => <span className="stu-kmap-node-line" key={i}>{line}</span>)}
              </div>
            ))}
          </div>
        </div>

        {kmapTip && (
          <div
            className={`stu-kmap-tip${kmapTip.below ? ' below' : ''}`}
            style={{ left: Math.min(Math.max(kmapTip.x, 128), kmapCanvasSize.width - 128), top: kmapTip.y, maxHeight: kmapTip.maxHeight }}
            aria-hidden="true"
          >
            {/* 意思相近、併在同一個方框的答案，每一隊的原文都列出來 */}
            {kmapTip.cluster.entries.map((entry, i) => (
              <div className="stu-kmap-tip-item" key={i}>
                <span className="stu-kmap-node-team" style={{ background: avatarColorFor(entry.team) }}>{entry.team}</span>
                <p>{entry.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {buzzList.length === 0 ? (
        emptyText ? <div className="stu-observed-empty">{emptyText}</div> : null
      ) : (
        <div className="stu-kmap-footer">
          <span className="stu-slido-count">{buzzClusters.length} 個答案</span>
          <div className="stu-slido-legend">
            {[...new Set(buzzList.map((e) => e.team))].map((team) => (
              <span className="stu-slido-legend-item" key={team}>
                <span className="stu-slido-legend-dot" style={{ background: avatarColorFor(team) }} />{team}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
