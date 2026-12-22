/*
  讀 AI 回傳的 JSON（4D 評分、答案評分、基本答案共用）。

  Nova 回的 JSON 常常有小錯，而且 temperature 0 時重問一次會得到一模一樣的錯，所以要在程式裡修。
  parseAIJSON 依序試，哪一步成功就用哪一步的結果：
    1. 照原樣解析（大部分的回覆在這步就成功）
    2. 修過再解析：
       - fixEscapes：不合法的反斜線（例如 \u 後面不是 4 個 16 進位數字）
       - repairQuotes：字串裡沒跳脫的英文雙引號（學生原話裡的 "Stay Away"）
       - repairBrackets：括號沒配對好（實測：indicators 陣列最後寫成 ...false}}，少了 ]）、
         最後一個元素後面多的逗號、回覆被截斷時沒關的字串和括號
    3. 回覆被截斷、或 JSON 後面還有別的字：改從第一個 { 取到最後，再修一次
  都失敗才丟錯誤，錯誤訊息開頭是「JSON 修過還是壞掉」。
*/

// 不合法的反斜線改成一般的反斜線字元
export const fixEscapes = (s) => s.replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, "\\\\");

// 字串裡遇到 "，看後面接的是什麼：接 , } ] : 或結尾（逗號後面還要接下一個欄位）才是字串的結尾，
// 其他都當成字串內容，補上 \
export function repairQuotes(s) {
  let out = "", inStr = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (!inStr) { if (c === '"') inStr = true; out += c; continue; }
    if (c === "\\") { out += c + (s[i + 1] ?? ""); i++; continue; }
    if (c !== '"') { out += c; continue; }
    const rest = s.slice(i + 1).trimStart();
    const closes = rest === "" || /^[}\]:]/.test(rest) || /^,\s*["{\[\d\-tfn]/.test(rest);
    if (closes) inStr = false;
    out += closes ? c : '\\"';
  }
  return out;
}

// 照順序記住開了哪些 { [，遇到對不上的右括號就換成「這裡該關的那個」（例如 }} → }]）。
// 用「換掉」不用「補上」：後面還有 "privacy"、"comments" 時，補上的話整個物件會提早結束。
// 也順便：拿掉右括號前多的逗號；最後沒關的字串、括號補上（回覆被截斷時）
export function repairBrackets(s) {
  const stack = [];
  let out = "", inStr = false;
  const closeWith = (c) => { out = out.replace(/,\s*$/, "") + c; };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inStr) {
      out += c;
      if (c === "\\") { out += s[i + 1] ?? ""; i++; }
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "{" || c === "[") stack.push(c === "{" ? "}" : "]");
    else if (c === "}" || c === "]") {
      if (stack.length) closeWith(stack.pop()); // 多出來的右括號（stack 空了）就丟掉
      continue;
    }
    out += c;
  }
  if (inStr) out += '"';
  // 截斷在「"key":」或「"key"」後面的話，這個欄位不完整，拿掉
  out = out.replace(/,\s*"(?:[^"\\]|\\.)*"\s*:?\s*$/, "");
  while (stack.length) closeWith(stack.pop());
  return out;
}

export const repairJSON = (s) => repairBrackets(repairQuotes(fixEscapes(s)));

// text：AI 的原始回覆（前後可能有說明文字或 ```）；what：錯誤訊息裡的名稱
export function parseAIJSON(text, what = "AI") {
  const str = String(text ?? "");
  const start = str.indexOf("{");
  if (start < 0) throw new Error(`${what}沒有回傳 JSON：${str.slice(0, 200)}`);
  const end = str.lastIndexOf("}");
  const candidates = [end > start ? str.slice(start, end + 1) : null, str.slice(start)].filter(Boolean);
  let lastError;
  for (const c of candidates) {
    for (const fix of [(x) => x, repairJSON]) {
      try { return JSON.parse(fix(c)); } catch (e) { lastError = e; }
    }
  }
  throw new Error(`JSON 修過還是壞掉（${what}）：${lastError.message}`);
}
