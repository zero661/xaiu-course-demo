import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { detectAbnormalReviews } from '../services/anomaly.js';

const router = Router();
router.use(authRequired);

/** 互评活动列表 */
router.get('/sessions', asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.courseId) where.courseId = req.query.courseId;
  if (req.query.taskId) where.taskId = req.query.taskId;
  const { rows } = await getDb().list('peerReviewSessions', { where, orderBy: 'createdAt:desc' });
  res.json({ code: 0, message: 'success', data: rows });
}));

/** 创建互评活动 */
router.post('/sessions', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { taskId, courseId, title, anonymous, commentRequired, startAt, endAt } = req.body || {};
  if (!taskId || !courseId || !title) throw new ApiError(400, '任务、课程与标题不能为空', 'PARAM_MISSING');
  const session = await getDb().insert('peerReviewSessions', {
    taskId, courseId, title,
    anonymous: anonymous !== false,
    commentRequired: Boolean(commentRequired),
    status: '进行中',
    startAt: startAt || new Date().toISOString().slice(0, 10),
    endAt: endAt || '',
  });
  res.json({ code: 0, message: '互评活动已开启', data: session });
}));

/** 开启 / 结束互评 */
router.patch('/sessions/:id/status', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!['未开始', '进行中', '已结束'].includes(status)) throw new ApiError(400, '状态不合法', 'PARAM_INVALID');
  const updated = await getDb().update('peerReviewSessions', req.params.id, { status });
  if (!updated) throw new ApiError(404, '互评活动不存在', 'NOT_FOUND');
  res.json({ code: 0, message: '状态已更新', data: updated });
}));

/** 学生提交互评（匿名） */
router.post('/submit', asyncHandler(async (req, res) => {
  const { sessionId, toStudent, score, comment } = req.body || {};
  if (!sessionId || !toStudent || score === undefined) throw new ApiError(400, '互评信息不完整', 'PARAM_MISSING');
  if (Number(score) < 0 || Number(score) > 100) throw new ApiError(400, '评分需在 0-100 之间', 'PARAM_INVALID');

  const db = getDb();
  const session = await db.get('peerReviewSessions', sessionId);
  if (!session) throw new ApiError(404, '互评活动不存在', 'NOT_FOUND');
  if (session.status !== '进行中') throw new ApiError(400, '互评活动未开启或已结束', 'SESSION_CLOSED');
  if (session.commentRequired && !comment) throw new ApiError(400, '本次互评必须填写评语', 'COMMENT_REQUIRED');

  const duplicate = await db.find('peerReviews', { sessionId, fromStudent: req.user.name, toStudent });
  if (duplicate) throw new ApiError(409, '您已提交过对该同学的互评', 'DUPLICATE_REVIEW');

  const review = await db.insert('peerReviews', {
    sessionId, taskId: session.taskId, courseId: session.courseId,
    groupId: req.body.groupId || null,
    fromStudent: req.user.name, toStudent,
    score: Number(score), comment: comment || '',
    anonymous: session.anonymous, abnormal: false,
  });
  res.json({ code: 0, message: '互评已提交', data: review });
}));

/** 互评结果 / 矩阵 / 异常检测 */
router.get('/results', asyncHandler(async (req, res) => {
  const db = getDb();
  const { sessionId, taskId } = req.query;
  const where = {};
  if (sessionId) where.sessionId = sessionId;
  if (taskId) where.taskId = taskId;
  const { rows } = await db.list('peerReviews', { where });

  const byTarget = {};
  for (const r of rows) {
    if (!byTarget[r.toStudent]) byTarget[r.toStudent] = [];
    byTarget[r.toStudent].push(r.score);
  }
  const ranking = Object.entries(byTarget)
    .map(([name, scores]) => ({
      name,
      count: scores.length,
      avg: Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)),
      min: Math.min(...scores),
      max: Math.max(...scores),
    }))
    .sort((a, b) => b.avg - a.avg);

  const anomalies = detectAbnormalReviews(rows);

  // 去除匿名信息后的明细
  const details = rows.map((r) => ({
    ...r,
    fromStudent: r.anonymous ? '匿名同学' : r.fromStudent,
  }));

  res.json({ code: 0, message: 'success', data: { total: rows.length, ranking, anomalies, details } });
}));

export default router;
