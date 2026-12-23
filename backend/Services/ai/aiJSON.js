/*
  讀 AI 回傳的 JSON（4D 評分、答案評分、基本答案共用）。

  Nova 回的 JSON 常常有小錯，而且 temperature 0 時重問一次會得到一模一樣的錯，所以要在程式裡處理。
  parseAIJSON 的做法：
    1. 先照標準 JSON 讀（大部分的回覆在這步就成功）
    2. 讀不了就改用 lenientParse「寬鬆地讀」：照 JSON 的結構一層一層讀下去，遇到不合規則的地方用下面的規則判斷
       該怎麼接下去，而不是先改字串再讀（一種錯一種錯去補，補不完）。

  寬鬆讀法的規則（括號＝{ } [ ]）：
    - 逗號可有可無、可以多：少了逗號（}{）、最後多一個逗號（1,]）都照讀
    - 寫錯右括號（該是 ] 寫成 }，實測 ...false}}）：當成「這一層結束」
    - 陣列裡出現「"欄位名稱":」：
        跟前一個物件有一樣的欄位（例如又是 "id"）→ 少了 {，當成新的物件開始
        否則 → 陣列忘了關（實測 ...false},"comments":{...}），陣列到這裡結束
    - 物件裡該出現欄位名稱的地方出現 {：少了 }，這個物件到這裡結束（物件還是空的話＝多一個 {，跳過）
    - 陣列結束後緊接著「, {」：多一個右括號，跳過繼續讀
    - 字串裡沒跳脫的英文雙引號（學生原話裡的 "Stay Away"）：看 " 後面接什麼來判斷是不是字串結尾
    - 不合法的反斜線（\u 後面不是 4 個 16 進位數字）：照字面保留
    - 回覆被截斷：讀到哪算到哪，沒關的都當成結束；寫到一半的物件，它前面完整的欄位會留下
    - 最外層的 { 不見了（開頭直接是 "indicators":）：當成有
    - 值的位置出現「"欄位名稱":」（"privacy":"triggered":false）：少了 {，當成下一層物件
    - 值是物件、後面又接著物件（"indicators":{...},{...}）：少了 [，當成陣列
    - 值是字串或數字、後面又接著同樣的值（"原因":"原因一","原因二"]）：少了 [，當成陣列
    - 兩個字串中間少了逗號（"原因一""原因二"）：照讀
    - 陣列開頭多一個 [、最外層提早出現的右括號（後面還有欄位）：跳過
  都讀不出物件才丟錯誤，錯誤訊息開頭是「JSON 修過還是壞掉」。
*/

const KEY_AHEAD = /^"(?:[^"\\]|\\.)*"\s*:/;
// 下一個是完整的字串（"原因一""原因二" 少了逗號時，用來判斷前一個字串已經結束）
const STRING_AHEAD = /^"(?:[^"\\]|\\.)*"\s*[,\]}]/;
// 下一個是「值」而不是欄位名稱（用來判斷少了 [）
const VALUE_AHEAD = /^\s*,?\s*(?:"(?:[^"\\]|\\.)*"\s*[,\]}]|-?\d|true\b|false\b|null\b)/;
const ESCAPES = { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" };

export function lenientParse(text) {
  const s = String(text);
  let i = 0;
  const peek = () => {
    while (i < s.length && /\s/.test(s[i])) i++;
    return s[i];
  };
  const keyAhead = () => KEY_AHEAD.test(s.slice(i));

  function parseString() {
    i++; // 開頭的 "
    let out = "";
    while (i < s.length) {
      const c = s[i];
      if (c === "\\") {
        const n = s[i + 1];
        if (n in ESCAPES) { out += ESCAPES[n]; i += 2; continue; }
        if (n === "u" && /^[0-9a-fA-F]{4}$/.test(s.slice(i + 2, i + 6))) {
          out += String.fromCharCode(parseInt(s.slice(i + 2, i + 6), 16));
          i += 6;
          continue;
        }
        out += c; // 不合法的反斜線：照字面
        i++;
        continue;
      }
      if (c === '"') {
        // 後面接 , } ] : 、結尾、或下一個欄位名稱，才是字串的結尾；其他都是字串內容
        const rest = s.slice(i + 1).trimStart();
        if (rest === "" || /^[}\]:]/.test(rest) || /^,\s*[,"{\[\]}\d\-tfn]/.test(rest) || KEY_AHEAD.test(rest) || STRING_AHEAD.test(rest)) {
          i++;
          return out;
        }
      }
      out += c;
      i++;
    }
    return out; // 被截斷
  }

  function parseValue() {
    const c = peek();
    if (c === "{") { i++; return parseObject(1); }
    if (c === "[") { i++; return parseArray(); }
    if (c === '"') return parseString();
    const m = s.slice(i).match(/^(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/);
    if (m) {
      i += m[0].length;
      return JSON.parse(m[0]);
    }
    // 看不懂的值：跳到下一個 , } ] 為止
    while (i < s.length && !",}]".includes(s[i])) i++;
    return null;
  }

  // depth 0＝最外層
  function parseObject(depth, obj = {}) {
    for (;;) {
      const c = peek();
      if (c === undefined) return obj;
      if (c === ",") { i++; continue; }
      if (c === "}" || c === "]") {
        i++;
        // 最外層後面還接著「, "欄位名稱":」：最外層不會這麼早結束 → 多一個右括號，跳過
        if (depth === 0 && /^\s*,\s*"(?:[^"\\]|\\.)*"\s*:/.test(s.slice(i))) continue;
        return obj; // 寫錯的右括號也當成這一層結束
      }
      if (c !== '"') {
        if (c === "{" && Object.keys(obj).length === 0) { i++; continue; } // 多一個 {
        if (c === "{" || c === "[") return obj; // 少了 }：下一個東西開始了
        i++; // 看不懂的字：跳過
        continue;
      }
      const key = parseString();
      if (peek() === ":") i++;
      let value = parseValue();
      // "privacy":"triggered":false → 少了 {：值其實是下一層的欄位名稱
      if (typeof value === "string" && peek() === ":") {
        i++;
        value = parseObject(depth + 1, { [value]: parseValue() });
      }
      // "indicators":{...},{...} → 少了 [：後面還接著物件，就是一個陣列
      if (value && typeof value === "object" && !Array.isArray(value) && /^\s*,?\s*\{/.test(s.slice(i))) {
        value = parseArray([value]);
      }
      // "原因":"原因一","原因二"] 或 "items":1,2] → 少了 [：後面還接著同樣的值，就是一個陣列
      if ((typeof value === "string" || typeof value === "number") && VALUE_AHEAD.test(s.slice(i))) {
        value = parseArray([value]);
      }
      obj[key] = value;
    }
  }

  function parseArray(arr = []) {
    for (;;) {
      const c = peek();
      if (c === undefined) return arr;
      if (c === "[" && arr.length === 0) { i++; continue; } // 多一個 [（我們的格式沒有「陣列裡直接放陣列」）
      if (c === ",") { i++; continue; }
      if (c === "]" || c === "}") {
        i++;
        // 物件的陣列，右括號後面還接著「, {」：多一個右括號，後面還有元素，繼續讀
        const last = arr.at(-1);
        if (last && typeof last === "object" && /^\s*,\s*\{/.test(s.slice(i))) continue;
        return arr;
      }
      if (c === '"' && keyAhead()) {
        const save = i;
        const key = parseString();
        i = save;
        const prev = arr.at(-1);
        const sameShape = prev && typeof prev === "object" && !Array.isArray(prev) && key in prev;
        if (arr.length === 0 || sameShape) { arr.push(parseObject(1)); continue; } // 少了 {
        return arr; // 陣列忘了關
      }
      arr.push(parseValue());
    }
  }

  // 從第一個 { 開始讀；如果在它之前就出現「"欄位名稱":」，代表最外層的 { 不見了
  const brace = s.indexOf("{");
  const key = s.search(/"(?:[^"\\]|\\.)*"\s*:/);
  if (key >= 0 && (brace < 0 || key < brace)) {
    i = key;
    return parseObject(0);
  }
  if (brace < 0) return undefined;
  i = brace + 1;
  return parseObject(0);
}

// text：AI 的原始回覆（前後可能有說明文字或 ```）；what：錯誤訊息裡的名稱
export function parseAIJSON(text, what = "AI") {
  const str = String(text ?? "");
  const start = str.indexOf("{");
  const end = str.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try { return JSON.parse(str.slice(start, end + 1)); } catch { /* 往下用寬鬆讀法 */ }
  }
  if (start < 0 && !/"\s*:/.test(str)) throw new Error(`${what}沒有回傳 JSON：${str.slice(0, 200)}`);
  const r = lenientParse(str);
  if (!r || typeof r !== "object" || Object.keys(r).length === 0) {
    throw new Error(`JSON 修過還是壞掉（${what}）：讀不出任何欄位：${str.slice(0, 200)}`);
  }
  return r;
}
