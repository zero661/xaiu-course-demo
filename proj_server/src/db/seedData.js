import bcrypt from 'bcryptjs';

const pwd = bcrypt.hashSync('123456', 10);
const now = '2026-06-24T09:00:00.000Z';

const users = [
  { id: 'U001', account: 'admin', password: pwd, name: '系统管理员', role: 'admin', workId: 'A001', email: 'admin@univ.edu.cn', phone: '13800000000', department: '教务处', className: '', status: '启用', createdAt: now },
  { id: 'U002', account: 'T2021001', password: pwd, name: '张伟', role: 'teacher', workId: 'T2021001', email: 'zhangwei@univ.edu.cn', phone: '13811110001', department: '计算机学院', className: '', status: '启用', createdAt: now },
  { id: 'U003', account: 'T2021002', password: pwd, name: '李娜', role: 'teacher', workId: 'T2021002', email: 'lina@univ.edu.cn', phone: '13811110002', department: '软件工程学院', className: '', status: '启用', createdAt: now },
  { id: 'U004', account: 'T2021003', password: pwd, name: '王强', role: 'teacher', workId: 'T2021003', email: 'wangqiang@univ.edu.cn', phone: '13811110003', department: '人工智能学院', className: '', status: '停用', createdAt: now },
  { id: 'U101', account: '2021001', password: pwd, name: '李明', role: 'student', studentId: '2021001', email: 'liming@stu.edu.cn', phone: '13900000001', department: '计算机学院', className: '计算机2101班', status: '启用', createdAt: now },
  { id: 'U102', account: '2021002', password: pwd, name: '王芳', role: 'student', studentId: '2021002', email: 'wangfang@stu.edu.cn', phone: '13900000002', department: '计算机学院', className: '计算机2101班', status: '启用', createdAt: now },
  { id: 'U103', account: '2021003', password: pwd, name: '赵磊', role: 'student', studentId: '2021003', email: 'zhaolei@stu.edu.cn', phone: '13900000003', department: '计算机学院', className: '计算机2102班', status: '启用', createdAt: now },
  { id: 'U104', account: '2021004', password: pwd, name: '陈静', role: 'student', studentId: '2021004', email: 'chenjing@stu.edu.cn', phone: '13900000004', department: '计算机学院', className: '计算机2102班', status: '启用', createdAt: now },
  { id: 'U105', account: '2021005', password: pwd, name: '刘洋', role: 'student', studentId: '2021005', email: 'liuyang@stu.edu.cn', phone: '13900000005', department: '计算机学院', className: '计算机2101班', status: '启用', createdAt: now },
  { id: 'U106', account: '2021006', password: pwd, name: '孙悦', role: 'student', studentId: '2021006', email: 'sunyue@stu.edu.cn', phone: '13900000006', department: '计算机学院', className: '计算机2102班', status: '停用', createdAt: now },
];

const semesters = [
  { id: 'SE001', name: '2025-2026学年第二学期', academicYear: '2025-2026', termNo: 2, startDate: '2026-02-20', endDate: '2026-07-10', enrollStart: '2026-01-10', enrollEnd: '2026-02-15', status: '进行中', isCurrent: 1, createdAt: now },
  { id: 'SE002', name: '2026-2027学年第一学期', academicYear: '2026-2027', termNo: 1, startDate: '2026-09-01', endDate: '2027-01-15', enrollStart: '2026-06-20', enrollEnd: '2026-08-25', status: '选课中', isCurrent: 0, createdAt: now },
  { id: 'SE003', name: '2025-2026学年第一学期', academicYear: '2025-2026', termNo: 1, startDate: '2025-09-01', endDate: '2026-01-10', enrollStart: '2025-06-15', enrollEnd: '2025-08-30', status: '已结束', isCurrent: 0, createdAt: now },
];

const courseCatalog = [
  { id: 'CC001', code: 'CS201', name: '数据结构与算法', credits: 4, hours: 64, category: '必修', department: '计算机学院', description: '线性表、树、图等数据结构及常见算法设计与分析。', createdAt: now },
  { id: 'CC002', code: 'CS305', name: 'Web应用开发', credits: 3, hours: 48, category: '必修', department: '计算机学院', description: '前后端分离架构与完整 Web 应用实践。', createdAt: now },
  { id: 'CC003', code: 'CS302', name: '软件工程', credits: 3, hours: 48, category: '必修', department: '软件工程学院', description: '软件生命周期、需求、设计、开发与测试。', createdAt: now },
  { id: 'CC004', code: 'CS303', name: '数据库原理', credits: 3, hours: 48, category: '必修', department: '计算机学院', description: '关系数据库理论、SQL 与事务管理。', createdAt: now },
  { id: 'CC005', code: 'AI101', name: '人工智能导论', credits: 2, hours: 32, category: '选修', department: '人工智能学院', description: '人工智能基本概念、典型算法与应用场景。', createdAt: now },
];

const courses = [
  { id: 'C001', catalogId: 'CC001', semesterId: 'SE001', name: '数据结构与算法', code: 'CS201', semester: '2025-2026学年第二学期', classNo: '01', teacherId: 'U002', teacherName: '张伟', credits: 4, capacity: 60, students: 48, groups: 8, tasks: 6, schedule: '周一第1-2节', classroom: '主楼A301', enrollStatus: '开放选课', status: '进行中', inviteCode: 'DS2026', description: '本课程系统讲授线性表、树、图等数据结构及常见算法设计与分析。', createdAt: now },
  { id: 'C002', catalogId: 'CC002', semesterId: 'SE001', name: 'Web应用开发', code: 'CS305', semester: '2025-2026学年第二学期', classNo: '01', teacherId: 'U002', teacherName: '张伟', credits: 3, capacity: 60, students: 42, groups: 7, tasks: 5, schedule: '周三第3-4节', classroom: '主楼B201', enrollStatus: '开放选课', status: '进行中', inviteCode: 'WEB2026', description: '围绕前后端分离架构，完成一个完整的 Web 应用。', createdAt: now },
  { id: 'C003', catalogId: 'CC003', semesterId: 'SE001', name: '软件工程', code: 'CS302', semester: '2025-2026学年第二学期', classNo: '01', teacherId: 'U002', teacherName: '张伟', credits: 3, capacity: 60, students: 45, groups: 8, tasks: 4, schedule: '周五第1-2节', classroom: '主楼A305', enrollStatus: '开放选课', status: '进行中', inviteCode: 'SE2026', description: '面向软件生命周期，开展需求、设计、开发与测试实践。', createdAt: now },
  { id: 'C004', catalogId: 'CC004', semesterId: 'SE003', name: '数据库原理', code: 'CS303', semester: '2025-2026学年第一学期', classNo: '01', teacherId: 'U003', teacherName: '李娜', credits: 3, capacity: 60, students: 50, groups: 9, tasks: 6, schedule: '周二第3-4节', classroom: '主楼C203', enrollStatus: '关闭选课', status: '已结课', inviteCode: 'DB2025', description: '关系数据库理论、SQL 与事务管理。', createdAt: now },
  { id: 'C005', catalogId: 'CC001', semesterId: 'SE001', name: '数据结构与算法', code: 'CS201', semester: '2025-2026学年第二学期', classNo: '02', teacherId: 'U003', teacherName: '李娜', credits: 4, capacity: 50, students: 0, groups: 0, tasks: 0, schedule: '周二第3-4节', classroom: '主楼B202', enrollStatus: '开放选课', status: '进行中', inviteCode: 'DS2026B', description: '数据结构与算法 02 班（李娜）。', createdAt: now },
  { id: 'C006', catalogId: 'CC005', semesterId: 'SE002', name: '人工智能导论', code: 'AI101', semester: '2026-2027学年第一学期', classNo: '01', teacherId: 'U003', teacherName: '李娜', credits: 2, capacity: 40, students: 0, groups: 0, tasks: 0, schedule: '周四第5-6节', classroom: '主楼C101', enrollStatus: '开放选课', status: '未开课', inviteCode: 'AI2026', description: '人工智能导论（下学期开课，选课中）。', createdAt: now },
];

const classes = [
  { id: 'CL001', name: '计算机2101班', major: '计算机科学与技术', grade: '2021', studentCount: 32, createdAt: now },
  { id: 'CL002', name: '计算机2102班', major: '计算机科学与技术', grade: '2021', studentCount: 30, createdAt: now },
  { id: 'CL003', name: '软件2101班', major: '软件工程', grade: '2021', studentCount: 35, createdAt: now },
];

const enrollments = users
  .filter((u) => u.role === 'student')
  .flatMap((u, i) =>
    ['C001', 'C002', 'C003'].slice(0, i % 2 === 0 ? 3 : 2).map((courseId, j) => ({
      id: `EN${String(i * 3 + j + 1).padStart(3, '0')}`,
      courseId,
      studentId: u.id,
      studentName: u.name,
      className: u.className,
      createdAt: now,
    }))
  );

const chapters = [
  { id: 'CH001', courseId: 'C001', title: '第一章 绪论', orderNo: 1, parentId: null },
  { id: 'CH002', courseId: 'C001', title: '第二章 线性表', orderNo: 2, parentId: null },
  { id: 'CH003', courseId: 'C001', title: '第三章 树与二叉树', orderNo: 3, parentId: null },
  { id: 'CH004', courseId: 'C001', title: '第四章 图', orderNo: 4, parentId: null },
  { id: 'CH005', courseId: 'C001', title: '第五章 查找与排序', orderNo: 5, parentId: null },
  { id: 'CH006', courseId: 'C002', title: '第一章 Web 基础', orderNo: 1, parentId: null },
  { id: 'CH007', courseId: 'C002', title: '第二章 前端框架', orderNo: 2, parentId: null },
  { id: 'CH008', courseId: 'C002', title: '第三章 后端服务', orderNo: 3, parentId: null },
];

const resources = [
  { id: 'R001', courseId: 'C001', chapterId: 'CH001', name: '课程大纲.pdf', type: 'pdf', size: '1.2MB', url: '/uploads/demo-syllabus.pdf', uploader: '张伟', uploadTime: '2026-02-20' },
  { id: 'R002', courseId: 'C001', chapterId: 'CH002', name: '线性表课件.pptx', type: 'pptx', size: '3.8MB', url: '/uploads/demo-ch2.pptx', uploader: '张伟', uploadTime: '2026-03-01' },
  { id: 'R003', courseId: 'C001', chapterId: 'CH003', name: '二叉树练习.docx', type: 'docx', size: '860KB', url: '/uploads/demo-tree.docx', uploader: '张伟', uploadTime: '2026-03-15' },
  { id: 'R004', courseId: 'C002', chapterId: 'CH006', name: 'Web开发环境配置.pdf', type: 'pdf', size: '2.1MB', url: '/uploads/demo-web.pdf', uploader: '张伟', uploadTime: '2026-02-25' },
];

const groupNames = ['第一组', '第二组', '第三组', '第四组'];
const groups = [];
const groupMembers = [];
const students = users.filter((u) => u.role === 'student');
courses.slice(0, 3).forEach((course, ci) => {
  groupNames.forEach((name, gi) => {
    const gid = `G${String(ci * 4 + gi + 1).padStart(3, '0')}`;
    const leader = students[(gi + ci) % students.length];
    groups.push({
      id: gid, courseId: course.id, name, leaderId: leader.id, leaderName: leader.name,
      completionRate: [78, 62, 90, 45][gi], score: [88, 81, 93, 76][gi],
      currentTask: ['第三章 树与二叉树协作任务', '第二章 线性表实现', '第四章 图算法实践', '第一章 绪论调研'][gi],
      createdAt: now,
    });
    for (let mi = 0; mi < 4; mi += 1) {
      const s = students[(gi * 4 + mi + ci) % students.length];
      groupMembers.push({
        id: `GM${String(ci * 16 + gi * 4 + mi + 1).padStart(3, '0')}`,
        groupId: gid, studentId: s.id, name: s.name,
        role: mi === 0 ? '组长' : '组员',
        contribution: [30, 26, 24, 20][mi], online: mi < 2,
        joinedAt: now,
      });
    }
  });
});

const groupMessages = [
  { id: 'MSG001', groupId: 'G001', senderId: 'U101', sender: '李明', content: '大家好，我们把第三章的协作任务分工确认一下吧。', time: '09:12', isSelf: false, createdAt: now },
  { id: 'MSG002', groupId: 'G001', senderId: 'U101', sender: '李明', content: '我负责二叉树遍历部分。', time: '09:13', isSelf: true, createdAt: now },
  { id: 'MSG003', groupId: 'G001', senderId: 'U102', sender: '王芳', content: '我负责 AVL 树的实现与测试。', time: '09:15', isSelf: false, createdAt: now },
];

const groupCommits = [
  { id: 'CM001', groupId: 'G001', author: '李明', message: 'feat: 完成二叉树前中后序遍历', time: '06-22 20:15', type: 'commit', branch: 'feature/tree-traverse', status: 'merged' },
  { id: 'CM002', groupId: 'G001', author: '王芳', message: 'feat: 新增 AVL 旋转逻辑', time: '06-23 10:02', type: 'commit', branch: 'feature/avl', status: 'pending' },
];

const tasks = [
  { id: 'T001', courseId: 'C001', name: '第三章 树与二叉树协作任务', chapter: '第三章 树与二叉树', type: '小组任务', priority: '高', difficulty: '中等', deadline: '2026-06-30', startDate: '2026-06-18', status: '进行中', completionRate: 68, assignee: '第一组', peerReviewOpen: true, description: '完成二叉树遍历、AVL 树旋转与综合练习，并以小组为单位提交。', createdAt: now },
  { id: 'T002', courseId: 'C001', name: '第二章 线性表编程实现', chapter: '第二章 线性表', type: '小组任务', priority: '中', difficulty: '简单', deadline: '2026-06-20', startDate: '2026-06-05', status: '已完成', completionRate: 100, assignee: '第一组', peerReviewOpen: false, description: '实现顺序表与链表的增删改查。', createdAt: now },
  { id: 'T003', courseId: 'C002', name: '前后端分离项目实践', chapter: '第三章 后端服务', type: '小组任务', priority: '高', difficulty: '困难', deadline: '2026-07-05', startDate: '2026-06-15', status: '进行中', completionRate: 42, assignee: '第二组', peerReviewOpen: true, description: '使用 Vue + Node.js 完成一个完整的课程管理应用。', createdAt: now },
  { id: 'T004', courseId: 'C003', name: '需求分析文档编写', chapter: '第二章 需求工程', type: '个人任务', priority: '中', difficulty: '简单', deadline: '2026-06-28', startDate: '2026-06-20', status: '进行中', completionRate: 55, assignee: '个人', peerReviewOpen: false, description: '完成所选课题的需求规格说明书。', createdAt: now },
  { id: 'T005', courseId: 'C001', name: '第四章 图算法实践', chapter: '第四章 图', type: '小组任务', priority: '高', difficulty: '困难', deadline: '2026-07-12', startDate: '2026-06-25', status: '未开始', completionRate: 0, assignee: '第三组', peerReviewOpen: false, description: '实现最短路径与最小生成树算法。', createdAt: now },
  { id: 'T006', courseId: 'C002', name: '课程小测（在线）', chapter: '第二章 前端框架', type: '测验', priority: '中', difficulty: '中等', deadline: '2026-07-02', startDate: '2026-06-26', status: '未开始', completionRate: 0, assignee: '个人', peerReviewOpen: false, description: '在线测验，覆盖 Vue 基础与组件通信。', createdAt: now },
];

const subtasks = [
  { id: 'ST001', taskId: 'T001', groupId: 'G001', groupName: '第一组', name: '二叉树遍历', difficulty: '简单', assignee: '李明', status: '已完成', deadline: '2026-06-22', peerReviewOpen: true, createdAt: now },
  { id: 'ST002', taskId: 'T001', groupId: 'G001', groupName: '第一组', name: 'AVL 树实现', difficulty: '中等', assignee: '王芳', status: '待审核', deadline: '2026-06-26', peerReviewOpen: true, createdAt: now },
  { id: 'ST003', taskId: 'T001', groupId: 'G001', groupName: '第一组', name: '综合练习与测试', difficulty: '中等', assignee: null, status: '未开始', deadline: '2026-06-30', peerReviewOpen: false, createdAt: now },
  { id: 'ST004', taskId: 'T003', groupId: 'G002', groupName: '第二组', name: '接口设计', difficulty: '中等', assignee: '赵磊', status: '进行中', deadline: '2026-06-28', peerReviewOpen: false, createdAt: now },
];

const submissions = [
  { id: 'SB001', subtaskId: 'ST001', taskId: 'T001', groupId: 'G001', author: '李明', time: '2026-06-22 20:15', content: '已完成前序、中序、后序与层序遍历，包含测试用例。', status: '已通过', score: 92, feedback: '实现完整，注意补充边界条件说明。', files: [{ name: '二叉树遍历.zip', type: 'zip', size: '1.2MB' }], createdAt: now },
  { id: 'SB002', subtaskId: 'ST002', taskId: 'T001', groupId: 'G001', author: '王芳', time: '2026-06-24 10:30', content: 'AVL 四种旋转已实现并通过测试。', status: '待审核', score: null, feedback: '', files: [{ name: 'avl-tree.pdf', type: 'pdf', size: '2.4MB' }], createdAt: now },
];

const peerReviewSessions = [
  { id: 'PRS001', taskId: 'T001', courseId: 'C001', title: '树与二叉树任务互评', anonymous: true, commentRequired: true, status: '进行中', startAt: '2026-06-24', endAt: '2026-06-28', createdAt: now },
  { id: 'PRS002', taskId: 'T003', courseId: 'C002', title: '前后端项目阶段互评', anonymous: true, commentRequired: false, status: '未开始', startAt: '2026-07-01', endAt: '2026-07-05', createdAt: now },
];

const peerReviews = [
  { id: 'PR001', sessionId: 'PRS001', taskId: 'T001', courseId: 'C001', groupId: 'G001', fromStudent: '李明', toStudent: '王芳', score: 90, comment: '代码规范，测试覆盖较全。', anonymous: true, abnormal: false, createdAt: now },
  { id: 'PR002', sessionId: 'PRS001', taskId: 'T001', courseId: 'C001', groupId: 'G001', fromStudent: '王芳', toStudent: '李明', score: 88, comment: '思路清晰，文档可以更详细。', anonymous: true, abnormal: false, createdAt: now },
];

const interactions = [
  { id: 'CI001', courseId: 'C001', type: '抢答', groupName: '第一组', student: '李明', result: '回答正确', score: 10, time: '2026-06-20 10:12', createdAt: now },
  { id: 'CI002', courseId: 'C001', type: '随机抽答', groupName: '第二组', student: '王芳', result: '回答正确', score: 5, time: '2026-06-20 10:20', createdAt: now },
  { id: 'CI003', courseId: 'C002', type: '小组展示', groupName: '第一组', student: '赵磊', result: '展示优秀', score: 15, time: '2026-06-21 14:05', createdAt: now },
];

const announcements = [
  { id: 'A001', courseId: 'C001', title: '关于第三章协作任务提交的说明', content: '<p>请各小组于 <strong>6月30日 23:59</strong> 前完成提交，逾期将影响互评成绩。</p><ul><li>提交格式：ZIP 压缩包</li><li>命名规范：组号_任务名.zip</li></ul>', time: '2026-06-18 09:00', author: '张伟', createdAt: now },
  { id: 'A002', courseId: 'C001', title: '本周课堂互动安排', content: '<p>周二第 3-4 节进行二叉树专题抢答，请提前预习。</p>', time: '2026-06-22 16:30', author: '张伟', createdAt: now },
];

const evalCriteria = [
  { id: 'EC001', name: '教学内容', weight: 30, description: '内容充实、重点突出、逻辑清晰' },
  { id: 'EC002', name: '教学方法', weight: 25, description: '方法得当、启发思维、互动良好' },
  { id: 'EC003', name: '教学态度', weight: 20, description: '认真负责、耐心细致、关爱学生' },
  { id: 'EC004', name: '教学效果', weight: 25, description: '学生掌握程度与能力提升' },
];

const evalPeriods = [
  { id: 'EP001', startDate: '2026-06-20', endDate: '2026-06-30', isActive: true, anonymousOnly: true },
];

const evaluations = [
  { id: 'E001', courseId: 'C001', teacherId: 'U002', studentId: 'U101', periodId: 'EP001', scores: { EC001: 92, EC002: 88, EC003: 95, EC004: 90 }, totalScore: 91.1, comment: '讲解清晰，希望增加更多实战案例。', anonymous: true, time: '2026-06-22 18:20', createdAt: now },
  { id: 'E002', courseId: 'C001', teacherId: 'U002', studentId: 'U102', periodId: 'EP001', scores: { EC001: 88, EC002: 85, EC003: 90, EC004: 86 }, totalScore: 87.2, comment: '', anonymous: true, time: '2026-06-23 09:10', createdAt: now },
];

const complaints = [
  { id: 'CP001', studentId: 'U101', studentName: '李明', courseId: 'C001', teacherId: 'U002', teacherName: '张伟', content: '希望调整课堂互动环节的计分规则。', status: '处理中', reply: '', createdAt: now },
];

const notifications = [
  { id: 'N001', userId: 'U101', title: '任务即将截止', content: '「第三章 树与二叉树协作任务」将于 6 月 30 日截止。', type: '任务', isRead: false, createdAt: now },
  { id: 'N002', userId: 'U101', title: '互评已开启', content: '「树与二叉树任务互评」已开启，请及时完成互评。', type: '互评', isRead: false, createdAt: now },
];

const settings = [
  { id: 'S001', key: 'basic', value: { systemName: '课程小组任务协同平台', schoolName: '示例大学', semester: '2026春季学期', logo: '' }, updatedAt: now },
  { id: 'S002', key: 'security', value: { passwordMinLength: 6, loginFailLimit: 5, sessionTimeout: 12 }, updatedAt: now },
  { id: 'S003', key: 'notify', value: { taskReminder: true, reviewReminder: true, announcement: true }, updatedAt: now },
];

const teachingEvaluations = [];

// 教学班统计以真实选课 / 小组 / 任务数据为准
courses.forEach((course) => {
  course.students = enrollments.filter((e) => e.courseId === course.id).length;
  course.groups = groups.filter((g) => g.courseId === course.id).length;
  course.tasks = tasks.filter((t) => t.courseId === course.id).length;
});

export const seedData = {
  users,
  semesters,
  courseCatalog,
  courses,
  classes,
  enrollments,
  chapters,
  resources,
  groups,
  groupMembers,
  groupMessages,
  groupCommits,
  tasks,
  subtasks,
  submissions,
  peerReviewSessions,
  peerReviews,
  interactions,
  grabSessions: [],
  announcements,
  evalCriteria,
  evalPeriods,
  evaluations,
  complaints,
  notifications,
  settings,
  teachingEvaluations,
};

export const DEMO_ACCOUNTS = {
  admin: { account: 'admin', password: '123456' },
  teacher: { account: 'T2021001', password: '123456' },
  student: { account: '2021001', password: '123456' },
};
