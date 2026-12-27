import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { notifyCourseStudents, createNotification } from '../services/notify.js';

const router = Router();
router.use(authRequired);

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

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(decodeOriginalName(file.originalname));
    cb(null, `${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

/** 字节数 → 可读大小（B / KB / MB） */
function formatSize(bytes) {
  const n = Math.max(0, Number(bytes) || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/** 以磁盘真实文件大小为准修正资料大小（兼容历史错误数据） */
async function withRealSize(row) {
  if (!row) return row;
  const url = String(row.url || '');
  if (!url.startsWith('/uploads/')) return row;
  try {
    const stat = await fs.promises.stat(path.join(uploadDir, path.basename(url)));
    return { ...row, sizeBytes: stat.size, size: formatSize(stat.size) };
  } catch {
    const stored = String(row.size || '');
    return { ...row, size: /^0\.0MB$/i.test(stored) || !stored ? '未知大小' : stored };
  }
}

/** 课程（教学班）列表：管理员看全部 / 教师看自己 / 学生看已选 */
router.get('/', asyncHandler(async (req, res) => {
  const db = getDb();
  const { keyword, status, semester, semesterId } = req.query;
  const where = {};
  if (status) where.status = status;
  if (semester) where.semester = semester;
  if (semesterId) where.semesterId = semesterId;

  let courses;
  if (req.user.role === 'teacher') {
    courses = (await db.list('courses', { where: { ...where, teacherId: req.user.id }, orderBy: 'createdAt:desc' })).rows;
  } else if (req.user.role === 'student') {
    const enrolls = (await db.list('enrollments', { where: { studentId: req.user.id } })).rows;
    const ids = new Set(enrolls.map((e) => e.courseId));
    courses = (await db.list('courses', { where, orderBy: 'createdAt:desc' })).rows.filter((c) => ids.has(c.id));
  } else {
    courses = (await db.list('courses', { where, orderBy: 'createdAt:desc' })).rows;
  }

  if (keyword) {
    courses = courses.filter((c) => c.name.includes(keyword) || c.code.includes(keyword) || c.teacherName.includes(keyword));
  }
  res.json({ code: 0, message: 'success', data: courses });
}));

/** 学生选课中心：当前（或指定）学期可选教学班 */
router.get('/available', requireRole('student'), asyncHandler(async (req, res) => {
  const db = getDb();
  const { rows: semesterRows } = await db.list('semesters', { orderBy: 'startDate:desc' });
  let semesterId = req.query.semesterId;
  if (!semesterId) {
    const preferred = semesterRows.find((s) => Number(s.isCurrent) === 1)
      || semesterRows.find((s) => s.status === '选课中')
      || semesterRows.find((s) => s.status === '进行中');
    semesterId = preferred?.id;
  }
  const semester = semesterId ? semesterRows.find((s) => s.id === semesterId) : null;

  const where = semesterId ? { semesterId } : {};
  let list = (await db.list('courses', { where, orderBy: 'createdAt:asc' })).rows;
  list = list.filter((c) => c.enrollStatus === '开放选课');

  const enrolls = (await db.list('enrollments', { where: { studentId: req.user.id } })).rows;
  const selectedIds = new Set(enrolls.map((e) => e.courseId));

  res.json({
    code: 0, message: 'success',
    data: {
      semester: semester || null,
      semesters: semesterRows,
      courses: list.map((c) => ({
        ...c,
        capacity: Number(c.capacity || 0),
        students: Number(c.students || 0),
        selected: selectedIds.has(c.id),
      })),
    },
  });
}));

/** 学生选课 */
router.post('/:id/select', requireRole('student'), asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courses', req.params.id);
  if (!course) throw new ApiError(404, '教学班不存在', 'NOT_FOUND');
  if (course.enrollStatus !== '开放选课') throw new ApiError(400, '该教学班未开放选课', 'ENROLL_CLOSED');

  if (course.semesterId) {
    const semester = await db.get('semesters', course.semesterId);
    if (semester && !['选课中', '进行中'].includes(semester.status)) {
      throw new ApiError(400, `当前学期状态为「${semester.status}」，暂不可选课`, 'ENROLL_NOT_OPEN');
    }
  }

  const exists = await db.find('enrollments', { courseId: course.id, studentId: req.user.id });
  if (exists) throw new ApiError(409, '你已选择该教学班', 'ALREADY_ENROLLED');

  const enrolled = await db.count('enrollments', { courseId: course.id });
  if (enrolled >= Number(course.capacity || 0)) throw new ApiError(400, '该教学班已满员', 'CAPACITY_FULL');

  await db.insert('enrollments', {
    courseId: course.id, studentId: req.user.id,
    studentName: req.user.name, className: req.user.className || '',
  });
  await db.update('courses', course.id, { students: enrolled + 1 });
  await createNotification(db, course.teacherId, '学生选课',
    `${req.user.name} 选择了「${course.name} ${course.classNo || '01'}班」`, '教务');

  res.json({ code: 0, message: `已选上「${course.name} ${course.classNo || '01'}班」`, data: null });
}));

/** 学生退课 */
router.delete('/:id/select', requireRole('student'), asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courses', req.params.id);
  if (!course) throw new ApiError(404, '教学班不存在', 'NOT_FOUND');

  const enroll = await db.find('enrollments', { courseId: course.id, studentId: req.user.id });
  if (!enroll) throw new ApiError(404, '你未选择该教学班', 'NOT_ENROLLED');

  await db.remove('enrollments', enroll.id);
  const total = await db.count('enrollments', { courseId: course.id });
  await db.update('courses', course.id, { students: total });

  // 同步移出该教学班下的小组
  const groups = (await db.list('groups', { where: { courseId: course.id } })).rows;
  for (const g of groups) {
    await db.removeWhere('groupMembers', { groupId: g.id, studentId: req.user.id });
  }

  res.json({ code: 0, message: `已退选「${course.name} ${course.classNo || '01'}班」`, data: null });
}));

/** 课程详情（含章节、资料、小组、公告） */
router.get('/:id', asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courses', req.params.id);
  if (!course) throw new ApiError(404, '课程不存在', 'NOT_FOUND');

  const [chapters, resources, groups, announcements, tasks] = await Promise.all([
    db.list('chapters', { where: { courseId: course.id }, orderBy: 'orderNo:asc' }),
    db.list('resources', { where: { courseId: course.id } }),
    db.list('groups', { where: { courseId: course.id } }),
    db.list('announcements', { where: { courseId: course.id }, orderBy: 'createdAt:desc' }),
    db.list('tasks', { where: { courseId: course.id }, orderBy: 'createdAt:desc' }),
  ]);

  res.json({
    code: 0,
    message: 'success',
    data: {
      ...course,
      chapters: chapters.rows,
      resources: await Promise.all(resources.rows.map(withRealSize)),
      groups: groups.rows,
      announcements: announcements.rows,
      tasks: tasks.rows,
    },
  });
}));

/** 教务处开课：从课程库创建教学班并指定任课教师 */
router.post('/', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const { catalogId, semesterId, teacherId, classNo, capacity, schedule, classroom, status, enrollStatus, description } = req.body || {};
  if (!catalogId || !semesterId || !teacherId) {
    throw new ApiError(400, '课程、学期、任课教师不能为空', 'PARAM_MISSING');
  }

  const [catalog, semester, teacher] = await Promise.all([
    db.get('courseCatalog', catalogId),
    db.get('semesters', semesterId),
    db.get('users', teacherId),
  ]);
  if (!catalog) throw new ApiError(404, '课程库中不存在该课程', 'CATALOG_NOT_FOUND');
  if (!semester) throw new ApiError(404, '学期不存在', 'SEMESTER_NOT_FOUND');
  if (!teacher || teacher.role !== 'teacher') throw new ApiError(400, '任课教师不存在', 'TEACHER_NOT_FOUND');

  const no = String(classNo || '01').padStart(2, '0');
  const dup = await db.find('courses', { catalogId: catalog.id, semesterId: semester.id, classNo: no });
  if (dup) throw new ApiError(409, `该学期「${catalog.name} ${no}班」已开课`, 'CLASS_EXISTS');

  const course = await db.insert('courses', {
    catalogId: catalog.id, semesterId: semester.id,
    name: catalog.name, code: catalog.code, semester: semester.name, classNo: no,
    teacherId: teacher.id, teacherName: teacher.name, credits: catalog.credits,
    capacity: Number(capacity) || 60, students: 0, groups: 0, tasks: 0,
    schedule: schedule || '', classroom: classroom || '',
    enrollStatus: enrollStatus || '开放选课', status: status || '未开课',
    inviteCode: crypto.randomBytes(3).toString('hex').toUpperCase(),
    description: description || catalog.description || '',
  });
  await createNotification(db, teacher.id, '新教学班',
    `教务处已为您开设「${catalog.name} ${no}班」（${semester.name}）`, '教务');
  res.json({ code: 0, message: '教学班开课成功', data: course });
}));

/** 教务处批量分配课程：{ courseIds: [], className } 或 { courseIds: [], studentIds: [] } */
router.post('/batch-assign', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const courseIds = Array.isArray(req.body?.courseIds) ? req.body.courseIds.filter(Boolean) : [];
  const className = String(req.body?.className || '').trim();
  const studentIds = Array.isArray(req.body?.studentIds) ? req.body.studentIds.filter(Boolean) : [];
  if (!courseIds.length) throw new ApiError(400, '请选择至少一个教学班', 'PARAM_MISSING');
  if (!className && !studentIds.length) throw new ApiError(400, '请选择行政班或输入学号', 'PARAM_MISSING');

  const allStudents = (await db.list('users', { where: { role: 'student' } })).rows;
  let targets = [];
  if (className) {
    targets = allStudents.filter((s) => s.className === className);
  } else {
    const keySet = new Set(studentIds.map((v) => String(v).trim()));
    targets = allStudents.filter((s) => keySet.has(s.id) || keySet.has(s.account) || keySet.has(s.studentId));
  }
  if (!targets.length) throw new ApiError(400, '未匹配到学生，请检查行政班或学号', 'NO_STUDENT');

  const coursesFound = [];
  for (const id of courseIds) {
    const course = await db.get('courses', id);
    if (course) coursesFound.push(course);
  }
  if (!coursesFound.length) throw new ApiError(404, '教学班不存在', 'NOT_FOUND');

  let added = 0;
  let skipped = 0;
  for (const course of coursesFound) {
    const existing = (await db.list('enrollments', { where: { courseId: course.id } })).rows;
    const enrolled = new Set(existing.map((e) => e.studentId));
    for (const s of targets) {
      if (enrolled.has(s.id)) { skipped += 1; continue; }
      await db.insert('enrollments', {
        courseId: course.id, studentId: s.id, studentName: s.name, className: s.className || '',
      });
      added += 1;
    }
    const total = await db.count('enrollments', { where: { courseId: course.id } });
    await db.update('courses', course.id, { students: total });
  }

  res.json({
    code: 0,
    message: `已为 ${coursesFound.length} 个教学班分配 ${targets.length} 名学生（新增 ${added} 条，跳过 ${skipped} 条）`,
    data: { added, skipped, students: targets.length, courses: coursesFound.length },
  });
}));

/** 编辑教学班：管理员可调整教师/排课，教师仅可维护简介与状态 */
router.put('/:id', asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courses', req.params.id);
  if (!course) throw new ApiError(404, '教学班不存在', 'NOT_FOUND');
  if (req.user.role === 'teacher' && course.teacherId !== req.user.id) {
    throw new ApiError(403, '只能编辑自己的教学班', 'FORBIDDEN');
  }

  const patch = {};
  if (req.user.role === 'admin') {
    if (req.body.teacherId && req.body.teacherId !== course.teacherId) {
      const teacher = await db.get('users', req.body.teacherId);
      if (!teacher || teacher.role !== 'teacher') throw new ApiError(400, '任课教师不存在', 'TEACHER_NOT_FOUND');
      patch.teacherId = teacher.id;
      patch.teacherName = teacher.name;
    }
    if (req.body.semesterId && req.body.semesterId !== course.semesterId) {
      const semester = await db.get('semesters', req.body.semesterId);
      if (!semester) throw new ApiError(404, '学期不存在', 'SEMESTER_NOT_FOUND');
      patch.semesterId = semester.id;
      patch.semester = semester.name;
    }
    for (const key of ['classNo', 'capacity', 'schedule', 'classroom', 'enrollStatus', 'status', 'description']) {
      if (req.body[key] !== undefined) patch[key] = req.body[key];
    }
  } else {
    for (const key of ['description', 'status']) {
      if (req.body[key] !== undefined) patch[key] = req.body[key];
    }
  }

  const updated = await db.update('courses', course.id, patch);
  res.json({ code: 0, message: '教学班已更新', data: updated });
}));

router.delete('/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courses', req.params.id);
  if (!course) throw new ApiError(404, '教学班不存在', 'NOT_FOUND');
  await db.remove('courses', course.id);
  await Promise.all([
    db.removeWhere('enrollments', { courseId: course.id }),
    db.removeWhere('chapters', { courseId: course.id }),
    db.removeWhere('resources', { courseId: course.id }),
    db.removeWhere('groups', { courseId: course.id }),
  ]);
  res.json({ code: 0, message: '教学班已撤销', data: null });
}));

// ---------------------------- 章节 ----------------------------
router.get('/:id/chapters', asyncHandler(async (req, res) => {
  const { rows } = await getDb().list('chapters', { where: { courseId: req.params.id }, orderBy: 'orderNo:asc' });
  res.json({ code: 0, message: 'success', data: rows });
}));

router.post('/:id/chapters', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { title, orderNo, parentId } = req.body || {};
  if (!title) throw new ApiError(400, '章节标题不能为空', 'PARAM_MISSING');
  const chapter = await getDb().insert('chapters', {
    courseId: req.params.id, title,
    orderNo: Number(orderNo || 99), parentId: parentId || null,
  });
  res.json({ code: 0, message: '章节已添加', data: chapter });
}));

router.delete('/chapters/:chapterId', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const chapterId = req.params.chapterId;
  // 级联删除：该章节的所有子章节、子章节的子章节... 以及章节下的资料
  const all = [];
  const walk = async (pid) => {
    const children = (await db.list('chapters', { where: { parentId: pid } })).rows;
    for (const c of children) {
      all.push(c.id);
      await walk(c.id);
    }
  };
  all.push(chapterId);
  await walk(chapterId);
  await Promise.all(all.map((id) => db.remove('chapters', id)));
  await db.removeWhere('resources', { chapterId });
  await db.removeWhere('resources', { chapterId: all });
  res.json({ code: 0, message: '章节已删除', data: null });
}));

/** 批量导入章节：{ chapters: [{ title, parentTitle?, orderNo? }] }，按课程+标题+父节点查重 */
router.post('/:id/chapters/import', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const courseId = req.params.id;
  const course = await db.get('courses', courseId);
  if (!course) throw new ApiError(404, '课程不存在', 'NOT_FOUND');

  const list = Array.isArray(req.body?.chapters) ? req.body.chapters : [];
  if (!list.length) throw new ApiError(400, '章节列表为空', 'PARAM_MISSING');

  const existing = (await db.list('chapters', { where: { courseId } })).rows;
  const byTitle = new Map(existing.map((c) => [c.title, c]));

  // 先建好顶层，再建子节点（需要知道父节点的 id）
  const createdMap = new Map(existing.map((c) => [c.title, c.id]));
  const results = { added: 0, skipped: 0, failed: 0, details: [] };

  // 两轮：先顶层（无 parentTitle），再子节点（有 parentTitle）
  const sorted = [...list].sort((a, b) => {
    const pa = (a.parentTitle || '').trim();
    const pb = (b.parentTitle || '').trim();
    if (pa && !pb) return 1;
    if (!pa && pb) return -1;
    return 0;
  });

  for (const raw of sorted) {
    const title = String(raw.title || '').trim();
    if (!title) { results.failed++; results.details.push({ title: '(空)', reason: '标题为空' }); continue; }
    const parentTitle = String(raw.parentTitle || '').trim();
    const orderNo = Number(raw.orderNo || 0);

    // 查重：同课程下 (title + parentId) 唯一
    let parentId = null;
    if (parentTitle) {
      // 父节点可以是刚导入的、或已存在的
      parentId = createdMap.get(parentTitle) || null;
      if (!parentId) {
        results.failed++;
        results.details.push({ title, reason: `父章节「${parentTitle}」不存在或尚未导入` });
        continue;
      }
    }

    const dup = existing.find((c) => c.title === title && (c.parentId || null) === (parentId || null));
    if (dup) {
      results.skipped++;
      results.details.push({ title, reason: '已存在，跳过' });
      continue;
    }

    const ch = await db.insert('chapters', {
      courseId, title,
      orderNo: orderNo || (existing.length + results.added + 1),
      parentId,
    });
    createdMap.set(title, ch.id);
    results.added++;
    results.details.push({ title, reason: '导入成功' });
  }

  res.json({ code: 0, message: `导入完成：新增 ${results.added}，跳过 ${results.skipped}，失败 ${results.failed}`, data: results });
}));

// ---------------------------- 课程资料 ----------------------------
router.get('/:id/resources', asyncHandler(async (req, res) => {
  const { rows } = await getDb().list('resources', { where: { courseId: req.params.id } });
  res.json({ code: 0, message: 'success', data: await Promise.all(rows.map(withRealSize)) });
}));

router.post('/:id/resources', requireRole('teacher', 'admin'), upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, '请选择要上传的文件', 'FILE_MISSING');
  const originalName = decodeOriginalName(req.file.originalname);
  const resource = await getDb().insert('resources', {
    courseId: req.params.id,
    chapterId: req.body.chapterId || null,
    name: originalName,
    type: path.extname(originalName).replace('.', '').toLowerCase() || 'file',
    size: formatSize(req.file.size),
    url: `/uploads/${req.file.filename}`,
    uploader: req.user.name,
    uploadTime: new Date().toISOString().slice(0, 10),
  });
  res.json({ code: 0, message: '上传成功', data: resource });
}));

router.delete('/resources/:resourceId', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  await getDb().remove('resources', req.params.resourceId);
  res.json({ code: 0, message: '资料已删除', data: null });
}));

// ---------------------------- 选课学生 ----------------------------
router.get('/:id/students', asyncHandler(async (req, res) => {
  const db = getDb();
  const enrolls = (await db.list('enrollments', { where: { courseId: req.params.id } })).rows;
  const students = [];
  for (const e of enrolls) {
    const u = await db.get('users', e.studentId);
    if (u) {
      const { password, ...safe } = u;
      students.push({ ...safe, groupName: await findGroupName(db, req.params.id, u.id) });
    }
  }
  res.json({ code: 0, message: 'success', data: students });
}));

/** 导入选课学生（仅教务处）：{ studentIds / className } 或 { students: [{ studentId }] } */
router.post('/:id/students/import', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courses', req.params.id);
  if (!course) throw new ApiError(404, '课程不存在', 'NOT_FOUND');

  const list = Array.isArray(req.body?.students) ? req.body.students : [];
  const className = String(req.body?.className || '').trim();
  const studentIds = Array.isArray(req.body?.studentIds) ? req.body.studentIds.filter(Boolean) : [];
  if (!list.length && !className && !studentIds.length) {
    throw new ApiError(400, '导入名单为空', 'PARAM_MISSING');
  }

  let targets = [];
  if (className || studentIds.length) {
    const allStudents = (await db.list('users', { where: { role: 'student' } })).rows;
    if (className) {
      targets = allStudents.filter((s) => s.className === className);
    } else {
      const keySet = new Set(studentIds.map((v) => String(v).trim()));
      targets = allStudents.filter((s) => keySet.has(s.id) || keySet.has(s.account) || keySet.has(s.studentId));
    }
  } else {
    for (const item of list) {
      const student = await db.find('users', { account: String(item.studentId || item.account || '').trim() });
      if (student) targets.push(student);
    }
  }

  let added = 0;
  for (const student of targets) {
    const exists = await db.find('enrollments', { courseId: course.id, studentId: student.id });
    if (exists) continue;
    await db.insert('enrollments', {
      courseId: course.id, studentId: student.id,
      studentName: student.name, className: student.className,
    });
    added += 1;
  }
  const total = await db.count('enrollments', { courseId: course.id });
  await db.update('courses', course.id, { students: total });
  res.json({ code: 0, message: `成功导入 ${added} 名学生`, data: { added, total } });
}));

/** 移除选课学生（教务处 / 任课教师） */
router.delete('/:id/students/:studentId', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courses', req.params.id);
  if (!course) throw new ApiError(404, '教学班不存在', 'NOT_FOUND');
  if (req.user.role === 'teacher' && course.teacherId !== req.user.id) {
    throw new ApiError(403, '只能管理自己的教学班', 'FORBIDDEN');
  }
  await db.removeWhere('enrollments', { courseId: course.id, studentId: req.params.studentId });
  const groups = (await db.list('groups', { where: { courseId: course.id } })).rows;
  for (const g of groups) {
    await db.removeWhere('groupMembers', { groupId: g.id, studentId: req.params.studentId });
  }
  const total = await db.count('enrollments', { courseId: course.id });
  await db.update('courses', course.id, { students: total });
  res.json({ code: 0, message: '已移出该学生', data: { total } });
}));

/** 发布公告 */
router.post('/:id/announcements', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { title, content } = req.body || {};
  if (!title || !content) throw new ApiError(400, '标题和内容不能为空', 'PARAM_MISSING');
  const db = getDb();
  const ann = await db.insert('announcements', {
    courseId: req.params.id, title, content,
    time: new Date().toISOString().slice(0, 16).replace('T', ' '),
    author: req.user.name,
  });
  await notifyCourseStudents(db, req.params.id, `新公告：${title}`, title, '公告');
  res.json({ code: 0, message: '公告已发布', data: ann });
}));

/** 编辑公告：作者本人、课程教师、管理员均可 */
router.put('/announcements/:annId', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const ann = await db.get('announcements', req.params.annId);
  if (!ann) throw new ApiError(404, '公告不存在', 'NOT_FOUND');

  const course = await db.get('courses', ann.courseId);
  const isAdmin = req.user.role === 'admin';
  const isAuthor = ann.author === req.user.name;
  const isCourseTeacher = course && course.teacherId === req.user.id;
  if (!isAdmin && !isAuthor && !isCourseTeacher) {
    throw new ApiError(403, '没有权限修改该公告', 'FORBIDDEN');
  }

  const { title, content } = req.body || {};
  if (!title || !content) throw new ApiError(400, '标题和内容不能为空', 'PARAM_MISSING');
  const updated = await db.update('announcements', ann.id, {
    title, content, time: new Date().toISOString().slice(0, 16).replace('T', ' '),
  });
  res.json({ code: 0, message: '公告已更新', data: updated });
}));

/** 删除公告：作者本人、课程教师、管理员均可 */
router.delete('/announcements/:annId', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const ann = await db.get('announcements', req.params.annId);
  if (!ann) throw new ApiError(404, '公告不存在', 'NOT_FOUND');

  const course = await db.get('courses', ann.courseId);
  const isAdmin = req.user.role === 'admin';
  const isAuthor = ann.author === req.user.name;
  const isCourseTeacher = course && course.teacherId === req.user.id;
  if (!isAdmin && !isAuthor && !isCourseTeacher) {
    throw new ApiError(403, '没有权限删除该公告', 'FORBIDDEN');
  }

  await db.remove('announcements', ann.id);
  res.json({ code: 0, message: '公告已删除', data: null });
}));

async function findGroupName(db, courseId, studentId) {
  const groups = (await db.list('groups', { where: { courseId } })).rows;
  for (const g of groups) {
    const member = await db.find('groupMembers', { groupId: g.id, studentId });
    if (member) return g.name;
  }
  return '';
}

export default router;
