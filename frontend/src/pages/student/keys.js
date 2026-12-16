/*
  中文（注音、倉頡、拼音等）輸入法選字時按的 Enter，瀏覽器也會當成一次 Enter 按鍵傳給網頁。
  如果直接拿來送出，會出兩個問題（2026-12-09 修）：
  1. 字還沒選好就被送出去（按一次 Enter 就送出，而不是像一般輸入框「選字一次、送出一次」）
  2. 送出時輸入框被清空，但輸入法接著把剛選好的字填回去，看起來像「送出了字卻還在」
  所以選字中（isComposing）的 Enter 要忽略。Safari 在選字結束後還會補一個 keyCode 229 的 Enter，也一起忽略。
*/
export function isComposingEnter(e) {
  return e.nativeEvent?.isComposing || e.keyCode === 229;
}

// 真的要送出的 Enter：按的是 Enter、不是輸入法選字中
export function isSubmitEnter(e) {
  return e.key === 'Enter' && !isComposingEnter(e);
}
