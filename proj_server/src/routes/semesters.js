import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';

const router = Router();
router.use(authRequired);

const STATUS = ['未开始', '选课中', '进行中', '已结束'];

/** 学期列表（教务处维护，全体可读用于筛选） */
router.get('/', asyncHandler(async (req, res) => {
  const { rows } = await getDb().list('semesters', { orderBy: 'startDate:desc' });
  res.json({ code: 0, message: 'success', data: rows });
}));

/** 新增学期 */
router.post('/', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const { name, academicYear, termNo, startDate, endDate, enrollStart, enrollEnd, status, isCurrent } = req.body || {};
  if (!name) throw new ApiError(400, '学期名称不能为空', 'PARAM_MISSING');
  if (status && !STATUS.includes(status)) throw new ApiError(400, '学期状态不合法', 'PARAM_INVALID');

  const current = Boolean(isCurrent);
  if (current) await db.updateWhere('semesters', { isCurrent: 1 }, { isCurrent: 0 });

  const semester = await db.insert('semesters', {
    name, academicYear: academicYear || '', termNo: Number(termNo) || 1,
    startDate: startDate || '', endDate: endDate || '',
    enrollStart: enrollStart || '', enrollEnd: enrollEnd || '',
    status: status || '未开始', isCurrent: current ? 1 : 0,
  });
  res.json({ code: 0, message: '学期创建成功', data: semester });
}));

/** 更新学期 */
router.put('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const semester = await db.get('semesters', req.params.id);
  if (!semester) throw new ApiError(404, '学期不存在', 'NOT_FOUND');
  if (req.body.status && !STATUS.includes(req.body.status)) {
    throw new ApiError(400, '学期状态不合法', 'PARAM_INVALID');
  }

  const patch = {};
  for (const key of ['name', 'academicYear', 'termNo', 'startDate', 'endDate', 'enrollStart', 'enrollEnd', 'status']) {
    if (req.body[key] !== undefined) patch[key] = req.body[key];
  }
  if (req.body.isCurrent !== undefined) {
    patch.isCurrent = req.body.isCurrent ? 1 : 0;
    if (patch.isCurrent) await db.updateWhere('semesters', { isCurrent: 1 }, { isCurrent: 0 });
  }

  const updated = await db.update('semesters', semester.id, patch);
  // 学期改名后同步教学班冗余字段
  if (patch.name) await db.updateWhere('courses', { semesterId: semester.id }, { semester: patch.name });
  res.json({ code: 0, message: '学期已更新', data: updated });
}));

/** 设为当前学期 */
router.post('/:id/current', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const semester = await db.get('semesters', req.params.id);
  if (!semester) throw new ApiError(404, '学期不存在', 'NOT_FOUND');
  await db.updateWhere('semesters', { isCurrent: 1 }, { isCurrent: 0 });
  const updated = await db.update('semesters', semester.id, { isCurrent: 1 });
  res.json({ code: 0, message: `已将「${semester.name}」设为当前学期`, data: updated });
}));

/** 删除学期 */
router.delete('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const semester = await db.get('semesters', req.params.id);
  if (!semester) throw new ApiError(404, '学期不存在', 'NOT_FOUND');
  const used = await db.count('courses', { semesterId: semester.id });
  if (used > 0) throw new ApiError(400, `该学期下已有 ${used} 个教学班，无法删除`, 'SEMESTER_IN_USE');
  await db.remove('semesters', semester.id);
  res.json({ code: 0, message: '学期已删除', data: null });
}));

export default router;
