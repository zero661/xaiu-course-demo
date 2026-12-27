import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { scoreSummary } from '../services/anomaly.js';

const router = Router();
router.use(authRequired);

// ---------------------------- 评教指标 ----------------------------
router.get('/criteria', asyncHandler(async (req, res) => {
  const { rows } = await getDb().list('evalCriteria', {});
  res.json({ code: 0, message: 'success', data: rows });
}));

router.post('/criteria', requireRole('admin'), asyncHandler(async (req, res) => {
  const { name, weight, description } = req.body || {};
  if (!name) throw new ApiError(400, '指标名称不能为空', 'PARAM_MISSING');
  const db = getDb();
  const { rows } = await db.list('evalCriteria', {});
  const total = rows.reduce((a, b) => a + Number(b.weight || 0), 0) + Number(weight || 0);
  if (total > 100) throw new ApiError(400, `权重合计不能超过 100%（当前已占 ${total - Number(weight || 0)}%）`, 'WEIGHT_OVERFLOW');

  const item = await db.insert('evalCriteria', { name, weight: Number(weight || 0), description: description || '' });
  res.json({ code: 0, message: '指标已添加', data: item });
}));

router.put('/criteria/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const patch = {};
  for (const k of ['name', 'weight', 'description']) if (req.body[k] !== undefined) patch[k] = req.body[k];
  if (patch.weight !== undefined) patch.weight = Number(patch.weight);
  const updated = await getDb().update('evalCriteria', req.params.id, patch);
  if (!updated) throw new ApiError(404, '指标不存在', 'NOT_FOUND');
  res.json({ code: 0, message: '指标已更新', data: updated });
}));

router.delete('/criteria/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  await getDb().remove('evalCriteria', req.params.id);
  res.json({ code: 0, message: '指标已删除', data: null });
}));

// ---------------------------- 评教周期 ----------------------------
router.get('/periods', asyncHandler(async (req, res) => {
  const { rows } = await getDb().list('evalPeriods', { orderBy: 'startDate:desc' });
  res.json({ code: 0, message: 'success', data: rows });
}));

router.post('/periods', requireRole('admin'), asyncHandler(async (req, res) => {
  const { startDate, endDate, isActive, anonymousOnly } = req.body || {};
  if (!startDate || !endDate) throw new ApiError(400, '请设置评教起止时间', 'PARAM_MISSING');
  const period = await getDb().insert('evalPeriods', {
    startDate, endDate,
    isActive: isActive !== false,
    anonymousOnly: anonymousOnly !== false,
  });
  res.json({ code: 0, message: '评教周期已保存', data: period });
}));

router.put('/periods/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const patch = {};
  for (const k of ['startDate', 'endDate', 'isActive', 'anonymousOnly']) if (req.body[k] !== undefined) patch[k] = req.body[k];
  const updated = await getDb().update('evalPeriods', req.params.id, patch);
  if (!updated) throw new ApiError(404, '评教周期不存在', 'NOT_FOUND');
  res.json({ code: 0, message: '评教周期已更新', data: updated });
}));

// ---------------------------- 学生评教 ----------------------------
router.get('/my', asyncHandler(async (req, res) => {
  const where = { studentId: req.user.id };
  if (req.query.courseId) where.courseId = req.query.courseId;
  const { rows } = await getDb().list('evaluations', { where });
  res.json({ code: 0, message: 'success', data: rows });
}));

/** 提交评教：scores = { [criterionId]: 分数 }，按指标权重计算总分 */
router.post('/', requireRole('student'), asyncHandler(async (req, res) => {
  const { courseId, periodId, scores, comment } = req.body || {};
  if (!courseId || !scores) throw new ApiError(400, '评教数据不完整', 'PARAM_MISSING');

  const db = getDb();
  const course = await db.get('courses', courseId);
  if (!course) throw new ApiError(404, '课程不存在', 'NOT_FOUND');

  const existing = await db.find('evaluations', { courseId, studentId: req.user.id, periodId: periodId || null });
  if (existing) throw new ApiError(409, '您已完成该课程的评教', 'DUPLICATE_EVAL');

  const criteria = (await db.list('evalCriteria', {})).rows;
  let totalWeighted = 0;
  let weightSum = 0;
  for (const c of criteria) {
    const score = Number(scores[c.id] || 0);
    totalWeighted += score * Number(c.weight || 0);
    weightSum += Number(c.weight || 0);
  }
  const totalScore = weightSum ? Number((totalWeighted / weightSum).toFixed(1)) : 0;

  const evaluation = await db.insert('evaluations', {
    courseId, teacherId: course.teacherId, studentId: req.user.id,
    periodId: periodId || null, scores, totalScore,
    comment: comment || '', anonymous: true,
    time: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });
  res.json({ code: 0, message: '评教提交成功，感谢您的反馈', data: evaluation });
}));

/** 评教记录（教师看本人 / 管理员看全部） */
router.get('/', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const where = {};
  if (req.query.courseId) where.courseId = req.query.courseId;
  if (req.user.role === 'teacher') where.teacherId = req.user.id;
  const { rows } = await db.list('evaluations', { where, orderBy: 'createdAt:desc' });
  res.json({ code: 0, message: 'success', data: rows });
}));

/** 评教统计（教师看本人 / 管理员看全部） */
router.get('/stats', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const where = {};
  if (req.query.courseId) where.courseId = req.query.courseId;
  if (req.user.role === 'teacher') where.teacherId = req.user.id;
  if (req.query.teacherId) where.teacherId = req.query.teacherId;

  const { rows } = await db.list('evaluations', { where });
  const scores = rows.map((r) => Number(r.totalScore));
  const summary = scoreSummary(scores);

  const byCourse = {};
  for (const r of rows) {
    if (!byCourse[r.courseId]) byCourse[r.courseId] = { courseId: r.courseId, scores: [], comments: [] };
    byCourse[r.courseId].scores.push(Number(r.totalScore));
    if (r.comment) byCourse[r.courseId].comments.push(r.comment);
  }
  const courses = Object.values(byCourse).map((c) => ({
    courseId: c.courseId,
    count: c.scores.length,
    avg: Number((c.scores.reduce((a, b) => a + b, 0) / c.scores.length).toFixed(1)),
    comments: c.comments,
  }));

  res.json({ code: 0, message: 'success', data: { total: rows.length, summary, courses } });
}));

// ---------------------------- 教学投诉 ----------------------------
router.get('/complaints', asyncHandler(async (req, res) => {
  const db = getDb();
  const where = {};
  if (req.user.role === 'student') where.studentId = req.user.id;
  if (req.user.role === 'teacher') where.teacherId = req.user.id;
  if (req.query.status) where.status = req.query.status;
  const { rows } = await db.list('complaints', { where, orderBy: 'createdAt:desc' });
  res.json({ code: 0, message: 'success', data: rows });
}));

router.post('/complaints', requireRole('student'), asyncHandler(async (req, res) => {
  const { courseId, content } = req.body || {};
  if (!content) throw new ApiError(400, '请填写投诉内容', 'PARAM_MISSING');
  const db = getDb();
  const course = courseId ? await db.get('courses', courseId) : null;
  const item = await db.insert('complaints', {
    studentId: req.user.id, studentName: req.user.name,
    courseId: courseId || null,
    teacherId: course?.teacherId || null,
    teacherName: course?.teacherName || '',
    content, status: '待处理', reply: '',
  });
  res.json({ code: 0, message: '投诉已提交，教务处将尽快处理', data: item });
}));

router.patch('/complaints/:id', requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  const { status, reply } = req.body || {};
  const patch = {};
  if (status) patch.status = status;
  if (reply !== undefined) patch.reply = reply;
  const updated = await getDb().update('complaints', req.params.id, patch);
  if (!updated) throw new ApiError(404, '投诉记录不存在', 'NOT_FOUND');
  res.json({ code: 0, message: '处理结果已保存', data: updated });
}));

export default router;
