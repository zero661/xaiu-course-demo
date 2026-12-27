import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { notifyCourseStudents, createNotification } from '../services/notify.js';
import { broadcast } from '../ws/index.js';

const router = Router();
router.use(authRequired);

/** 通知所有在线客户端任务数据已变更，前端据此自动刷新，无需手动刷新页面 */
function notifyTasksChanged() {
  broadcast({ type: 'data_changed', scope: 'tasks' });
}

const uploadDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

/** multer 默认按 latin1 解析文件名，中文会乱码，这里转回 utf8 */
function decodeOriginalName(name = '') {
  const raw = String(name);
  if (!/[\u00c0-\u00ff]/.test(raw)) return raw;
  try {
    return Buffer.from(raw, 'latin1').toString('utf8');
  } catch {
    return raw;
  }
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}_${crypto.randomBytes(4).toString('hex')}${path.extname(decodeOriginalName(file.originalname))}`),
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
});

/** 任务列表：教师按课程，学生按选课 */
router.get('/', asyncHandler(async (req, res) => {
  const db = getDb();
  const { courseId, status, keyword } = req.query;
  const where = { ...(courseId ? { courseId } : {}), ...(status ? { status } : {}) };
  let tasks = (await db.list('tasks', { where, orderBy: 'createdAt:desc' })).rows;

  if (req.user.role === 'teacher') {
    const courses = (await db.list('courses', { where: { teacherId: req.user.id } })).rows;
    const ids = new Set(courses.map((c) => c.id));
    tasks = tasks.filter((t) => ids.has(t.courseId));
  } else if (req.user.role === 'student') {
    const enrolls = (await db.list('enrollments', { where: { studentId: req.user.id } })).rows;
    const ids = new Set(enrolls.map((e) => e.courseId));
    tasks = tasks.filter((t) => ids.has(t.courseId));
  }
  if (keyword) tasks = tasks.filter((t) => t.name.includes(keyword));

  // 附加课程名称与当前学生的子任务
  const out = [];
  for (const t of tasks) {
    const course = await db.get('courses', t.courseId);
    out.push({ ...t, course: course?.name || '', courseCode: course?.code || '' });
  }
  res.json({ code: 0, message: 'success', data: out });
}));

/** 任务详情（含子任务、提交、互评统计） */
router.get('/:id', asyncHandler(async (req, res) => {
  const db = getDb();
  const task = await db.get('tasks', req.params.id);
  if (!task) throw new ApiError(404, '任务不存在', 'NOT_FOUND');

  const [subtasks, submissions, sessions] = await Promise.all([
    db.list('subtasks', { where: { taskId: task.id } }),
    db.list('submissions', { where: { taskId: task.id }, orderBy: 'createdAt:desc' }),
    db.list('peerReviewSessions', { where: { taskId: task.id } }),
  ]);
  res.json({
    code: 0, message: 'success',
    data: { ...task, subtasks: subtasks.rows, submissions: submissions.rows, reviewSessions: sessions.rows },
  });
}));

/** 创建任务（教师） */
router.post('/', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { courseId, name, chapter, type, priority, difficulty, deadline, startDate, assignee, description, peerReviewOpen, subTaskMode } = req.body || {};
  if (!courseId || !name) throw new ApiError(400, '课程与任务名称不能为空', 'PARAM_MISSING');
  const db = getDb();
  const task = await db.insert('tasks', {
    courseId, name, chapter: chapter || '', type: type || '小组任务',
    priority: priority || '中', difficulty: difficulty || '中等',
    deadline: deadline || '', startDate: startDate || new Date().toISOString().slice(0, 10),
    status: '未开始', completionRate: 0,
    assignee: assignee || '个人', peerReviewOpen: Boolean(peerReviewOpen),
    description: description || '',
    subTaskMode: assignee === '小组' ? (subTaskMode === 'fixed' ? 'fixed' : 'leader') : 'leader',
  });
  const count = await db.count('tasks', { courseId });
  await db.update('courses', courseId, { tasks: count });
  await notifyCourseStudents(db, courseId, '新任务发布', `课程发布了新任务「${name}」，截止时间：${deadline || '未设置'}`, '任务');
  notifyTasksChanged();
  res.json({ code: 0, message: '任务创建成功', data: task });
}));

router.put('/:id', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const allowed = ['name', 'chapter', 'type', 'priority', 'difficulty', 'deadline', 'startDate', 'status', 'completionRate', 'assignee', 'peerReviewOpen', 'description', 'subTaskMode'];
  const patch = {};
  for (const k of allowed) if (req.body[k] !== undefined) patch[k] = req.body[k];
  const updated = await getDb().update('tasks', req.params.id, patch);
  if (!updated) throw new ApiError(404, '任务不存在', 'NOT_FOUND');
  notifyTasksChanged();
  res.json({ code: 0, message: '任务已更新', data: updated });
}));

router.delete('/:id', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const task = await db.get('tasks', req.params.id);
  if (!task) throw new ApiError(404, '任务不存在', 'NOT_FOUND');
  await db.remove('tasks', task.id);
  await db.removeWhere('subtasks', { taskId: task.id });
  await db.removeWhere('submissions', { taskId: task.id });
  notifyTasksChanged();
  res.json({ code: 0, message: '任务已删除', data: null });
}));

// ---------------------------- 子任务 ----------------------------
router.get('/:id/subtasks', asyncHandler(async (req, res) => {
  const { rows } = await getDb().list('subtasks', { where: { taskId: req.params.id } });
  res.json({ code: 0, message: 'success', data: rows });
}));

router.post('/:id/subtasks', asyncHandler(async (req, res) => {
  const db = getDb();
  const taskId = req.params.id;
  const { groupId, groupName, name, difficulty, assignee, deadline, peerReviewOpen, source } = req.body || {};
  if (!name) throw new ApiError(400, '子任务名称不能为空', 'PARAM_MISSING');
  const normalizedSource = source === 'teacher_ref' ? 'teacher_ref' : 'group_local';

  const task = await db.get('tasks', taskId);
  if (!task) throw new ApiError(404, '任务不存在', 'NOT_FOUND');

  // 1. 先插入一条（teacher_ref 或 group_local）
  const sub = await db.insert('subtasks', {
    taskId,
    groupId: normalizedSource === 'teacher_ref' ? null : (groupId || null),
    groupName: normalizedSource === 'teacher_ref' ? '' : (groupName || ''),
    name, difficulty: difficulty || '中等', assignee: assignee || null,
    status: '未开始', deadline: deadline || '', peerReviewOpen: Boolean(peerReviewOpen),
    source: normalizedSource,
  });

  // 2. 如果这是教师参考子任务，且任务是 fixed 模式 → 自动下发到课程所有小组
  if (normalizedSource === 'teacher_ref' && task.subTaskMode === 'fixed') {
    const groups = (await db.list('groups', { where: { courseId: task.courseId } })).rows;
    for (const g of groups) {
      await db.insert('subtasks', {
        taskId, groupId: g.id, groupName: g.name,
        name, difficulty: difficulty || '中等', assignee: null,
        status: '未开始', deadline: deadline || '', peerReviewOpen: Boolean(peerReviewOpen),
        source: 'fixed_local',
      });
    }
  }

  res.json({ code: 0, message: '子任务已创建', data: sub });
  notifyTasksChanged();
}));

/** 组长选用教师参考子任务：为自己小组复制一份 */
router.post('/:id/subtasks/use-ref/:refSubId', asyncHandler(async (req, res) => {
  const db = getDb();
  const taskId = req.params.id;
  const refId = req.params.refSubId;
  const { groupId, groupName } = req.body || {};
  if (!groupId) throw new ApiError(400, '缺少小组信息', 'PARAM_MISSING');

  const ref = await db.get('subtasks', refId);
  if (!ref || ref.taskId !== taskId || ref.source !== 'teacher_ref') {
    throw new ApiError(400, '该参考子任务不存在', 'PARAM_INVALID');
  }

  // 查重：该小组是否已经选用了这条参考
  const exists = await db.find('subtasks', { taskId, groupId, name: ref.name, source: 'group_local' });
  if (exists) throw new ApiError(409, '本组已经选用了这条参考子任务', 'ALREADY_ADDED');

  const sub = await db.insert('subtasks', {
    taskId, groupId, groupName: groupName || '',
    name: ref.name, difficulty: ref.difficulty || '中等', assignee: null,
    status: '未开始', deadline: ref.deadline || '', peerReviewOpen: Boolean(ref.peerReviewOpen),
    source: 'group_local',
  });
  res.json({ code: 0, message: '已选用为小组子任务', data: sub });
  notifyTasksChanged();
}));

/** 认领 / 指派子任务 */
router.post('/subtasks/:subId/claim', asyncHandler(async (req, res) => {
  const db = getDb();
  const sub = await db.get('subtasks', req.params.subId);
  if (!sub) throw new ApiError(404, '子任务不存在', 'NOT_FOUND');
  if (sub.assignee && req.user.role === 'student') {
    throw new ApiError(409, '该子任务已被认领', 'ALREADY_CLAIMED');
  }
  const updated = await db.update('subtasks', sub.id, {
    assignee: req.body?.assignee || req.user.name,
    status: '进行中',
  });
  res.json({ code: 0, message: '认领成功', data: updated });
  notifyTasksChanged();
}));

router.put('/subtasks/:subId', asyncHandler(async (req, res) => {
  const patch = {};
  for (const k of ['name', 'difficulty', 'assignee', 'status', 'deadline', 'peerReviewOpen']) {
    if (req.body[k] !== undefined) patch[k] = req.body[k];
  }
  const updated = await getDb().update('subtasks', req.params.subId, patch);
  if (!updated) throw new ApiError(404, '子任务不存在', 'NOT_FOUND');
  res.json({ code: 0, message: '子任务已更新', data: updated });
  notifyTasksChanged();
}));

router.delete('/subtasks/:subId', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  await getDb().remove('subtasks', req.params.subId);
  res.json({ code: 0, message: '子任务已删除', data: null });
  notifyTasksChanged();
}));

// ---------------------------- 提交与批阅 ----------------------------
router.get('/:id/submissions', asyncHandler(async (req, res) => {
  const where = { taskId: req.params.id };
  if (req.query.groupId) where.groupId = req.query.groupId;
  const { rows } = await getDb().list('submissions', { where, orderBy: 'createdAt:desc' });
  res.json({ code: 0, message: 'success', data: rows });
}));

router.post('/:id/submissions', upload.array('files', 5), asyncHandler(async (req, res) => {
  const { subtaskId, groupId, content } = req.body || {};
  const hasFiles = (req.files || []).length > 0;
  if (!content && !hasFiles) throw new ApiError(400, '请填写提交说明或上传附件', 'PARAM_MISSING');
  const db = getDb();
  const task = await db.get('tasks', req.params.id);
  if (!task) throw new ApiError(404, '任务不存在', 'NOT_FOUND');

  const files = (req.files || []).map((f) => {
    const name = decodeOriginalName(f.originalname);
    return {
      name,
      type: path.extname(name).replace('.', '').toLowerCase() || 'file',
      size: `${(f.size / 1024).toFixed(0)}KB`,
      url: `/uploads/${f.filename}`,
    };
  });

  const submission = await db.insert('submissions', {
    subtaskId: subtaskId || null,
    taskId: task.id,
    groupId: groupId || null,
    author: req.user.name,
    time: new Date().toISOString().slice(0, 16).replace('T', ' '),
    content, status: '待审核', score: null, feedback: '', files,
  });

  if (subtaskId) await db.update('subtasks', subtaskId, { status: '待审核' });
  res.json({ code: 0, message: '提交成功，等待教师批阅', data: submission });
  notifyTasksChanged();
}));

/** 学生撤回自己的提交（撤回后可重做）；教师/管理员也可删除 */
router.delete('/submissions/:subId', asyncHandler(async (req, res) => {
  const db = getDb();
  const sub = await db.get('submissions', req.params.subId);
  if (!sub) throw new ApiError(404, '提交记录不存在', 'NOT_FOUND');
  const isOwner = sub.author === req.user.name;
  if (!isOwner && !['teacher', 'admin'].includes(req.user.role)) {
    throw new ApiError(403, '只能撤回自己的提交', 'FORBIDDEN');
  }
  await db.remove('submissions', sub.id);
  if (sub.subtaskId) await db.update('subtasks', sub.subtaskId, { status: '进行中' });
  res.json({ code: 0, message: '已撤回', data: null });
}));

/** 教师批阅：{ status: 已打回|已通过, score, feedback } */
router.patch('/submissions/:subId/review', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { status, score, feedback } = req.body || {};
  if (!['已打回', '已通过', '已驳回'].includes(status)) throw new ApiError(400, '批阅状态不合法', 'PARAM_INVALID');
  const db = getDb();
  const sub = await db.get('submissions', req.params.subId);
  if (!sub) throw new ApiError(404, '提交记录不存在', 'NOT_FOUND');
  if (sub.status === '已通过') throw new ApiError(409, '该作业已批改通过，不能再次打回或修改状态', 'ALREADY_REVIEWED');

  const updated = await db.update('submissions', sub.id, {
    status, score: score ?? null, feedback: feedback || '',
  });
  if (sub.subtaskId) {
    await db.update('subtasks', sub.subtaskId, { status: status === '已通过' ? '已完成' : '进行中' });
  }
  const author = await db.find('users', { name: sub.author, role: 'student' });
  if (author) {
    await createNotification(db, author.id, '提交已批阅', `「${sub.content.slice(0, 20)}...」${status}${score ? `，得分 ${score}` : ''}`, '任务');
  }
  res.json({ code: 0, message: '批阅完成', data: updated });
  notifyTasksChanged();
}));

/** 任务统计：完成率、分组进度、提交数量 */
router.get('/:id/stats', asyncHandler(async (req, res) => {
  const db = getDb();
  const task = await db.get('tasks', req.params.id);
  if (!task) throw new ApiError(404, '任务不存在', 'NOT_FOUND');

  const subtasks = (await db.list('subtasks', { where: { taskId: task.id } })).rows;
  const submissions = (await db.list('submissions', { where: { taskId: task.id } })).rows;
  const groups = (await db.list('groups', { where: { courseId: task.courseId } })).rows;

  const completed = subtasks.filter((s) => s.status === '已完成').length;
  const groupProgress = groups.map((g) => {
    const gs = subtasks.filter((s) => s.groupId === g.id);
    const done = gs.filter((s) => s.status === '已完成').length;
    return {
      groupId: g.id, groupName: g.name,
      total: gs.length, done,
      rate: gs.length ? Math.round((done / gs.length) * 100) : 0,
      submissions: submissions.filter((s) => s.groupId === g.id).length,
    };
  });

  res.json({
    code: 0, message: 'success',
    data: {
      taskId: task.id,
      subtaskTotal: subtasks.length,
      subtaskCompleted: completed,
      completionRate: subtasks.length ? Math.round((completed / subtasks.length) * 100) : task.completionRate,
      submissionTotal: submissions.length,
      pendingReview: submissions.filter((s) => s.status === '待审核').length,
      groupProgress,
    },
  });
}));

export default router;
