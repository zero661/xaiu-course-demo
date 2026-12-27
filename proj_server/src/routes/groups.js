import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';

const router = Router();
router.use(authRequired);

/** 小组列表：?courseId= */
router.get('/', asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.courseId) where.courseId = req.query.courseId;
  const db = getDb();
  const groups = (await db.list('groups', { where })).rows;

  if (req.user.role === 'student') {
    // 返回学生所选课程下的全部小组，并标注是否为成员（前端按课程展示、避免“假小组”）
    const enrolls = (await db.list('enrollments', { where: { studentId: req.user.id } })).rows;
    const courseIds = new Set(enrolls.map((e) => e.courseId));
    const scoped = groups.filter((g) => courseIds.has(g.courseId));
    const out = [];
    for (const g of scoped) {
      const member = await db.find('groupMembers', { groupId: g.id, studentId: req.user.id });
      out.push({
        ...g,
        isMember: Boolean(member),
        myRole: member?.role || '',
        myContribution: Number(member?.contribution || 0),
      });
    }
    return res.json({ code: 0, message: 'success', data: out });
  }

  if (req.user.role === 'teacher') {
    const myCourses = (await db.list('courses', { where: { teacherId: req.user.id } })).rows;
    const ids = new Set(myCourses.map((c) => c.id));
    return res.json({ code: 0, message: 'success', data: groups.filter((g) => ids.has(g.courseId)) });
  }

  res.json({ code: 0, message: 'success', data: groups });
}));

/** 小组详情：成员、任务、消息、提交记录 */
router.get('/:id', asyncHandler(async (req, res) => {
  const db = getDb();
  const group = await db.get('groups', req.params.id);
  if (!group) throw new ApiError(404, '小组不存在', 'NOT_FOUND');

  const [members, messages, commits, subtasks] = await Promise.all([
    db.list('groupMembers', { where: { groupId: group.id } }),
    db.list('groupMessages', { where: { groupId: group.id }, orderBy: 'createdAt:asc' }),
    db.list('groupCommits', { where: { groupId: group.id } }),
    db.list('subtasks', { where: { groupId: group.id } }),
  ]);

  res.json({
    code: 0, message: 'success',
    data: { ...group, members: members.rows, messages: messages.rows, commits: commits.rows, subtasks: subtasks.rows },
  });
}));

/** 创建小组（教师） */
router.post('/', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { courseId, name, leaderId } = req.body || {};
  if (!courseId || !name) throw new ApiError(400, '课程与小组名称不能为空', 'PARAM_MISSING');
  const db = getDb();
  const leader = leaderId ? await db.get('users', leaderId) : null;
  const group = await db.insert('groups', {
    courseId, name,
    leaderId: leader?.id || null, leaderName: leader?.name || '',
    completionRate: 0, score: null, currentTask: '',
  });
  if (leader) {
    await db.insert('groupMembers', {
      groupId: group.id, studentId: leader.id, name: leader.name,
      role: '组长', contribution: 25, online: false,
    });
  }
  await syncGroupCount(db, courseId);
  res.json({ code: 0, message: '小组已创建', data: group });
}));

/** 自动分组：按学生顺序每 n 人一组 */
router.post('/auto-assign', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { courseId, size = 4 } = req.body || {};
  if (!courseId) throw new ApiError(400, '请指定课程', 'PARAM_MISSING');
  const db = getDb();
  const enrolls = (await db.list('enrollments', { where: { courseId } })).rows;
  if (!enrolls.length) throw new ApiError(400, '该课程暂无选课学生', 'EMPTY');

  await db.removeWhere('groups', { courseId });
  const created = [];
  const groupSize = Math.max(1, Number(size));
  for (let i = 0; i < enrolls.length; i += groupSize) {
    const chunk = enrolls.slice(i, i + groupSize);
    const name = `第${Math.floor(i / groupSize) + 1}组`;
    const leaderUser = await db.get('users', chunk[0].studentId);
    const group = await db.insert('groups', {
      courseId, name, leaderId: leaderUser?.id || null, leaderName: leaderUser?.name || '',
      completionRate: 0, score: null, currentTask: '',
    });
    for (let mi = 0; mi < chunk.length; mi += 1) {
      const s = await db.get('users', chunk[mi].studentId);
      await db.insert('groupMembers', {
        groupId: group.id, studentId: chunk[mi].studentId, name: s?.name || chunk[mi].studentName,
        role: mi === 0 ? '组长' : '组员', contribution: mi === 0 ? 30 : 20, online: false,
      });
    }
    created.push(group);
  }
  await syncGroupCount(db, courseId);
  res.json({ code: 0, message: `已自动创建 ${created.length} 个小组`, data: created });
}));

router.put('/:id', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const patch = {};
  for (const k of ['name', 'leaderId', 'leaderName', 'currentTask', 'completionRate', 'score']) {
    if (req.body[k] !== undefined) patch[k] = req.body[k];
  }
  const db = getDb();
  const updated = await db.update('groups', req.params.id, patch);
  if (!updated) throw new ApiError(404, '小组不存在', 'NOT_FOUND');
  // 变更组长时同步成员角色，保证学生端「我的角色」正确
  if (patch.leaderId !== undefined) {
    const members = (await db.list('groupMembers', { where: { groupId: req.params.id } })).rows;
    for (const m of members) {
      const nextRole = m.studentId === patch.leaderId ? '组长' : '组员';
      if (m.role !== nextRole) await db.update('groupMembers', m.id, { role: nextRole });
    }
  }
  res.json({ code: 0, message: '更新成功', data: updated });
}));

router.delete('/:id', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const group = await db.get('groups', req.params.id);
  if (!group) throw new ApiError(404, '小组不存在', 'NOT_FOUND');
  await db.remove('groups', group.id);
  await db.removeWhere('groupMembers', { groupId: group.id });
  await db.removeWhere('groupMessages', { groupId: group.id });
  await syncGroupCount(db, group.courseId);
  res.json({ code: 0, message: '小组已解散', data: null });
}));

/** 成员管理 */
router.post('/:id/members', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const { studentId } = req.body || {};
  const db = getDb();
  const student = await db.get('users', studentId);
  if (!student) throw new ApiError(404, '学生不存在', 'NOT_FOUND');
  const exists = await db.find('groupMembers', { groupId: req.params.id, studentId });
  if (exists) throw new ApiError(409, '该学生已在小组成员中', 'MEMBER_EXISTS');
  const member = await db.insert('groupMembers', {
    groupId: req.params.id, studentId, name: student.name, role: '组员', contribution: 0, online: false,
  });
  res.json({ code: 0, message: '成员已添加', data: member });
}));

router.delete('/:id/members/:memberId', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  await getDb().remove('groupMembers', req.params.memberId);
  res.json({ code: 0, message: '成员已移除', data: null });
}));

/** 学生加入小组 */
router.post('/:id/join', requireRole('student'), asyncHandler(async (req, res) => {
  const db = getDb();
  const group = await db.get('groups', req.params.id);
  if (!group) throw new ApiError(404, '小组不存在', 'NOT_FOUND');
  const exists = await db.find('groupMembers', { groupId: group.id, studentId: req.user.id });
  if (exists) throw new ApiError(409, '你已在该小组中', 'MEMBER_EXISTS');
  // 同一门课程内只能属于一个小组
  const courseGroups = (await db.list('groups', { where: { courseId: group.courseId } })).rows;
  for (const g of courseGroups) {
    const joined = await db.find('groupMembers', { groupId: g.id, studentId: req.user.id });
    if (joined) throw new ApiError(409, `你已加入本课程的「${g.name}」，请先退出原小组`, 'ALREADY_IN_COURSE_GROUP');
  }
  const member = await db.insert('groupMembers', {
    groupId: group.id, studentId: req.user.id, name: req.user.name, role: '组员', contribution: 0, online: true,
  });
  res.json({ code: 0, message: '已加入小组', data: member });
}));

/** 学生退出小组 */
router.post('/:id/leave', requireRole('student'), asyncHandler(async (req, res) => {
  const db = getDb();
  const member = await db.find('groupMembers', { groupId: req.params.id, studentId: req.user.id });
  if (!member) throw new ApiError(404, '你不在该小组中', 'NOT_FOUND');
  await db.remove('groupMembers', member.id);
  res.json({ code: 0, message: '已退出小组', data: null });
}));

// ------------------------- 小组讨论 -------------------------
router.get('/:id/messages', asyncHandler(async (req, res) => {
  const { rows } = await getDb().list('groupMessages', { where: { groupId: req.params.id }, orderBy: 'createdAt:asc' });
  res.json({ code: 0, message: 'success', data: rows });
}));

router.post('/:id/messages', asyncHandler(async (req, res) => {
  const { content } = req.body || {};
  if (!content) throw new ApiError(400, '消息内容不能为空', 'PARAM_MISSING');
  const now = new Date();
  const msg = await getDb().insert('groupMessages', {
    groupId: req.params.id,
    senderId: req.user.id,
    sender: req.user.name,
    content,
    time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    isSelf: true,
  });
  res.json({ code: 0, message: '已发送', data: msg });
}));

/** 协作提交记录 */
router.get('/:id/commits', asyncHandler(async (req, res) => {
  const { rows } = await getDb().list('groupCommits', { where: { groupId: req.params.id } });
  res.json({ code: 0, message: 'success', data: rows });
}));

router.post('/:id/commits', asyncHandler(async (req, res) => {
  const { message, branch, type = 'commit' } = req.body || {};
  if (!message) throw new ApiError(400, '提交说明不能为空', 'PARAM_MISSING');
  const commit = await getDb().insert('groupCommits', {
    groupId: req.params.id, author: req.user.name, message,
    time: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
    type, branch: branch || 'main', status: 'pending',
  });
  res.json({ code: 0, message: '提交成功', data: commit });
}));

async function syncGroupCount(db, courseId) {
  const total = await db.count('groups', { courseId });
  await db.update('courses', courseId, { groups: total });
}

export default router;
