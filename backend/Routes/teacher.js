import { Router } from 'express'
import { requireTeacher } from '../Middleware/teacherAuth.js'
import * as teacher from '../Controllers/teacherController.js'

/* 教師端 API（docs/api-teacher-competition.md）。除了註冊、登入，都要帶老師的通行碼 */
const router = Router()

// 1. 帳號
router.post('/teacher/register', teacher.register)
router.post('/teacher/login', teacher.login)
router.get('/teacher/me', requireTeacher, teacher.getMe)
router.patch('/teacher/me', requireTeacher, teacher.updateMe)

// 2. 題庫
router.get('/teacher/issues', requireTeacher, teacher.getIssues)
router.post('/teacher/issues', requireTeacher, teacher.postIssue)
router.get('/teacher/issues/:issueId', requireTeacher, teacher.getIssue)
router.get('/teacher/issues/:issueId/versions', requireTeacher, teacher.getVersions)
router.patch('/teacher/issues/:issueId', requireTeacher, teacher.patchIssue)
router.post('/teacher/issues/:issueId/regenerate-basic-answers', requireTeacher, teacher.regenerateBasicAnswers)
router.post('/teacher/issues/:issueId/fork', requireTeacher, teacher.postFork)
router.patch('/teacher/basic-answers/:basicAnswerId', requireTeacher, teacher.patchBasicAnswer)
router.delete('/teacher/basic-answers/:basicAnswerId', requireTeacher, teacher.removeBasicAnswer)
router.get('/teacher/labels', requireTeacher, teacher.getLabels)

// 3. 競賽
router.post('/teacher/competitions', requireTeacher, teacher.postCompetition)
router.get('/teacher/competitions', requireTeacher, teacher.getCompetitions)
router.get('/teacher/competitions/:competitionId', requireTeacher, teacher.getCompetition)
router.get('/teacher/competitions/:competitionId/monitor', requireTeacher, teacher.getMonitor)
router.get('/teacher/competitions/:competitionId/fourd', requireTeacher, teacher.getFourD)
// 提示要寫在 /:action 前面，不然 hints 會被當成控制動作
router.get('/teacher/competitions/:competitionId/hints', requireTeacher, teacher.getHints)
router.get('/teacher/competitions/:competitionId/results', requireTeacher, teacher.getResults)
router.post('/teacher/competitions/:competitionId/confirm-grading', requireTeacher, teacher.postConfirmGrading)
router.post('/teacher/competitions/:competitionId/hints', requireTeacher, teacher.postHint)
router.post('/teacher/competitions/:competitionId/:action', requireTeacher, teacher.controlAction)

export default router
