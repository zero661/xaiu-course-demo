import { getDb } from '../db/index.js';

/**
 * 学院数据统一入口。
 * 学院归属以 departments.id 为准，department 名称仅作为冗余展示字段，
 * 改名时不再依赖前端/业务表按名称匹配。
 */

/** 学院表为空时，从现有教师/学生与课程库的学院名自动建档（管理员部门不参与） */
async function seedDepartments(db) {
  const [users, catalog] = await Promise.all([
    db.list('users'),
    db.list('courseCatalog'),
  ]);
  const names = [...new Set(
    [...users.rows.filter((u) => u.role !== 'admin'), ...catalog.rows]
      .map((r) => String(r.department || '').trim())
      .filter(Boolean),
  )];
  for (const name of names) {
    await db.insert('departments', { name, code: '', description: '' });
  }
}

/** 学院列表（按创建顺序） */
export async function listDepartments(db = getDb()) {
  let { rows } = await db.list('departments', { orderBy: 'createdAt:asc' });
  if (!rows.length) {
    await seedDepartments(db);
    rows = (await db.list('departments', { orderBy: 'createdAt:asc' })).rows;
  }
  return rows;
}

/** 学院上下文：列表 + 按 ID / 名称索引 */
export async function getDepartmentContext(db = getDb()) {
  const rows = await listDepartments(db);
  return {
    rows,
    byId: new Map(rows.map((d) => [d.id, d])),
    byName: new Map(rows.map((d) => [String(d.name || '').trim(), d])),
  };
}

/**
 * 把前端传入的学院信息（优先 departmentId，其次 department 名称）解析为权威学院。
 * 返回 { id, name } 或 { error }。
 */
export function resolveDepartment(input, context) {
  const id = String(input?.departmentId ?? input?.department_id ?? '').trim();
  const name = String(input?.department ?? '').trim();

  if (id) {
    const dept = context.byId.get(id);
    if (!dept) return { error: '所选学院不存在，请刷新后重新选择' };
    return { id: dept.id, name: dept.name };
  }
  if (name) {
    const dept = context.byName.get(name);
    if (!dept) return { error: `学院「${name}」不存在，请先在学院管理中新增` };
    return { id: dept.id, name: dept.name };
  }
  return { error: '缺少学院，请先在学院管理中新增并选择所属学院' };
}

/**
 * 为返回给前端的用户/课程补齐 departmentId 与最新学院名称。
 * 历史数据只有名称时，按名称回填 ID，保证页面能用 ID 做筛选。
 */
export function attachDepartment(row, context) {
  if (!row) return row;
  const byId = row.departmentId ? context.byId.get(row.departmentId) : null;
  const byName = !byId && row.department ? context.byName.get(String(row.department).trim()) : null;
  const dept = byId || byName;
  return {
    ...row,
    departmentId: dept?.id || row.departmentId || '',
    department: dept?.name || row.department || '',
  };
}
