import { useState } from 'react'
import Landing from './pages/landing/Landing.jsx'
import StudentApp from './pages/student/StudentApp.jsx'
import TeacherApp from './pages/teacher/TeacherApp.jsx'

/*
  之後接上 react-router-dom 後，這裡會換成 <Routes>/<Route>，
  不同網址對應 src/pages/student、src/pages/teacher 底下的各個畫面元件。
  學生端目前只有首頁＋練習作答頁轉成 React（分階段轉換中），其餘畫面
  （我的課程／競賽紀錄／個人資料／設定／賽場等）仍可參考
  src/prototypes/學生端 這份原型 HTML，之後會陸續轉換。
  打開網站先看到入口首頁（Landing），按 Student／Teacher 進對應的 demo；
  左上角 logo 可以回首頁。
*/
export default function App() {
  const [view, setView] = useState('landing')

  if (view === 'student') return <StudentApp onBack={() => setView('landing')} />
  if (view === 'teacher') return <TeacherApp onBack={() => setView('landing')} />

  return <Landing onStudent={() => setView('student')} onTeacher={() => setView('teacher')} />
}
