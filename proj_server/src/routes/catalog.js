import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { getDepartmentContext, resolveDepartment, attachDepartment } from '../services/departments.js';

const router = Router();
router.use(authRequired);

/** 课程库列表（教务处维护，教师可读）：?keyword=&departmentId=&department= */
router.get('/', requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  const { keyword, department, departmentId } = req.query;
  const db = getDb();
  const context = await getDepartmentContext(db);
  let rows = (await db.list('courseCatalog', { orderBy: 'code:asc' })).rows
    .map((c) => attachDepartment(c, context));
  if (departmentId) rows = rows.filter((c) => c.departmentId === departmentId);
  else if (department) rows = rows.filter((c) => c.department === department);
  if (keyword) rows = rows.filter((c) => c.name.includes(keyword) || c.code.includes(keyword));
  res.json({ code: 0, message: 'success', data: rows });
}));

/** 自动生成课程代码：KC0001、KC0002… 顺序递增，跳过已占用 */
function nextCatalogCode(allCodes) {
  const used = new Set(allCodes);
  let max = 0;
  for (const code of used) {
    const m = /^KC(\d+)$/i.exec(String(code));
    if (m) max = Math.max(max, Number(m[1]));
  }
  let n = max + 1;
  let code = `KC${String(n).padStart(4, '0')}`;
  while (used.has(code)) {
    n += 1;
    code = `KC${String(n).padStart(4, '0')}`;
  }
  return code;
}

/** Excel 批量导入课程库（教务处）：课程代码自动生成，无需在导入表中填写 */
router.post('/import', requireRole('admin'), asyncHandler(async (req, res) => {
  const list = Array.isArray(req.body?.courses) ? req.body.courses : [];
  if (!list.length) throw new ApiError(400, '导入数据为空', 'PARAM_MISSING');

  const db = getDb();
  const existing = (await db.list('courseCatalog')).rows;
  const context = await getDepartmentContext(db);
  const codes = existing.map((c) => c.code);
  const nameSet = new Set(existing.map((c) => c.name));

  const created = [];
  const skipped = [];
  for (const item of list) {
    const name = String(item?.name || '').trim();
    if (!name) {
      skipped.push({ ...item, reason: '缺少课程名称' });
      continue;
    }
    const resolved = resolveDepartment(item, context);
    if (resolved.error) {
      skipped.push({ ...item, reason: resolved.error });
      continue;
    }
    if (nameSet.has(name)) {
      skipped.push({ ...item, reason: '课程名称已存在' });
      continue;
    }
    const code = nextCatalogCode(codes);
    codes.push(code);
    nameSet.add(name);
    const course = await db.insert('courseCatalog', {
      code,
      name,
      credits: Number(item.credits) || 3,
      hours: Number(item.hours) || 48,
      category: item.category || '必修',
      departmentId: resolved.id,
      department: resolved.name,
      description: item.description || '',
    });
    created.push(course);
  }

  res.json({
    code: 0,
    message: `成功导入 ${created.length} 门课程${skipped.length ? `，跳过 ${skipped.length} 条` : ''}`,
    data: { created, skipped },
  });
}));

/** 新增课程（课程库） */
router.post('/', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const { code, name, credits, hours, category, departmentId, department, description } = req.body || {};
  if (!code || !name) throw new ApiError(400, '课程代码与名称不能为空', 'PARAM_MISSING');
  const exists = await db.find('courseCatalog', { code });
  if (exists) throw new ApiError(409, '课程代码已存在', 'CODE_EXISTS');

  // 开课学院必须是学院管理中真实存在的学院
  const context = await getDepartmentContext(db);
  const resolved = resolveDepartment({ departmentId, department }, context);
  if (resolved.error) throw new ApiError(400, resolved.error, 'DEPARTMENT_INVALID');

  const course = await db.insert('courseCatalog', {
    code, name,
    credits: Number(credits) || 3, hours: Number(hours) || 48,
    category: category || '必修',
    departmentId: resolved.id, department: resolved.name,
    description: description || '',
  });
  res.json({ code: 0, message: '课程已加入课程库', data: course });
}));

/** 更新课程库 */
router.put('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courseCatalog', req.params.id);
  if (!course) throw new ApiError(404, '课程不存在', 'NOT_FOUND');
  if (req.body.code && req.body.code !== course.code) {
    const dup = await db.find('courseCatalog', { code: req.body.code });
    if (dup) throw new ApiError(409, '课程代码已存在', 'CODE_EXISTS');
  }
  const patch = {};
  for (const key of ['code', 'name', 'credits', 'hours', 'category', 'description']) {
    if (req.body[key] !== undefined) patch[key] = req.body[key];
  }
  if (req.body.departmentId !== undefined || req.body.department !== undefined) {
    const context = await getDepartmentContext(db);
    const resolved = resolveDepartment(req.body, context);
    if (resolved.error) throw new ApiError(400, resolved.error, 'DEPARTMENT_INVALID');
    patch.departmentId = resolved.id;
    patch.department = resolved.name;
  }
  const updated = await db.update('courseCatalog', course.id, patch);
  // 同步已开教学班的冗余信息
  const sync = {};
  if (patch.name) sync.name = patch.name;
  if (patch.code) sync.code = patch.code;
  if (patch.credits !== undefined) sync.credits = patch.credits;
  if (Object.keys(sync).length) await db.updateWhere('courses', { catalogId: course.id }, sync);
  res.json({ code: 0, message: '课程已更新', data: updated });
}));

/** 删除课程库条目 */
router.delete('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courseCatalog', req.params.id);
  if (!course) throw new ApiError(404, '课程不存在', 'NOT_FOUND');
  const used = await db.count('courses', { catalogId: course.id });
  if (used > 0) throw new ApiError(400, `该课程已开设 ${used} 个教学班，无法删除`, 'CATALOG_IN_USE');
  await db.remove('courseCatalog', course.id);
  res.json({ code: 0, message: '课程已删除', data: null });
}));

export default router;
