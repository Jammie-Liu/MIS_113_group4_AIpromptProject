// 教師端淺色版開關（2026-12-23）：true 時套用 teacher-light.css（跟學生端淺色版同一套色調）；
// 改回 false 就回到原本的深色版，不用刪檔（做法跟學生端 StudentApp.jsx 的 ARENA_LIGHT 一樣）。
// 抽成獨立檔案，是因為除了 TeacherApp.jsx 以外，幾個元件裡寫死的顏色（各組代表色等）也要跟著切換。
export const TEACHER_LIGHT = true
