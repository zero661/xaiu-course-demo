import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/http.js';
import { cacheGet, cacheSet } from '../services/cache.js';
import { scoreSummary } from '../services/anomaly.js';

const router = Router();
router.use(authRequired);

/** 教师工作台汇总 */
router.get('/teacher/dashboard', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const cacheKey = `stats:dashboard:${req.user.id}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return res.json({ code: 0, message: 'success', data: cached });

  const courses = (await db.list('courses', { where: { teacherId: req.user.id } })).rows;
  const courseIds = courses.map((c) => c.id);
  const tasks = (await db.list('tasks', {})).rows.filter((t) => courseIds.includes(t.courseId));
  const submissions = (await db.list('submissions', {})).rows.filter((s) => tasks.some((t) => t.id === s.taskId));
  const groups = (await db.list('groups', {})).rows.filter((g) => courseIds.includes(g.courseId));

  const pending = submissions.filter((s) => s.status === '待审核');
  const data = {
    courseCount: courses.length,
    studentCount: courses.reduce((a, c) => a + Number(c.students || 0), 0),
    taskCount: tasks.length,
    pendingReview: pending.length,
    avgCompletion: tasks.length ? Math.round(tasks.reduce((a, t) => a + Number(t.completionRate || 0), 0) / tasks.length) : 0,
    groupCount: groups.length,
    trend: tasks.slice(0, 7).map((t) => ({ name: t.name, completionRate: t.completionRate })),
    recentSubmissions: submissions.slice(0, 6).map((s) => ({
      id: s.id, student: s.author, task: tasks.find((t) => t.id === s.taskId)?.name || '', time: s.time, status: s.status,
    })),
  };
  await cacheSet(cacheKey, data, 15);
  res.json({ code: 0, message: 'success', data });
}));

/** 教学监控分析 */
router.get('/teacher/monitor', requireRole('teacher', 'admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const courseId = req.query.courseId;
  const cacheKey = `stats:monitor:${req.user.id}:${courseId || 'all'}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return res.json({ code: 0, message: 'success', data: cached });

  let courses = (await db.list('courses', { where: { teacherId: req.user.id } })).rows;
  if (courseId) courses = courses.filter((c) => c.id === courseId);
  const courseIds = courses.map((c) => c.id);

  const groups = (await db.list('groups', {})).rows.filter((g) => courseIds.includes(g.courseId));
  const tasks = (await db.list('tasks', {})).rows.filter((t) => courseIds.includes(t.courseId));
  const interactions = (await db.list('interactions', {})).rows.filter((i) => courseIds.includes(i.courseId));
  const reviews = (await db.list('peerReviews', {})).rows.filter((r) => courseIds.includes(r.courseId));
  const evaluations = (await db.list('evaluations', {})).rows.filter((e) => courseIds.includes(e.courseId));
  const submissions = (await db.list('submissions', {})).rows.filter((s) => tasks.some((t) => t.id === s.taskId));

  const groupProgress = groups.map((g) => ({
    groupId: g.id, groupName: g.name, completionRate: g.completionRate, score: g.score,
  }));

  const participation = groups.map((g) => {
    const count = interactions.filter((i) => i.groupName === g.name).length;
    return { groupName: g.name, count, rate: Math.min(100, count * 12 + 40) };
  });

  const statusCount = tasks.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});

  const data = {
    groupProgress,
    participation,
    taskStatus: Object.entries(statusCount).map(([name, value]) => ({ name, value })),
    interactionTotal: interactions.length,
    reviewTotal: reviews.length,
    submissionTotal: submissions.length,
    reviewSummary: scoreSummary(reviews.map((r) => Number(r.score))),
    evalSummary: scoreSummary(evaluations.map((e) => Number(e.totalScore))),
    taskCount: tasks.length,
    groupCount: groups.length,
  };
  await cacheSet(cacheKey, data, 20);
  res.json({ code: 0, message: 'success', data });
}));

/** 管理员工作台汇总 */
router.get('/admin/dashboard', requireRole('admin'), asyncHandler(async (req, res) => {
  const db = getDb();
  const cached = await cacheGet('stats:admin:dashboard');
  if (cached) return res.json({ code: 0, message: 'success', data: cached });

  const { rows: allUsers } = await db.list('users', {});
  const teachers = allUsers.filter((u) => u.role === 'teacher');
  const students = allUsers.filter((u) => u.role === 'student');
  const courses = (await db.list('courses', {})).rows;
  const evaluations = (await db.list('evaluations', {})).rows;
  const complaints = (await db.list('complaints', {})).rows;
  const { rows: semesters } = await db.list('semesters', {});
  const enrollments = (await db.list('enrollments', {})).rows;
  const currentSemester = semesters.find((s) => Number(s.isCurrent) === 1) || null;

  const data = {
    teacherCount: teachers.length,
    studentCount: students.length,
    courseCount: courses.length,
    activeCourseCount: courses.filter((c) => c.status === '进行中').length,
    evalCount: evaluations.length,
    complaintPending: complaints.filter((c) => c.status !== '已处理').length,
    semesterCount: semesters.length,
    teachingClassCount: courses.length,
    enrollmentTotal: enrollments.length,
    currentSemester: currentSemester ? {
      id: currentSemester.id, name: currentSemester.name, status: currentSemester.status,
      enrollStart: currentSemester.enrollStart, enrollEnd: currentSemester.enrollEnd,
    } : null,
    recentTeachers: teachers.slice(0, 5).map((t) => ({ id: t.id, name: t.name, department: t.department, createdAt: t.createdAt })),
    recentStudents: students.slice(0, 5).map((s) => ({ id: s.id, name: s.name, className: s.className, createdAt: s.createdAt })),
    courseActivity: courses.map((c) => ({ name: c.name, students: c.students, tasks: c.tasks })),
  };
  await cacheSet('stats:admin:dashboard', data, 15);
  res.json({ code: 0, message: 'success', data });
}));

/** 单课程统计 */
router.get('/course/:id', asyncHandler(async (req, res) => {
  const db = getDb();
  const course = await db.get('courses', req.params.id);
  if (!course) return res.json({ code: 0, message: 'success', data: null });

  const groups = (await db.list('groups', { where: { courseId: course.id } })).rows;
  const tasks = (await db.list('tasks', { where: { courseId: course.id } })).rows;
  const reviews = (await db.list('peerReviews', { where: { courseId: course.id } })).rows;
  res.json({
    code: 0, message: 'success',
    data: {
      course,
      groupCount: groups.length,
      taskCount: tasks.length,
      avgCompletion: tasks.length ? Math.round(tasks.reduce((a, t) => a + Number(t.completionRate || 0), 0) / tasks.length) : 0,
      reviewCount: reviews.length,
    },
  });
}));

export default router;
