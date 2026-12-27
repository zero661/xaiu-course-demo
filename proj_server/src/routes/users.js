import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError, pageParams } from '../utils/http.js';
import { createNotification } from '../services/notify.js';
import { getDepartmentContext, resolveDepartment, attachDepartment } from '../services/departments.js';

const router = Router();
router.use(authRequired);

/** 从学号推断年级：2021001 → 2021级 */
function inferGrade(account) {
  const m = /^(\d{4})/.exec(String(account || ''));
  return m ? `${m[1]}级` : '';
}

/** 用户列表（管理员）：?role=teacher|student&keyword=&status=&page=&pageSize= */
router.get('/', requireRole('admin'), asyncHandler(async (req, res) => {
  const { role, keyword, status } = req.query;
  const { page, pageSize, limit, offset } = pageParams(req.query);
  const where = {};
  if (role) where.role = role;
  if (status) where.status = status;

  const db = getDb();
  const [{ rows }, context] = await Promise.all([
    db.list('users', { where, orderBy: 'createdAt:desc' }),
    getDepartmentContext(db),
  ]);
  const filtered = keyword
    ? rows.filter((u) => u.name.includes(keyword) || u.account.includes(keyword) || (u.workId || '').includes(keyword) || (u.studentId || '').includes(keyword))
    : rows;

  const paged = filtered.slice(offset, offset + limit).map(({ password, ...u }) => {
    const enriched = attachDepartment(u, context);
    return {
      ...enriched,
      // 历史数据可能没有 grade 字段，统一按学号前 4 位推断，保证层级筛选可用
      grade: enriched.grade || (enriched.role === 'student' ? inferGrade(enriched.studentId || enriched.account) : ''),
    };
  });
  res.json({ code: 0, message: 'success', data: { list: paged, total: filtered.length, page, pageSize } });
}));

/** 新增用户（管理员：教师/学生/管理员） */
router.post('/', requireRole('admin'), asyncHandler(async (req, res) => {
  const { account, name, role, password, workId, studentId, email, phone, departmentId, department, className, grade, major } = req.body || {};
  if (!account || !name || !role) throw new ApiError(400, '账号、姓名、角色不能为空', 'PARAM_MISSING');

  const db = getDb();
  const exists = await db.find('users', { account });
  if (exists) throw new ApiError(409, '账号已存在', 'ACCOUNT_EXISTS');

  // 教师/学生必须归属到学院表中真实存在的学院（以 ID 为准）
  let departmentInfo = { id: '', name: '' };
  if (role !== 'admin') {
    const context = await getDepartmentContext(db);
    const resolved = resolveDepartment({ departmentId, department }, context);
    if (resolved.error) throw new ApiError(400, resolved.error, 'DEPARTMENT_INVALID');
    departmentInfo = resolved;
  } else if (department) {
    departmentInfo = { id: '', name: String(department).trim() };
  }

  const user = await db.insert('users', {
    account, name, role,
    password: await bcrypt.hash(password || '123456', 10),
    workId: workId || (role === 'teacher' ? account : ''),
    studentId: studentId || (role === 'student' ? account : ''),
    email: email || '', phone: phone || '',
    departmentId: departmentInfo.id, department: departmentInfo.name,
    className: className || '',
    grade: grade || (role === 'student' ? inferGrade(account) : ''),
    major: major || '',
    status: '启用', avatar: '',
  });
  const { password: _p, ...safe } = user;
  res.json({ code: 0, message: '新增成功', data: safe });
}));

/** 批量导入用户：{ role: 'teacher'|'student', students|teachers|users: [{ name, studentId|workId, className?, departmentId?, department?, email?, phone? }] } */
router.post('/import', requireRole('admin'), asyncHandler(async (req, res) => {
  const role = req.body?.role === 'teacher' ? 'teacher' : 'student';
  const source = req.body?.users || req.body?.teachers || req.body?.students;
  const list = Array.isArray(source) ? source : [];
  if (!list.length) throw new ApiError(400, '导入数据为空', 'PARAM_MISSING');

  const db = getDb();
  // 以学院 ID/名称为准逐行解析，杜绝「工学院」这类不存在的学院被导入
  const context = await getDepartmentContext(db);
  const created = [];
  const skipped = [];
  for (const item of list) {
    const account = String(
      item.account || item.studentId || item.workId || ''
    ).trim();
    const name = String(item.name || '').trim();
    const className = String(item.className || '').trim();
    if (!account || !name) {
      skipped.push({ ...item, reason: '缺少姓名或账号' });
      continue;
    }
    if (role === 'student' && !className) {
      skipped.push({ ...item, reason: '缺少班级，学生必须归属到具体行政班' });
      continue;
    }
    const resolved = resolveDepartment(item, context);
    if (resolved.error) {
      skipped.push({ ...item, reason: resolved.error });
      continue;
    }
    const exists = await db.find('users', { account });
    if (exists) {
      skipped.push({ ...item, reason: '账号已存在' });
      continue;
    }
    const user = await db.insert('users', {
      account, name, role,
      password: await bcrypt.hash(String(item.password || '123456'), 10),
      studentId: role === 'student' ? account : '',
      workId: role === 'teacher' ? account : '',
      email: item.email || '', phone: item.phone || '',
      departmentId: resolved.id, department: resolved.name,
      className,
      grade: item.grade || (role === 'student' ? inferGrade(account) : ''),
      major: item.major || '',
      status: '启用', avatar: '',
    });
    const { password: _p, ...safe } = user;
    created.push(safe);
  }
  res.json({ code: 0, message: `成功导入 ${created.length} 条`, data: { created, skipped } });
}));

/** 个人资料（学生/教师）：只允许改基础资料，学院归属由教务处维护 */
router.put('/profile', asyncHandler(async (req, res) => {
  const db = getDb();
  const allowed = ['name', 'email', 'phone', 'avatar'];
  const patch = {};
  for (const key of allowed) if (req.body[key] !== undefined) patch[key] = req.body[key];
  const updated = await db.update('users', req.user.id, patch);
  const { password, ...safe } = updated;
  res.json({ code: 0, message: '资料已更新', data: safe });
}));

router.put('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const user = await db.get('users', req.params.id);
  if (!user) throw new ApiError(404, '用户不存在', 'NOT_FOUND');

  const allowed = ['name', 'email', 'phone', 'className', 'grade', 'major', 'status', 'avatar', 'workId', 'studentId'];
  const patch = {};
  for (const key of allowed) if (req.body[key] !== undefined) patch[key] = req.body[key];

  // 调整学院时同样必须落在真实学院上，并同时写入 ID 与最新名称
  if (req.body.departmentId !== undefined || req.body.department !== undefined) {
    if (user.role === 'admin') {
      patch.departmentId = '';
      patch.department = String(req.body.department || '').trim();
    } else {
      const context = await getDepartmentContext(db);
      const resolved = resolveDepartment(req.body, context);
      if (resolved.error) throw new ApiError(400, resolved.error, 'DEPARTMENT_INVALID');
      patch.departmentId = resolved.id;
      patch.department = resolved.name;
    }
  }

  patch.updatedAt = new Date().toISOString();

  const updated = await db.update('users', req.params.id, patch);
  const { password, ...safe } = updated;
  res.json({ code: 0, message: '更新成功', data: safe });
}));

/** 启用 / 停用 */
router.patch('/:id/status', requireRole('admin'), asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!['启用', '停用'].includes(status)) throw new ApiError(400, '状态值不合法', 'PARAM_INVALID');
  const updated = await getDb().update('users', req.params.id, { status });
  if (!updated) throw new ApiError(404, '用户不存在', 'NOT_FOUND');
  res.json({ code: 0, message: `已${status}`, data: null });
}));

/** 重置密码为 123456 */
router.post('/:id/reset-password', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const user = await db.get('users', req.params.id);
  if (!user) throw new ApiError(404, '用户不存在', 'NOT_FOUND');
  const newPassword = req.body?.password || '123456';
  await db.update('users', user.id, { password: await bcrypt.hash(newPassword, 10) });
  await createNotification(db, user.id, '密码已重置', `您的登录密码已被管理员重置为：${newPassword}`, '系统');
  res.json({ code: 0, message: '密码重置成功', data: { password: newPassword } });
}));

router.delete('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const user = await db.get('users', req.params.id);
  if (!user) throw new ApiError(404, '用户不存在', 'NOT_FOUND');
  if (user.role === 'admin') throw new ApiError(400, '不能删除管理员账号', 'FORBIDDEN');
  await db.remove('users', user.id);
  await db.removeWhere('enrollments', { studentId: user.id });
  res.json({ code: 0, message: '删除成功', data: null });
}));

export default router;
