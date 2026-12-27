import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { broadcast } from '../ws/index.js';

const router = Router();
router.use(authRequired);

/** 互动记录 */
router.get('/', asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.courseId) where.courseId = req.query.courseId;
  const { rows } = await getDb().list('interactions', { where, orderBy: 'createdAt:desc', limit: 100 });
  res.json({ code: 0, message: 'success', data: rows });
}));

/** 记录一次课堂互动（抢答/抽答/展示） */
router.post('/', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { courseId, type, groupName, student, result, score } = req.body || {};
  if (!courseId || !student) throw new ApiError(400, '课程与学生不能为空', 'PARAM_MISSING');
  const record = await getDb().insert('interactions', {
    courseId, type: type || '抢答', groupName: groupName || '', student,
    result: result || '回答正确', score: Number(score || 0),
    time: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });
  res.json({ code: 0, message: '互动记录已保存', data: record });
}));

/** 互动积分排行 */
router.get('/ranking', asyncHandler(async (req, res) => {
  const where = req.query.courseId ? { courseId: req.query.courseId } : {};
  const { rows } = await getDb().list('interactions', { where });
  const map = {};
  for (const r of rows) {
    if (!map[r.student]) map[r.student] = { student: r.student, groupName: r.groupName, score: 0, count: 0 };
    map[r.student].score += Number(r.score || 0);
    map[r.student].count += 1;
  }
  const ranking = Object.values(map).sort((a, b) => b.score - a.score);
  res.json({ code: 0, message: 'success', data: ranking });
}));

/** 开启抢答：教师端调用，同时通过 WebSocket 推送 grab_start */
router.post('/grab/start', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { courseId, question, questionId, mode } = req.body || {};
  if (!courseId || !question) throw new ApiError(400, '课程与题目不能为空', 'PARAM_MISSING');
  const db = getDb();
  const course = await db.get('courses', courseId);
  const enrolls = (await db.list('enrollments', { where: { courseId } })).rows;
  const targetUserIds = enrolls.map((e) => e.studentId);
  if (!targetUserIds.length) throw new ApiError(400, '该教学班暂无学生，无法发起抢答', 'NO_STUDENT');

  const session = await db.insert('grabSessions', {
    courseId, questionId: questionId || `Q${Date.now()}`,
    question, mode: mode || '抢答', status: '进行中',
    winner: null, teacher: req.user.name,
    courseName: course ? `${course.name} ${course.classNo || '01'}班` : '',
    targetUserIds,
    startedAt: new Date().toISOString(),
  });
  // 仅推送给该教学班的学生
  broadcast({
    type: 'grab_start', session, question, mode: session.mode,
    courseId, courseName: session.courseName, teacher: req.user.name,
    targetUserIds, targetGroupId: null,
  });
  res.json({ code: 0, message: '抢答已开始', data: session });
}));

/** 学生抢答：先到先得，广播获胜者 */
router.post('/grab/:id/answer', asyncHandler(async (req, res) => {
  const db = getDb();
  const session = await db.get('grabSessions', req.params.id);
  if (!session) throw new ApiError(404, '抢答会话不存在', 'NOT_FOUND');
  if (session.status !== '进行中') throw new ApiError(400, '抢答已结束', 'GRAB_CLOSED');

  const targets = Array.isArray(session.targetUserIds) ? session.targetUserIds : [];
  if (!targets.includes(req.user.id)) {
    throw new ApiError(403, '你不在本教学班抢答范围内', 'NOT_IN_CLASS');
  }

  const winnerAlready = session.winner;
  if (winnerAlready) {
    return res.json({ code: 0, message: '手慢了，已有同学抢到', data: { winner: winnerAlready, success: false } });
  }

  const updated = await db.update('grabSessions', session.id, {
    winner: req.user.name, winnerId: req.user.id, status: '已抢到',
  });
  broadcast({
    type: 'grab_winner', sessionId: session.id, winner: req.user.name, userId: req.user.id,
    mode: session.mode, courseId: session.courseId, courseName: session.courseName,
    targetUserIds: targets,
  });
  res.json({ code: 0, message: '抢答成功', data: { winner: req.user.name, success: true, session: updated } });
}));

/** 结束抢答 */
router.post('/grab/:id/end', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const session = await db.get('grabSessions', req.params.id);
  if (!session) throw new ApiError(404, '抢答会话不存在', 'NOT_FOUND');
  const updated = await db.update('grabSessions', session.id, { status: '已结束' });
  broadcast({
    type: 'grab_end', sessionId: session.id, winner: session.winner,
    courseId: session.courseId, targetUserIds: session.targetUserIds || [],
  });
  res.json({ code: 0, message: '抢答已结束', data: updated });
}));

/** 抢答历史 */
router.get('/grab/history', asyncHandler(async (req, res) => {
  const where = req.query.courseId ? { courseId: req.query.courseId } : {};
  const { rows } = await getDb().list('grabSessions', { where, orderBy: 'createdAt:desc', limit: 30 });
  res.json({ code: 0, message: 'success', data: rows });
}));

export default router;
