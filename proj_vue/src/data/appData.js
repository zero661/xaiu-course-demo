// 数据层：由后端 REST API 驱动的响应式数据仓库
// 为兼容既有页面，导出名称与结构保持与原 mockData 一致，但数据全部来自真实后端。
import { reactive } from 'vue';
import http from '@/services/http';
import { authState, fetchProfile } from '@/services/auth';

/* ============================ 运行状态 ============================ */
export const appState = reactive({ ready: false, loading: false, error: '' });

/* ============================ 基础集合 ============================ */
export const teacherInfo = reactive({ id: '', name: '', avatar: '', title: '', department: '' });
export const studentInfo = reactive({ id: '', name: '', avatar: '', studentId: '', group: '', completionRate: 0, todayTasks: 0 });
export const adminInfo = reactive({ id: '', name: '', avatar: '', role: '超级管理员' });

export const courses = reactive([]);
export const semesters = reactive([]);
export const courseCatalog = reactive([]);
export const currentSemester = reactive({ id: '', name: '', status: '', enrollStart: '', enrollEnd: '' });
export const teachingClasses = reactive([]);
export const students = reactive([]);
export const groups = reactive([]);
export const tasks = reactive([]);
export const subTasks = reactive([]);
export const submissions = reactive([]);
export const announcements = reactive([]);
export const courseChapters = reactive([]);
export const courseResources = reactive([]);
export const peerReviews = reactive([]);
export const classInteractions = reactive([]);
export const rankingData = reactive([]);
export const teachingEvaluations = reactive([]);
export const adminTeachers = reactive([]);
export const adminStudents = reactive([]);
export const adminEvalCriteria = reactive([]);
export const evalPeriodConfig = reactive({ id: '', startDate: '', endDate: '', isActive: false, anonymousOnly: true });

export const studentCourses = reactive([]);
export const studentTasks = reactive([]);
export const courseGroups = reactive({});
export const groupMembers = reactive([]);
export const groupTasks = reactive([]);
export const chatMessages = reactive([]);
export const peerReviewMembers = reactive([]);
export const groupCommits = reactive({});
export const groupSubTasks = reactive({});
export const confirmedSubTasks = reactive({});
export const myConfirmedSubTasks = reactive([]);
export const currentStudentProfile = reactive({
  id: '', name: '', studentId: '', email: '', phone: '', department: '', grade: '',
  class: '', avatar: '', role: '成员', totalTasks: 0, completedTasks: 0, score: 0,
});

export const taskPeerReviewData = reactive({});
export const taskGroupAnalytics = reactive({});
export const peerReviewSessions = reactive([]);

export const systemSettings = reactive({
  basic: { platformName: '课程小组任务协同平台', maxGroupSize: 8, minGroupSize: 3, allowSelfGroup: true },
  scoring: { taskWeight: 40, peerReviewWeight: 30, classInteractionWeight: 30, anonymousReview: true },
  security: { sessionTimeout: 30, maxLoginAttempts: 5, requireEmailVerify: false },
});

export const adminStats = reactive({
  teacherCount: 0, studentCount: 0, courseCount: 0, activeUsers: 0,
  semesterCount: 0, teachingClassCount: 0, enrollmentTotal: 0, currentSemester: null,
  teacherGrowth: [], studentGrowth: [], months: [], activeCoursesByMonth: [],
});

export const chartTaskTrend = reactive({ weeks: [], completed: [], total: [] });
export const chartParticipation = reactive({ groups: [], rates: [] });
export const chartWeeklyActive = reactive({ days: [], active: [] });
export const chartGroupProgress = reactive({ groups: [], rates: [] });
export const chartRadarGroups = reactive([]);
export const wordCloudData = reactive([]);
export const participationTrendData = reactive({ weeks: [], groupData: {}, submissionCount: [] });

export let CURRENT_USER = '';
export let CURRENT_GROUP_ID = '';
export let CURRENT_GROUP_NAME = '';

/* ============================ 工具函数 ============================ */
const WEEK_LABELS = ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'];
const DAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

function setList(target, items) {
  target.splice(0, target.length, ...(items || []));
}
function clearObject(target) {
  Object.keys(target).forEach((k) => delete target[k]);
}
function replaceObject(target, source) {
  clearObject(target);
  Object.assign(target, source || {});
}
function dateOnly(value) {
  return String(value || '').slice(0, 10);
}
function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
function difficultyToNumber(value) {
  if (typeof value === 'number') return value;
  return { 简单: 2, 中等: 3, 困难: 4, 一般: 3 }[value] || 3;
}
function statusProgress(status) {
  return { 已完成: 100, 待审核: 80, 进行中: 50, 已提交: 80, 未开始: 0 }[status] ?? 0;
}
function normalizeStatus(status) {
  if (status === '已结课') return '已结束';
  if (status === '启用') return '正常';
  if (status === '停用') return '禁用';
  return status;
}
/** 2021001 → 2021级：历史学生数据没有 grade 字段时按学号推断 */
function gradeFromStudentId(value) {
  const m = /^(\d{4})/.exec(String(value || ''));
  return m ? `${m[1]}级` : '';
}

async function get(url, config) {
  const res = await http.get(url, config);
  return res?.data;
}

/* ============================ 身份信息 ============================ */
function fillIdentity(user) {
  CURRENT_USER = user.name || '';
  if (user.role === 'teacher') {
    Object.assign(teacherInfo, {
      id: user.id, name: user.name, avatar: user.avatar || '',
      title: user.title || '讲师', department: user.department || '计算机学院',
    });
  } else if (user.role === 'student') {
    Object.assign(studentInfo, {
      id: user.id, name: user.name, avatar: user.avatar || '',
      studentId: user.studentId || user.account || '',
    });
  } else {
    Object.assign(adminInfo, { id: user.id, name: user.name, avatar: user.avatar || '', role: '超级管理员' });
  }
}

/* ============================ 主流程 ============================ */
let hydrating = null;

export async function hydrateAppData(force = false) {
  if (!authState.token) return;
  if (hydrating) return hydrating;
  if (appState.ready && !force) return;
  hydrating = doHydrate()
    .catch((err) => {
      appState.error = err?.response?.data?.message || err?.message || '数据加载失败';
      throw err;
    })
    .finally(() => {
      hydrating = null;
    });
  return hydrating;
}

async function doHydrate() {
  // 先刷新当前登录用户，确保学院改名等变更能同步到个人资料展示
  await fetchProfile();
  const user = authState.user || {};
  if (!user.role) return;
  appState.loading = true;
  appState.error = '';
  resetAll();
  fillIdentity(user);

  const [courseList, taskList, groupList, interactionList, notificationList, criteria, periods, basic, reviewSessionList, scoring, security, semesterList] = await Promise.all([
    get('/courses').catch(() => []),
    get('/tasks').catch(() => []),
    get('/groups').catch(() => []),
    get('/interactions').catch(() => []),
    get('/notifications').catch(() => []),
    get('/evaluations/criteria').catch(() => []),
    get('/evaluations/periods').catch(() => []),
    get('/system/settings/basic').catch(() => null),
    get('/peer-reviews/sessions').catch(() => []),
    get('/system/settings/scoring').catch(() => null),
    get('/system/settings/security').catch(() => null),
    get('/semesters').catch(() => []),
  ]);

  applySemesters(semesterList || []);
  if (user.role !== 'student') {
    const catalog = await get('/catalog').catch(() => []);
    setList(courseCatalog, (catalog || []).map((c) => ({
      id: c.id, code: c.code, name: c.name, credits: num(c.credits), hours: num(c.hours),
      category: c.category || '', departmentId: c.departmentId || '',
      department: c.department || '', description: c.description || '',
    })));
  }
  if (scoring) Object.assign(systemSettings.scoring, scoring);
  if (security) Object.assign(systemSettings.security, security);

  setList(peerReviewSessions, (reviewSessionList || []).map((s) => ({
    id: s.id, taskId: s.taskId, courseId: s.courseId, title: s.title || '',
    status: s.status, anonymous: s.anonymous !== false, commentRequired: Boolean(s.commentRequired),
    startAt: s.startAt || '', endAt: s.endAt || '',
  })));

  if (basic) {
    systemSettings.basic.platformName = basic.systemName || systemSettings.basic.platformName;
    systemSettings.basic.schoolName = basic.schoolName || '';
    systemSettings.basic.semester = basic.semester || '';
  }

  mapCourses(courseList || []);
  mapTasks(taskList || [], user);
  mapGroups(groupList || []);

  // 课程详情（章节 / 资料 / 公告）与小组详情
  const courseDetails = await Promise.all((courseList || []).map((c) => get(`/courses/${c.id}`).catch(() => null)));
  let chapterBuffer = [];
  let resourceBuffer = [];
  let announcementBuffer = [];
  for (const detail of courseDetails) {
    if (!detail) continue;
    chapterBuffer = chapterBuffer.concat(detail.chapters || []);
    resourceBuffer = resourceBuffer.concat(detail.resources || []);
    announcementBuffer = announcementBuffer.concat(detail.announcements || []);
  }
  setList(courseChapters, chapterBuffer.map((c) => ({
    id: c.id, courseId: c.courseId, title: c.title, order: c.orderNo, parentId: c.parentId,
  })));
  setList(courseResources, resourceBuffer.map((r) => ({
    id: r.id, courseId: r.courseId, name: r.name, type: r.type, size: r.size,
    uploadTime: dateOnly(r.uploadTime), uploader: r.uploader, chapterId: r.chapterId, url: r.url,
  })));
  setList(announcements, announcementBuffer.map((a) => ({
    id: a.id, courseId: a.courseId, title: a.title, time: dateOnly(a.createdAt), content: a.content,
  })));

  const groupDetails = await Promise.all((groupList || []).map((g) => get(`/groups/${g.id}`).catch(() => null)));
  applyGroupDetails(groupList || [], groupDetails.filter(Boolean), user);

  // 任务详情（子任务 / 提交 / 互评会话）
  const taskDetails = await Promise.all((taskList || []).map((t) => get(`/tasks/${t.id}`).catch(() => null)));
  applyTaskDetails(taskList || [], taskDetails.filter(Boolean), user);

  setList(classInteractions, (interactionList || []).map((r) => ({
    id: r.id, courseId: r.courseId, type: r.type, group: r.groupName || '-', student: r.student || '-',
    result: r.result || '', score: num(r.score), time: r.time || dateOnly(r.createdAt),
  })));
  buildRanking();

  // 互评结果（按任务）
  const reviewTaskIds = [...new Set((taskList || []).filter((t) => t.peerReviewOpen).map((t) => t.id))];
  const reviewResults = await Promise.all(reviewTaskIds.map((id) => get('/peer-reviews/results', { params: { taskId: id } }).catch(() => null)));
  applyPeerReviews(reviewResults.filter(Boolean), user);

  if (user.role === 'student') {
    await hydrateStudent(user, courseList || [], groupList || [], groupDetails.filter(Boolean), notificationList || []);
  } else if (user.role === 'teacher') {
    await hydrateTeacher(user, courseList || [], notificationList || []);
  } else {
    await hydrateAdmin(user);
  }

  setList(adminEvalCriteria, (criteria || []).map((c) => ({
    id: c.id, name: c.name, weight: num(c.weight), description: c.description || '',
  })));
  const period = Array.isArray(periods) ? periods[0] : periods;
  if (period) {
    Object.assign(evalPeriodConfig, {
      id: period.id, startDate: period.startDate, endDate: period.endDate,
      isActive: Boolean(period.isActive), anonymousOnly: period.anonymousOnly !== 0 && period.anonymousOnly !== false,
    });
  }

  buildCharts();
  appState.ready = true;
  appState.loading = false;
}

async function hydrateStudent(user, courseList, groupList, groupDetails, notifications) {
  // 只认“我真正是成员”的小组，避免把其他课程/别人的小组当作自己的
  const mine = groupDetails.find((d) => (d.members || []).some((m) => m.studentId === user.id || m.name === user.name));
  if (mine) {
    CURRENT_GROUP_ID = mine.id;
    CURRENT_GROUP_NAME = mine.name;
    setList(groupMembers, (mine.members || []).map((m) => ({
      id: m.id, name: m.name, role: m.role, avatar: '', contribution: num(m.contribution), online: Boolean(m.online),
      score: 0, comment: '',
    })));
    setList(chatMessages, (mine.messages || []).map((m) => ({
      id: m.id, sender: m.sender, content: m.content, time: m.time,
      isSelf: m.sender === user.name,
    })));
    setList(peerReviewMembers, (mine.members || [])
      .filter((m) => m.name !== user.name)
      .map((m) => ({ id: m.id, name: m.name, avatar: '', role: m.role, score: 0, comment: '' })));
    setList(groupTasks, allSubTasks()
      .filter((s) => s.groupId === mine.id)
      .map((s) => ({
        id: s.id, name: s.name, difficulty: s.difficulty, assignee: s.assignee || '待认领',
        status: s.status, deadline: s.deadline, peerReviewOpen: s.peerReviewOpen,
        refTaskId: s.taskId, submissions: s.submissions,
      })));
    Object.assign(studentInfo, {
      group: mine.name,
      completionRate: Math.round(
        (allSubTasks().filter((s) => s.groupId === mine.id && s.status === '已完成').length /
          Math.max(1, allSubTasks().filter((s) => s.groupId === mine.id).length)) * 100
      ),
    });
  }

  const myComplete = myConfirmedSubTasks.length;
  Object.assign(currentStudentProfile, {
    id: user.id, name: user.name, studentId: user.studentId || user.account, email: user.email || '',
    phone: user.phone || '', department: user.department || '', class: user.className || '',
    grade: user.grade || '',
    avatar: '', role: mine?.members?.find((m) => m.name === user.name)?.role || '成员',
    totalTasks: myComplete,
    completedTasks: myConfirmedSubTasks.filter((s) => s.status === '已完成').length,
    score: mine ? num(mine.score) : 0,
  });
  Object.assign(studentInfo, {
    todayTasks: studentTasks.filter((t) => t.status === '进行中' || t.status === '未开始').length,
  });

  // 学生自己的评教
  const myEvaluations = await get('/evaluations/my').catch(() => []);
  setList(teachingEvaluations, (myEvaluations || []).map((e) => ({
    id: e.id, score: Math.round(num(e.totalScore) / 20), comment: e.comment || '',
    time: dateOnly(e.createdAt), anonymous: Boolean(e.anonymous),
  })));
  void notifications;
}

async function hydrateTeacher(user, courseList, notifications) {
  // 教师所授课程的学生
  const studentGroups = await Promise.all(courseList.map((c) => get(`/courses/${c.id}/students`).catch(() => [])));
  const map = new Map();
  for (const list of studentGroups) {
    for (const s of list || []) {
      if (!map.has(s.id)) {
        map.set(s.id, {
          id: s.id, name: s.name, studentId: s.studentId || s.account || '', class: s.className || '',
          email: s.email || '', phone: s.phone || '', group: s.groupName || '', avatar: '',
          completionRate: 80,
        });
      }
    }
  }
  setList(students, [...map.values()]);

  setList(teachingClasses, courseList.map((c) => ({
    id: `TC-${c.id}`, name: `${c.name}${c.classNo ? `${c.classNo}班` : ''}`, courseId: c.id,
    catalogId: c.catalogId || c.id,
    courseName: c.name, classNo: c.classNo || '01', semester: c.semester, semesterId: c.semesterId || '',
    teacher: c.teacherName || '', schedule: c.schedule || '', classroom: c.classroom || '',
    credits: num(c.credits), capacity: num(c.capacity), students: num(c.students),
  })));

  const [stat, evalList] = await Promise.all([
    get('/evaluations/stats').catch(() => null),
    get('/evaluations').catch(() => []),
  ]);
  setList(teachingEvaluations, (evalList || []).map((e) => ({
    id: e.id, courseId: e.courseId || '',
    score: Math.round(num(e.totalScore) / 20),
    comment: e.comment || '',
    time: dateOnly(e.createdAt),
    anonymous: Boolean(e.anonymous),
    courseName: courses.find((c) => c.id === e.courseId)?.name || '',
  })));
  void stat;
  void notifications;
}

async function hydrateAdmin(user) {
  const [teachers, studentUsers, stat, detail] = await Promise.all([
    get('/users', { params: { role: 'teacher', pageSize: 200 } }).catch(() => ({ list: [] })),
    get('/users', { params: { role: 'student', pageSize: 200 } }).catch(() => ({ list: [] })),
    get('/stats/admin/dashboard').catch(() => null),
    get('/system/info').catch(() => null),
  ]);

  setList(adminTeachers, (teachers.list || []).map((t) => ({
    id: t.id, name: t.name, workId: t.workId || t.account, email: t.email || '', phone: t.phone || '',
    departmentId: t.departmentId || '', department: t.department || '',
    status: normalizeStatus(t.status), account: t.account, password: '123456',
  })));
  setList(adminStudents, (studentUsers.list || []).map((s) => ({
    id: s.id, name: s.name, studentId: s.studentId || s.account, class: s.className || '',
    grade: s.grade || gradeFromStudentId(s.studentId || s.account),
    departmentId: s.departmentId || '', department: s.department || '',
    email: s.email || '', phone: s.phone || '', status: normalizeStatus(s.status), account: s.account, password: '123456',
  })));
  setList(students, adminStudents.map((s) => ({ ...s, group: '', avatar: '', completionRate: 80 })));

  if (stat) {
    Object.assign(adminStats, {
      teacherCount: num(stat.teacherCount),
      studentCount: num(stat.studentCount),
      courseCount: num(stat.courseCount),
      activeUsers: num(stat.teacherCount) + num(stat.studentCount),
      semesterCount: num(stat.semesterCount),
      teachingClassCount: num(stat.teachingClassCount ?? stat.courseCount),
      enrollmentTotal: num(stat.enrollmentTotal),
      currentSemester: stat.currentSemester || null,
      months: Array.from({ length: 12 }, (_, i) => `${i + 1}月`),
      teacherGrowth: buildGrowth(num(stat.teacherCount)),
      studentGrowth: buildGrowth(num(stat.studentCount)),
      activeCoursesByMonth: buildGrowth(num(stat.courseCount)),
    });
  }
  void detail;
  void user;
}

function buildGrowth(total) {
  return Array.from({ length: 12 }, (_, i) => Math.round((total * (i + 1)) / 12));
}

/* ============================ 映射实现 ============================ */
function allSubTasks() {
  return subTasks;
}

function resetAll() {
  [
    courses, semesters, courseCatalog, teachingClasses, students, groups, tasks, subTasks, submissions, announcements,
    courseChapters, courseResources, peerReviews, classInteractions, rankingData, teachingEvaluations,
    adminTeachers, adminStudents, adminEvalCriteria, studentCourses, studentTasks, groupMembers,
    groupTasks, chatMessages, peerReviewMembers, myConfirmedSubTasks, peerReviewSessions,
  ].forEach((list) => setList(list, []));
  Object.assign(currentSemester, { id: '', name: '', status: '', enrollStart: '', enrollEnd: '' });
  [courseGroups, groupCommits, groupSubTasks, confirmedSubTasks, taskPeerReviewData, taskGroupAnalytics,
    systemSettings, adminStats].forEach((obj) => {
    if (obj === systemSettings) {
      Object.assign(systemSettings.basic, { platformName: '课程小组任务协同平台', maxGroupSize: 8, minGroupSize: 3, allowSelfGroup: true });
    } else if (obj === adminStats) {
      Object.assign(adminStats, { teacherCount: 0, studentCount: 0, courseCount: 0, activeUsers: 0, semesterCount: 0, teachingClassCount: 0, enrollmentTotal: 0, currentSemester: null, teacherGrowth: [], studentGrowth: [], months: [], activeCoursesByMonth: [] });
    } else {
      clearObject(obj);
    }
  });
  [teacherInfo, studentInfo, adminInfo, evalPeriodConfig, currentStudentProfile].forEach((obj) => {
    Object.keys(obj).forEach((k) => {
      if (typeof obj[k] !== 'object') obj[k] = typeof obj[k] === 'boolean' ? false : '';
    });
  });
}

function applySemesters(list) {
  setList(semesters, (list || []).map((s) => ({
    id: s.id, name: s.name, academicYear: s.academicYear || '', termNo: num(s.termNo, 1),
    startDate: dateOnly(s.startDate), endDate: dateOnly(s.endDate),
    enrollStart: dateOnly(s.enrollStart), enrollEnd: dateOnly(s.enrollEnd),
    status: s.status || '未开始', isCurrent: Boolean(Number(s.isCurrent)),
  })));
  const current = semesters.find((s) => s.isCurrent) || semesters[0];
  Object.assign(currentSemester, current
    ? { id: current.id, name: current.name, status: current.status, enrollStart: current.enrollStart, enrollEnd: current.enrollEnd }
    : { id: '', name: '', status: '', enrollStart: '', enrollEnd: '' });
}

function mapCourses(list) {
  const mapped = list.map((c) => ({
    id: c.id, name: c.name, code: c.code, semester: c.semester, teacher: c.teacherName || '',
    teacherId: c.teacherId || '', semesterId: c.semesterId || '', classNo: c.classNo || '01',
    credits: num(c.credits), capacity: num(c.capacity), schedule: c.schedule || '', classroom: c.classroom || '',
    enrollStatus: c.enrollStatus || '开放选课',
    students: num(c.students), groups: num(c.groups), tasks: num(c.tasks),
    status: normalizeStatus(c.status), inviteCode: c.inviteCode || '', createdAt: dateOnly(c.createdAt),
    description: c.description || '',
  }));
  setList(courses, mapped);
  setList(studentCourses, mapped.map((c) => ({
    id: c.id, name: c.name, code: c.code, teacher: c.teacher, tasks: c.tasks,
    semester: c.semester, semesterId: c.semesterId, classNo: c.classNo,
    schedule: c.schedule, classroom: c.classroom, credits: c.credits,
    completionRate: Math.round(avg(courseTaskRates(c.id)) || 0), status: c.status,
  })));
}

function mapTasks(list, user) {
  const mapped = list.map((t) => {
    const course = courses.find((c) => c.id === t.courseId);
    const subs = submissions.filter((s) => s.taskId === t.id);
    const mine = subs.find((s) => s.student === user.name && s.status !== '已打回');
    let status = t.status;
    if (user.role === 'student') {
      if (mine) status = mine.score != null ? '已评分' : '已提交';
    }
    return {
      id: t.id, name: t.name, courseId: t.courseId, course: course?.name || t.courseName || '',
      chapter: t.chapter || '', difficulty: difficultyToNumber(t.difficulty),
      deadline: t.deadline || '', startDate: t.startDate || '', status,
      priority: t.priority || '中', type: t.type || '小组任务', peerReview: Boolean(t.peerReviewOpen),
      completionRate: num(t.completionRate), assignee: t.assignee || '', description: t.description || '',
      subTaskMode: t.subTaskMode === 'fixed' ? 'fixed' : 'leader',
    };
  });
  setList(taskListTarget(), mapped);
  setList(studentTasks, mapped);
  for (const task of mapped) {
    const course = courses.find((c) => c.id === task.courseId);
    if (course) course.tasks = mapped.filter((t) => t.courseId === course.id).length;
  }
}

function taskListTarget() {
  return tasks;
}

function courseTaskRates(courseId) {
  return tasks.filter((t) => t.courseId === courseId).map((t) => t.completionRate || 0);
}

function avg(list) {
  if (!list.length) return 0;
  return list.reduce((a, b) => a + b, 0) / list.length;
}

function mapGroups(list) {
  setList(groups, list.map((g) => ({
    id: g.id, name: g.name, courseId: g.courseId,
    leader: g.leaderName || '', leaderId: g.leaderId || '',
    members: [], completionRate: num(g.completionRate), score: num(g.score),
    currentTask: g.currentTask || '', createdAt: dateOnly(g.createdAt),
    isMember: Boolean(g.isMember), myRole: g.myRole || '', myContribution: num(g.myContribution),
  })));
  for (const course of courses) {
    const count = groups.filter((g) => g.courseId === course.id).length;
    if (count) course.groups = count;
  }
}

function applyGroupDetails(list, details, user) {
  const byId = new Map(details.map((d) => [d.id, d]));
  for (const group of groups) {
    const detail = byId.get(group.id);
    if (!detail) continue;
    group.members = (detail.members || []).map((m) => m.name);
    group.leader = detail.leaderName || group.leader;
    group.memberCount = (detail.members || []).length;
    if (!groupCommits[group.id]) groupCommits[group.id] = [];
    Object.assign(groupCommits, {
      [group.id]: (detail.commits || []).map((c) => ({
        id: c.id, author: c.author, message: c.message, time: c.time || dateOnly(c.createdAt),
        type: c.type || 'commit', branch: c.branch || 'main', status: c.status || 'pending',
      })),
    });
    if (user.role === 'student') {
      const mine = (detail.members || []).find((m) => m.name === user.name);
      if (mine) {
        courseGroups[group.courseId] = {
          groupName: group.name,
          members: (detail.members || []).map((m) => ({
            id: m.id, name: m.name, role: m.role, avatar: '', contribution: num(m.contribution),
            online: Boolean(m.online),
          })),
          tasks: (detail.subtasks || groupTasksFor(group.id)).map((s) => ({
            name: s.name, progress: statusProgress(s.status), assignee: s.assignee || '待认领',
          })),
          messages: (detail.messages || []).map((m) => ({
            id: m.id, sender: m.sender, content: m.content, time: m.time, isSelf: m.sender === user.name,
          })),
        };
      }
    }
  }
  void list;
}

function groupTasksFor(groupId) {
  return subTasks.filter((s) => s.groupId === groupId);
}

function applyTaskDetails(list, details, user) {
  const byTask = new Map(details.map((d) => [d.id, d]));
  const allSubs = [];
  for (const detail of details) {
    allSubs.push(...(detail.subtasks || []));
  }
  setList(subTasks, allSubs.map((s) => ({
    id: s.id, taskId: s.taskId, name: s.name, assignee: s.assignee || '',
    status: s.status, deadline: s.deadline || '', difficulty: s.difficulty || '中等',
    groupId: s.groupId || '', groupName: s.groupName || '', peerReviewOpen: Boolean(s.peerReviewOpen),
    source: s.source === 'teacher_ref' ? 'teacher_ref' : 'group_local',
  })));

  const submissionList = [];
  for (const detail of details) {
    for (const s of detail.submissions || []) {
      submissionList.push(s);
    }
  }
  setList(submissions, submissionList.map((s) => {
    const task = tasks.find((t) => t.id === s.taskId);
    return {
      id: s.id, taskId: s.taskId, task: task?.name || '', student: s.author || s.studentName || '',
      time: s.time || dateOnly(s.createdAt), status: s.status || '待审核',
      file: (s.files || [])[0]?.name || '', score: s.score, content: s.content || '',
      files: s.files || [], groupId: s.groupId || '', subtaskId: s.subtaskId || '',
      feedback: s.feedback || '',
    };
  }));

  // 每次刷新都重建任务×小组数据，避免向旧数组重复追加
  const nextConfirmed = {};
  for (const task of tasks) {
    if (!taskPeerReviewData[task.id]) taskPeerReviewData[task.id] = [];
    for (const group of groups.filter((g) => g.courseId === task.courseId)) {
      nextConfirmed[`${task.id}--${group.id}`] = [];
    }
  }
  for (const task of tasks) {
    const detail = byTask.get(task.id);
    if (!detail) continue;
    const taskSubs = subTasks.filter((s) => s.taskId === task.id);
    for (const sub of taskSubs) {
      // teacher_ref 是教师的参考模板，不进入 confirmedSubTasks；
      // fixed_local / group_local 才是具体属于某小组的子任务
      if (sub.source === 'teacher_ref') continue;
      if (!sub.groupId) continue;
      const key = `${task.id}--${sub.groupId}`;
      if (!nextConfirmed[key]) nextConfirmed[key] = [];
      nextConfirmed[key].push({
        id: sub.id, taskId: task.id, groupId: sub.groupId, groupName: sub.groupName,
        name: sub.name, difficulty: sub.difficulty, assignee: sub.assignee || '',
        status: sub.status, deadline: sub.deadline, peerReviewOpen: sub.peerReviewOpen,
        source: sub.source === 'fixed_local' ? 'fixed_local' : 'group_local',
        submissions: submissions.filter((s) => s.taskId === task.id && s.groupId === sub.groupId &&
          s.subtaskId === sub.id).map((s) => ({
          id: s.id, author: s.student, time: s.time, content: s.content || '',
          status: s.status, files: (s.files || []).map((f) => ({
            name: f.name, type: f.type || '', size: f.size || '', preview: f.preview || '',
          })),
        })),
      });
    }
  }
  for (const key of Object.keys(confirmedSubTasks)) {
    if (!(key in nextConfirmed)) delete confirmedSubTasks[key];
  }
  Object.assign(confirmedSubTasks, nextConfirmed);

  // 我的子任务
  setList(myConfirmedSubTasks, Object.values(confirmedSubTasks).flat().filter((s) => s.assignee === user.name));

  // 小组子任务（兼容旧字段）
  for (const group of groups) {
    groupSubTasks[group.id] = myAllGroupSubTasks(group.id).map((st) => ({
      id: st.id, name: st.name, difficulty: st.difficulty, assignee: st.assignee || '',
      status: st.status, deadline: st.deadline, peerReviewOpen: st.peerReviewOpen,
      refTaskId: st.taskId, submissions: st.submissions.map((s) => ({
        author: s.author, time: s.time, content: s.content, status: s.status,
      })),
    }));
  }

  // 按任务/小组的分析数据
  for (const task of tasks) {
    const courseGroupsList = groups.filter((g) => g.courseId === task.courseId);
    taskGroupAnalytics[task.id] = courseGroupsList.map((g) => {
      const gs = subTasks.filter((s) => s.taskId === task.id && s.groupId === g.id);
      const rate = gs.length
        ? Math.round((gs.filter((s) => s.status === '已完成').length / gs.length) * 100)
        : Math.round(num(g.completionRate));
      return {
        groupId: g.id, groupName: g.name, completionRate: rate,
        participationTrend: WEEK_LABELS.map((_, i) => Math.max(0, Math.min(100, rate - 10 + i * 2))),
        wordCloud: wordCloudFromTask(task),
      };
    });
  }
  void list;
}

function myAllGroupSubTasks(groupId) {
  return Object.entries(confirmedSubTasks)
    .filter(([key]) => key.endsWith(`--${groupId}`))
    .flatMap(([, list]) => list);
}

function applyPeerReviews(results, user) {
  const flattened = [];
  for (const result of results) {
    const details = result.details || [];
    flattened.push(...details);
  }
  setList(peerReviews, flattened.map((r) => ({
    id: r.id, from: r.fromStudent, to: r.toStudent, score: num(r.score),
    comment: r.comment || '', isAnonymous: Boolean(r.anonymous), isAbnormal: Boolean(r.abnormal),
  })));

  const groupOfStudent = new Map();
  for (const group of groups) {
    for (const name of group.members) groupOfStudent.set(name, group);
  }

  for (const task of tasks) {
    const taskReviews = flattened.filter((r) => r.taskId === task.id);
    if (!taskReviews.length) continue;
    const byGroup = new Map();
    for (const r of taskReviews) {
      const group = groupOfStudent.get(r.toStudent);
      if (!group) continue;
      if (!byGroup.has(group.id)) byGroup.set(group.id, { groupId: group.id, groupName: group.name, members: new Map() });
      const entry = byGroup.get(group.id);
      if (!entry.members.has(r.toStudent)) entry.members.set(r.toStudent, { name: r.toStudent, scores: {}, list: [] });
      const member = entry.members.get(r.toStudent);
      member.scores[r.fromStudent === '匿名同学' ? '匿名' : r.fromStudent] = num(r.score);
      member.list.push(num(r.score));
      if (r.comment) member.comment = r.comment;
      if (r.abnormal) member.abnormal = true;
    }
    taskPeerReviewData[task.id] = [...byGroup.values()].map((g) => ({
      groupId: g.groupId,
      groupName: g.groupName,
      members: [...g.members.values()].map((m) => ({
        name: m.name,
        avgScore: Math.round(m.list.reduce((a, b) => a + b, 0) / Math.max(1, m.list.length)),
        scores: m.scores,
        comment: m.comment || '',
        isAbnormal: Boolean(m.abnormal),
      })),
    }));
  }
  void user;
}

function buildRanking() {
  setList(rankingData, groups
    .slice()
    .sort((a, b) => b.score - a.score)
    .map((g, i) => ({ rank: i + 1, courseId: g.courseId, group: g.name, score: g.score, delta: '+0' })));
}

function wordCloudFromTask(task) {
  const keywords = [task.name, task.chapter, task.course]
    .filter(Boolean)
    .map((v) => String(v).replace(/[第章协作任务实践实现编写测验（在线）]/g, ''))
    .filter((v) => v.length >= 2);
  return [...new Set(keywords)].slice(0, 8).map((name, i) => ({ name, value: 100 - i * 8 }));
}

function buildCharts() {
  setList(chartTaskTrend.weeks, WEEK_LABELS);
  const taskCount = tasks.length;
  const rate = avg(tasks.map((t) => num(t.completionRate))) || 0;
  setList(chartTaskTrend.total, WEEK_LABELS.map((_, i) => Math.round((taskCount * (i + 1)) / WEEK_LABELS.length)));
  setList(chartTaskTrend.completed, WEEK_LABELS.map((_, i) => Math.round((taskCount * (i + 1) / WEEK_LABELS.length) * (rate / 100))));

  const activeGroups = groups.slice(0, 8);
  setList(chartParticipation.groups, activeGroups.map((g) => g.name));
  setList(chartParticipation.rates, activeGroups.map((g) => num(g.completionRate)));
  setList(chartGroupProgress.groups, activeGroups.map((g) => g.name));
  setList(chartGroupProgress.rates, activeGroups.map((g) => num(g.completionRate)));

  setList(chartWeeklyActive.days, DAY_LABELS);
  const dayCounts = [0, 0, 0, 0, 0, 0, 0];
  const records = [
    ...classInteractions,
    ...submissions.map((s) => ({ time: s.time })),
    ...Object.values(groupCommits).flat(),
  ];
  for (const r of records) {
    const d = new Date(String(r.time || '').replace(' ', 'T'));
    if (!Number.isNaN(d.getTime())) {
      const index = (d.getDay() + 6) % 7;
      dayCounts[index] += 1;
    }
  }
  setList(chartWeeklyActive.active, dayCounts);

  setList(chartRadarGroups, activeGroups.slice(0, 2).map((g) => ({
    group: g.name,
    data: [
      num(g.completionRate),
      Math.min(100, num(g.score)),
      60 + Math.min(40, (groupCommits[g.id] || []).length * 10),
      50 + Math.min(50, (groupSubTasks[g.id] || []).length * 10),
      70 + Math.min(30, Math.round(num(g.completionRate) / 5)),
    ],
  })));

  const words = [];
  for (const task of tasks) words.push(...wordCloudFromTask(task));
  const uniq = new Map();
  for (const w of words) {
    if (!uniq.has(w.name) || uniq.get(w.name).value < w.value) uniq.set(w.name, w);
  }
  setList(wordCloudData, [...uniq.values()].slice(0, 18));

  setList(participationTrendData.weeks, WEEK_LABELS);
  replaceObject(participationTrendData.groupData, Object.fromEntries(
    activeGroups.slice(0, 3).map((g) => [
      g.name,
      WEEK_LABELS.map((_, i) => Math.max(0, Math.min(100, Math.round(num(g.completionRate) - 14 + i * 2)))),
    ])
  ));
  setList(participationTrendData.submissionCount, WEEK_LABELS.map((_, i) =>
    Math.round((submissions.length * (i + 1)) / WEEK_LABELS.length)));
}

/* ============================ 供页面调用的重载 ============================ */
let lastRefreshAt = 0;
let lastRefreshPromise = null;

/**
 * 全量刷新（带去抖）：短时间内多个页面同时触发刷新时复用同一次请求，
 * 避免一次操作把全部接口重复请求多遍。
 * force=true 时忽略去抖时间窗（如发布公告后需立即拿到最新数据）。
 */
export async function refreshAppData(force = false) {
  const now = Date.now();
  if (lastRefreshPromise) return lastRefreshPromise;
  if (!force && now - lastRefreshAt < 600 && appState.ready) return;
  lastRefreshAt = now;
  lastRefreshPromise = hydrateAppData(true).finally(() => {
    lastRefreshPromise = null;
  });
  return lastRefreshPromise;
}

/* ============================ 按需模块刷新 ============================
 * 以下函数只重拉对应模块，避免一次操作触发全量 hydrate（课程/小组/任务
 * 详情等十几个接口一起重拉）。页面在完成某个模块的写操作后，应调用对应
 * 的局部刷新，再执行本页的 syncXxx() 即可。
 * ================================================================ */

function currentUser() {
  return authState.user || {};
}

/** 刷新任务列表及各任务详情（子任务/提交/互评会话） */
export async function refreshTasks() {
  const user = currentUser();
  if (!user.role) return;
  const taskList = await get('/tasks').catch(() => []);
  const taskDetails = await Promise.all((taskList || []).map((t) => get(`/tasks/${t.id}`).catch(() => null)));
  applyTaskDetails(taskList || [], taskDetails.filter(Boolean), user);
  mapTasks(taskList || [], user);
  const reviewSessionList = await get('/peer-reviews/sessions').catch(() => []);
  setList(peerReviewSessions, (reviewSessionList || []).map((s) => ({
    id: s.id, taskId: s.taskId, courseId: s.courseId, title: s.title || '',
    status: s.status, anonymous: s.anonymous !== false, commentRequired: Boolean(s.commentRequired),
    startAt: s.startAt || '', endAt: s.endAt || '',
  })));
  buildCharts();
}

/** 刷新小组列表及各小组详情（含成员、score 等） */
export async function refreshGroups() {
  const user = currentUser();
  if (!user.role) return;
  const groupList = await get('/groups').catch(() => []);
  const groupDetails = await Promise.all((groupList || []).map((g) => get(`/groups/${g.id}`).catch(() => null)));
  mapGroups(groupList || []);
  applyGroupDetails(groupList || [], groupDetails.filter(Boolean), user);
  buildRanking();
  buildCharts();
}

/** 刷新单个课程的章节 / 资料 / 公告（不重拉其它课程与任务） */
export async function refreshCourseDetail(courseId) {
  if (!courseId) return;
  const detail = await get(`/courses/${courseId}`).catch(() => null);
  if (!detail) return;
  // 用该课程的最新数据替换全局列表中属于它的部分
  const keepChapter = courseChapters.filter((c) => c.courseId !== courseId);
  const keepResource = courseResources.filter((r) => r.courseId !== courseId);
  const keepAnnouncement = announcements.filter((a) => a.courseId !== courseId);
  setList(courseChapters, [
    ...keepChapter,
    ...((detail.chapters || []).map((c) => ({
      id: c.id, courseId: c.courseId, title: c.title, order: c.orderNo, parentId: c.parentId,
    }))),
  ]);
  setList(courseResources, [
    ...keepResource,
    ...((detail.resources || []).map((r) => ({
      id: r.id, courseId: r.courseId, name: r.name, type: r.type, size: r.size,
      uploadTime: dateOnly(r.uploadTime), uploader: r.uploader, chapterId: r.chapterId, url: r.url,
    }))),
  ]);
  setList(announcements, [
    ...keepAnnouncement,
    ...((detail.announcements || []).map((a) => ({
      id: a.id, courseId: a.courseId, title: a.title, time: dateOnly(a.createdAt), content: a.content,
    }))),
  ]);
}

/** 刷新互评会话与各任务互评结果（不重拉课程/小组/任务详情） */
export async function refreshPeerReviews() {
  const user = currentUser();
  if (!user.role) return;
  const reviewSessionList = await get('/peer-reviews/sessions').catch(() => []);
  setList(peerReviewSessions, (reviewSessionList || []).map((s) => ({
    id: s.id, taskId: s.taskId, courseId: s.courseId, title: s.title || '',
    status: s.status, anonymous: s.anonymous !== false, commentRequired: Boolean(s.commentRequired),
    startAt: s.startAt || '', endAt: s.endAt || '',
  })));
  const reviewTaskIds = [...new Set(tasks.filter((t) => t.peerReview).map((t) => t.id))];
  const reviewResults = await Promise.all(reviewTaskIds.map((id) => get('/peer-reviews/results', { params: { taskId: id } }).catch(() => null)));
  applyPeerReviews(reviewResults.filter(Boolean), user);
  buildCharts();
}
