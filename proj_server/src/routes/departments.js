import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { listDepartments } from '../services/departments.js';

const router = Router();
router.use(authRequired);

/** 学院列表（首次访问且表为空时从现有师生/课程库自动建档） */
router.get('/', requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  const rows = await listDepartments(getDb());
  res.json({ code: 0, message: 'success', data: rows });
}));

/** 新增学院 */
router.post('/', requireRole('admin'), asyncHandler(async (req, res) => {
  const name = String(req.body?.name || '').trim();
  if (!name) throw new ApiError(400, '请填写学院名称', 'PARAM_MISSING');

  const db = getDb();
  const dup = await db.find('departments', { name });
  if (dup) throw new ApiError(409, '该学院已存在', 'DEPARTMENT_EXISTS');

  const created = await db.insert('departments', {
    name,
    code: String(req.body?.code || '').trim(),
    description: String(req.body?.description || '').trim(),
  });
  res.json({ code: 0, message: '学院已新增', data: created });
}));

/** 编辑学院：改名时同步更新用户与课程库中的学院字段 */
router.put('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const dept = await db.get('departments', req.params.id);
  if (!dept) throw new ApiError(404, '学院不存在', 'NOT_FOUND');

  const patch = {};
  const name = String(req.body?.name || '').trim();
  if (name && name !== dept.name) {
    const dup = await db.find('departments', { name });
    if (dup) throw new ApiError(409, '该学院名称已存在', 'DEPARTMENT_EXISTS');
    patch.name = name;
  }
  if (req.body?.code !== undefined) patch.code = String(req.body.code || '').trim();
  if (req.body?.description !== undefined) patch.description = String(req.body.description || '').trim();

  const updated = await db.update('departments', dept.id, patch);

  // 学院改名后：
  // 1) 以 departmentId 为主的记录直接同步冗余名称；
  // 2) 历史仅有名称的记录顺带补齐 departmentId。
  if (patch.name) {
    await db.updateWhere('users', { departmentId: dept.id }, { department: patch.name });
    await db.updateWhere('users', { department: dept.name }, { department: patch.name, departmentId: dept.id });
    await db.updateWhere('courseCatalog', { departmentId: dept.id }, { department: patch.name });
    await db.updateWhere('courseCatalog', { department: dept.name }, { department: patch.name, departmentId: dept.id });
  }

  res.json({ code: 0, message: '学院已更新', data: updated });
}));

/** 删除学院：仍有学生或课程时禁止删除，避免产生孤儿数据 */
router.delete('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const dept = await db.get('departments', req.params.id);
  if (!dept) throw new ApiError(404, '学院不存在', 'NOT_FOUND');

  // 同时按 ID 与历史名称统计，避免漏掉尚未回填的旧数据
  const [users, catalog] = await Promise.all([
    db.list('users'),
    db.list('courseCatalog'),
  ]);
  const belongs = (row) => row.departmentId === dept.id || row.department === dept.name;
  const studentCount = users.rows.filter((u) => u.role === 'student' && belongs(u)).length;
  const teacherCount = users.rows.filter((u) => u.role === 'teacher' && belongs(u)).length;
  const courseCount = catalog.rows.filter(belongs).length;
  const majorCount = (await db.list('majors', { where: { departmentId: dept.id } })).rows.length;
  if (studentCount || teacherCount || courseCount || majorCount) {
    throw new ApiError(
      400,
      `该学院下仍有 ${studentCount} 名学生、${teacherCount} 名教师、${courseCount} 门课程、${majorCount} 个专业，请先调整归属后再删除`,
      'DEPARTMENT_IN_USE',
    );
  }

  await db.remove('departments', dept.id);
  res.json({ code: 0, message: '学院已删除', data: null });
}));

// ---------------------------- 专业（学院下的二级组织）----------------------------
/** 某学院下的专业列表 */
router.get('/:id/majors', requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  const db = getDb();
  const dept = await db.get('departments', req.params.id);
  if (!dept) throw new ApiError(404, '学院不存在', 'NOT_FOUND');
  const { rows } = await db.list('majors', {
    where: { departmentId: dept.id },
    orderBy: 'createdAt:asc',
  });
  res.json({ code: 0, message: 'success', data: rows });
}));

/** 新增专业 */
router.post('/:id/majors', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const dept = await db.get('departments', req.params.id);
  if (!dept) throw new ApiError(404, '学院不存在', 'NOT_FOUND');

  const name = String(req.body?.name || '').trim();
  if (!name) throw new ApiError(400, '请填写专业名称', 'PARAM_MISSING');
  const dup = await db.find('majors', { departmentId: dept.id, name });
  if (dup) throw new ApiError(409, '该学院下已存在同名专业', 'MAJOR_EXISTS');

  const created = await db.insert('majors', {
    departmentId: dept.id,
    name,
    code: String(req.body?.code || '').trim(),
    description: String(req.body?.description || '').trim(),
  });
  res.json({ code: 0, message: '专业已新增', data: created });
}));

/** 编辑专业（改名时同步更新该学院下学生/教师的专业冗余字段） */
router.put('/:id/majors/:majorId', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const major = await db.get('majors', req.params.majorId);
  if (!major || major.departmentId !== req.params.id) {
    throw new ApiError(404, '专业不存在', 'NOT_FOUND');
  }

  const patch = {};
  const name = String(req.body?.name || '').trim();
  if (name && name !== major.name) {
    const dup = await db.find('majors', { departmentId: major.departmentId, name });
    if (dup) throw new ApiError(409, '该学院下已存在同名专业', 'MAJOR_EXISTS');
    patch.name = name;
  }
  if (req.body?.code !== undefined) patch.code = String(req.body.code || '').trim();
  if (req.body?.description !== undefined) patch.description = String(req.body.description || '').trim();

  const updated = await db.update('majors', major.id, patch);
  if (patch.name) {
    await db.updateWhere('users', { departmentId: major.departmentId, major: major.name }, { major: patch.name });
  }
  res.json({ code: 0, message: '专业已更新', data: updated });
}));

/** 删除专业（仍有关联学生/教师时禁止删除，避免专业悬空） */
router.delete('/:id/majors/:majorId', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const major = await db.get('majors', req.params.majorId);
  if (!major || major.departmentId !== req.params.id) {
    throw new ApiError(404, '专业不存在', 'NOT_FOUND');
  }
  const users = (await db.list('users')).rows.filter(
    (u) => u.departmentId === major.departmentId && u.major === major.name,
  );
  if (users.length) {
    throw new ApiError(400, `该专业下仍有 ${users.length} 名师生，请先调整其专业后再删除`, 'MAJOR_IN_USE');
  }
  await db.remove('majors', major.id);
  res.json({ code: 0, message: '专业已删除', data: null });
}));

export default router;
