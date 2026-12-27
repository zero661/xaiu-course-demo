// Mock 数据 - 课程小组任务协同平台

export const teacherInfo = {
  id: 'T001',
  name: '张伟',
  avatar: '',
  title: '副教授',
  department: '计算机学院',
};

// 教学班
export const teachingClasses = [
  { id: 'TC001', name: '软件工程2026春-01班', courseId: 'C001', courseName: '软件工程', students: 28 },
  { id: 'TC002', name: '软件工程2026春-02班', courseId: 'C001', courseName: '软件工程', students: 28 },
  { id: 'TC003', name: '数据结构2026春-01班', courseId: 'C002', courseName: '数据结构', students: 48 },
  { id: 'TC004', name: '操作系统2026春-01班', courseId: 'C003', courseName: '操作系统', students: 60 },
  { id: 'TC005', name: '算法设计2026春-01班', courseId: 'C006', courseName: '算法设计', students: 38 },
];

export const studentInfo = {
  id: 'S2021001',
  name: '李明',
  avatar: '',
  studentId: '2021001',
  group: '天工组',
  completionRate: 78,
  todayTasks: 3,
};

export const courses = [
  { id: 'C001', name: '软件工程', code: 'SE2026', semester: '2026春', teacher: '张伟', students: 56, groups: 8, tasks: 12, status: '进行中', inviteCode: 'SE8821', createdAt: '2026-02-20' },
  { id: 'C002', name: '数据结构', code: 'DS2026', semester: '2026春', teacher: '李红', students: 48, groups: 6, tasks: 10, status: '进行中', inviteCode: 'DS4432', createdAt: '2026-02-21' },
  { id: 'C003', name: '操作系统', code: 'OS2026', semester: '2026春', teacher: '王强', students: 60, groups: 10, tasks: 15, status: '进行中', inviteCode: 'OS7734', createdAt: '2026-02-22' },
  { id: 'C004', name: '计算机网络', code: 'CN2025', semester: '2025秋', teacher: '张伟', students: 52, groups: 7, tasks: 11, status: '已结束', inviteCode: 'CN9921', createdAt: '2025-09-05' },
  { id: 'C005', name: '数据库原理', code: 'DB2025', semester: '2025秋', teacher: '刘洋', students: 45, groups: 6, tasks: 9, status: '已结束', inviteCode: 'DB6612', createdAt: '2025-09-06' },
  { id: 'C006', name: '算法设计', code: 'AD2026', semester: '2026春', teacher: '陈静', students: 38, groups: 5, tasks: 8, status: '进行中', inviteCode: 'AD3341', createdAt: '2026-02-23' },
];

// 学生列表（扩展字段）
export const students = [
  { id: 'S001', name: '李明', studentId: '2021001', class: '计科21-1班', email: 'liming@edu.cn', phone: '138****0001', group: '天工组', avatar: '', completionRate: 85 },
  { id: 'S002', name: '王芳', studentId: '2021002', class: '计科21-1班', email: 'wangfang@edu.cn', phone: '138****0002', group: '天工组', avatar: '', completionRate: 92 },
  { id: 'S003', name: '张华', studentId: '2021003', class: '计科21-2班', email: 'zhanghua@edu.cn', phone: '138****0003', group: '启航组', avatar: '', completionRate: 78 },
  { id: 'S004', name: '刘洋', studentId: '2021004', class: '计科21-2班', email: 'liuyang@edu.cn', phone: '138****0004', group: '启航组', avatar: '', completionRate: 65 },
  { id: 'S005', name: '陈静', studentId: '2021005', class: '计科21-3班', email: 'chenjing@edu.cn', phone: '138****0005', group: '创新组', avatar: '', completionRate: 90 },
  { id: 'S006', name: '赵磊', studentId: '2021006', class: '计科21-3班', email: 'zhaolei@edu.cn', phone: '138****0006', group: '创新组', avatar: '', completionRate: 72 },
  { id: 'S007', name: '孙婷', studentId: '2021007', class: '计科21-4班', email: 'sunting@edu.cn', phone: '138****0007', group: '先锋组', avatar: '', completionRate: 88 },
  { id: 'S008', name: '周杰', studentId: '2021008', class: '计科21-4班', email: 'zhoujie@edu.cn', phone: '138****0008', group: '先锋组', avatar: '', completionRate: 55 },
  { id: 'S009', name: '吴浩', studentId: '2021009', class: '计科21-1班', email: 'wuhao@edu.cn', phone: '138****0009', group: '天工组', avatar: '', completionRate: 80 },
  { id: 'S010', name: '林小红', studentId: '2021010', class: '计科21-1班', email: 'linxh@edu.cn', phone: '138****0010', group: '天工组', avatar: '', completionRate: 75 },
];

export const groups = [
  { id: 'G001', name: '天工组', leader: '李明', members: ['李明', '王芳', '吴浩', '林小红'], completionRate: 88, score: 245, currentTask: 'API接口开发' },
  { id: 'G002', name: '启航组', leader: '张华', members: ['张华', '刘洋', '郑云', '许佳'], completionRate: 72, score: 198, currentTask: '数据库设计' },
  { id: 'G003', name: '创新组', leader: '陈静', members: ['陈静', '赵磊', '黄鑫', '宋晓'], completionRate: 91, score: 267, currentTask: '前端UI开发' },
  { id: 'G004', name: '先锋组', leader: '孙婷', members: ['孙婷', '周杰', '韩雪', '曹阳'], completionRate: 65, score: 176, currentTask: '单元测试' },
  { id: 'G005', name: '卓越组', leader: '冯丽', members: ['冯丽', '邓超', '彭博', '蒋云'], completionRate: 79, score: 221, currentTask: '需求文档' },
  { id: 'G006', name: '博学组', leader: '邹华', members: ['邹华', '谢婷', '秦明', '苏丽'], completionRate: 83, score: 234, currentTask: '系统测试' },
];

// 任务（含类型、互评开关）
export const tasks = [
  { id: 'T001', name: '需求分析报告', deadline: '2026-06-30', startDate: '2026-06-01', completionRate: 85, status: '进行中', priority: '高', difficulty: 3, assignee: '天工组', type: '简答', peerReview: true, chapter: '第一章 需求工程' },
  { id: 'T002', name: 'API接口设计文档', deadline: '2026-07-05', startDate: '2026-06-05', completionRate: 60, status: '进行中', priority: '高', difficulty: 4, assignee: '启航组', type: '程序', peerReview: false, chapter: '第二章 系统设计' },
  { id: 'T003', name: '数据库ER图', deadline: '2026-06-28', startDate: '2026-06-01', completionRate: 100, status: '已完成', priority: '中', difficulty: 3, assignee: '创新组', type: '讨论', peerReview: true, chapter: '第二章 系统设计' },
  { id: 'T004', name: '前端原型设计', deadline: '2026-07-10', startDate: '2026-06-10', completionRate: 40, status: '进行中', priority: '中', difficulty: 2, assignee: '先锋组', type: '简答', peerReview: false, chapter: '第三章 界面设计' },
  { id: 'T005', name: '单元测试用例', deadline: '2026-07-15', startDate: '2026-06-15', completionRate: 20, status: '未开始', priority: '低', difficulty: 3, assignee: '卓越组', type: '程序', peerReview: true, chapter: '第四章 测试与验收' },
  { id: 'T006', name: '部署文档', deadline: '2026-06-25', startDate: '2026-05-25', completionRate: 0, status: '已逾期', priority: '高', difficulty: 2, assignee: '博学组', type: '简答', peerReview: false, chapter: '第四章 测试与验收' },
];

// 子任务（含难度）
export const subTasks = [
  { id: 'ST001', taskId: 'T001', name: '用户需求调研', assignee: '李明', status: '已完成', deadline: '2026-06-22', difficulty: '简单' },
  { id: 'ST002', taskId: 'T001', name: '竞品分析', assignee: '王芳', status: '已完成', deadline: '2026-06-24', difficulty: '中等' },
  { id: 'ST003', taskId: 'T001', name: '需求文档撰写', assignee: '吴浩', status: '进行中', deadline: '2026-06-28', difficulty: '中等' },
  { id: 'ST004', taskId: 'T001', name: '需求评审', assignee: '林小红', status: '未开始', deadline: '2026-06-30', difficulty: '困难' },
  { id: 'ST005', taskId: 'T002', name: 'RESTful接口规范', assignee: '张华', status: '进行中', deadline: '2026-07-01', difficulty: '中等' },
  { id: 'ST006', taskId: 'T002', name: 'Swagger文档输出', assignee: '刘洋', status: '未开始', deadline: '2026-07-05', difficulty: '简单' },
];

export const submissions = [
  { id: 'SB001', student: '李明', task: '需求分析报告', time: '2026-06-23 14:32', status: '待审核', file: 'requirement.pdf' },
  { id: 'SB002', student: '王芳', task: 'API接口设计', time: '2026-06-22 10:15', status: '已通过', file: 'api_design.docx' },
  { id: 'SB003', student: '陈静', task: '数据库ER图', time: '2026-06-21 16:44', status: '已通过', file: 'er_diagram.png' },
  { id: 'SB004', student: '张华', task: '前端原型设计', time: '2026-06-20 09:30', status: '已驳回', file: 'prototype.fig' },
  { id: 'SB005', student: '周杰', task: '单元测试用例', time: '2026-06-19 20:11', status: '待审核', file: 'test_cases.xlsx' },
];

export const announcements = [
  { id: 'A001', title: '期末项目答辩通知', time: '2026-06-20', content: '<p>本课程期末项目答辩将于<strong>7月15日</strong>举行，请各小组提前准备PPT和演示文稿。</p><ul><li>答辩时间：15分钟/组</li><li>顺序：按小组编号</li><li>地点：教学楼B301</li></ul>' },
  { id: 'A002', title: '第三阶段任务发布', time: '2026-06-15', content: '<p>第三阶段开发任务已发布，请各小组查看并领取相应子任务，截止时间为<strong>6月30日</strong>。</p>' },
  { id: 'A003', title: '互评开放通知', time: '2026-06-10', content: '<p>本周互评功能已开放，请同学们认真完成对组内成员的评分，评分结果将计入最终成绩。</p>' },
];

// 课程章节（树形结构）
export const courseChapters = [
  { id: 'CH001', courseId: 'C001', title: '第一章 需求工程', order: 1, parentId: null },
  { id: 'CH002', courseId: 'C001', title: '1.1 需求分析概述', order: 1, parentId: 'CH001' },
  { id: 'CH003', courseId: 'C001', title: '1.2 用户需求调研方法', order: 2, parentId: 'CH001' },
  { id: 'CH004', courseId: 'C001', title: '1.3 需求文档规范', order: 3, parentId: 'CH001' },
  { id: 'CH005', courseId: 'C001', title: '第二章 系统设计', order: 2, parentId: null },
  { id: 'CH006', courseId: 'C001', title: '2.1 架构设计模式', order: 1, parentId: 'CH005' },
  { id: 'CH007', courseId: 'C001', title: '2.2 数据库设计', order: 2, parentId: 'CH005' },
  { id: 'CH008', courseId: 'C001', title: '2.3 API接口设计', order: 3, parentId: 'CH005' },
  { id: 'CH009', courseId: 'C001', title: '第三章 界面设计', order: 3, parentId: null },
  { id: 'CH010', courseId: 'C001', title: '3.1 原型设计工具', order: 1, parentId: 'CH009' },
  { id: 'CH011', courseId: 'C001', title: '第四章 测试与验收', order: 4, parentId: null },
  { id: 'CH012', courseId: 'C001', title: '4.1 单元测试', order: 1, parentId: 'CH011' },
  { id: 'CH013', courseId: 'C001', title: '4.2 集成测试', order: 2, parentId: 'CH011' },
];

// 课程资料（含章节关联）
export const courseResources = [
  { id: 'R001', name: '第一章 需求工程.pptx', type: 'pptx', size: '3.2MB', uploadTime: '2026-02-25', uploader: '张伟', chapterId: 'CH001' },
  { id: 'R002', name: '软件工程导论-教材.pdf', type: 'pdf', size: '12.8MB', uploadTime: '2026-02-20', uploader: '张伟', chapterId: 'CH001' },
  { id: 'R003', name: '需求调研问卷模板.docx', type: 'docx', size: '0.8MB', uploadTime: '2026-02-28', uploader: '张伟', chapterId: 'CH003' },
  { id: 'R004', name: '第二章 系统设计.pptx', type: 'pptx', size: '4.1MB', uploadTime: '2026-03-05', uploader: '张伟', chapterId: 'CH005' },
  { id: 'R005', name: 'UML建模工具使用手册.docx', type: 'docx', size: '1.5MB', uploadTime: '2026-03-10', uploader: '张伟', chapterId: 'CH006' },
  { id: 'R006', name: 'ER图设计规范.pdf', type: 'pdf', size: '2.3MB', uploadTime: '2026-03-12', uploader: '张伟', chapterId: 'CH007' },
  { id: 'R007', name: 'Swagger API文档模板.xlsx', type: 'xlsx', size: '0.6MB', uploadTime: '2026-03-15', uploader: '张伟', chapterId: 'CH008' },
  { id: 'R008', name: '实验指导书.pdf', type: 'pdf', size: '5.6MB', uploadTime: '2026-03-20', uploader: '张伟', chapterId: 'CH011' },
  { id: 'R009', name: '单元测试用例模板.xlsx', type: 'xlsx', size: '0.4MB', uploadTime: '2026-03-22', uploader: '张伟', chapterId: 'CH012' },
];

export const peerReviews = [
  { from: '李明', to: '王芳', score: 92, comment: '积极参与，代码质量高', isAnonymous: false },
  { from: '王芳', to: '李明', score: 88, comment: '沟通能力强，协作度好', isAnonymous: false },
  { from: '陈静', to: '赵磊', score: 45, comment: '参与度不够，需改进', isAnonymous: true, isAbnormal: true },
  { from: '张华', to: '刘洋', score: 78, comment: '文档编写规范', isAnonymous: false },
  { from: '孙婷', to: '周杰', score: 65, comment: '需要更主动', isAnonymous: true },
];

export const classInteractions = [
  { id: 'CI001', type: '随机抽答', group: '天工组', student: '李明', result: '回答正确', score: 10, time: '2026-06-23 09:15' },
  { id: 'CI002', type: '抢答', group: '创新组', student: '陈静', result: '最快抢答', score: 15, time: '2026-06-23 09:30' },
  { id: 'CI003', type: '小组加分', group: '先锋组', student: '-', result: '表现优秀', score: 20, time: '2026-06-23 10:00' },
  { id: 'CI004', type: '随机抽答', group: '启航组', student: '张华', result: '回答正确', score: 10, time: '2026-06-23 10:20' },
];

export const rankingData = [
  { rank: 1, group: '创新组', score: 267, delta: '+15' },
  { rank: 2, group: '天工组', score: 245, delta: '+10' },
  { rank: 3, group: '博学组', score: 234, delta: '+5' },
  { rank: 4, group: '卓越组', score: 221, delta: '+0' },
  { rank: 5, group: '启航组', score: 198, delta: '-5' },
  { rank: 6, group: '先锋组', score: 176, delta: '-10' },
];

export const chartTaskTrend = {
  weeks: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'],
  completed: [5, 12, 18, 25, 32, 40, 48, 56],
  total: [10, 18, 24, 32, 42, 52, 60, 68],
};

export const chartParticipation = {
  groups: ['天工组', '启航组', '创新组', '先锋组', '卓越组', '博学组'],
  rates: [92, 75, 95, 68, 82, 88],
};

export const chartWeeklyActive = {
  days: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  active: [42, 38, 55, 61, 48, 25, 18],
};

export const chartGroupProgress = {
  groups: ['天工组', '启航组', '创新组', '先锋组', '卓越组', '博学组'],
  rates: [88, 72, 91, 65, 79, 83],
};

export const chartRadarGroups = [
  { group: '天工组', data: [88, 92, 78, 85, 90] },
  { group: '创新组', data: [95, 88, 92, 80, 86] },
];

// 词云数据
export const wordCloudData = [
  { name: '需求分析', value: 95 }, { name: '代码审查', value: 88 }, { name: 'API设计', value: 82 },
  { name: '测试用例', value: 76 }, { name: '数据库', value: 71 }, { name: '前端开发', value: 68 },
  { name: '协作', value: 65 }, { name: '文档', value: 60 }, { name: '部署', value: 55 },
  { name: '调试', value: 52 }, { name: '重构', value: 48 }, { name: '性能优化', value: 45 },
  { name: '版本控制', value: 42 }, { name: '安全', value: 38 }, { name: '用户体验', value: 35 },
  { name: '接口联调', value: 32 }, { name: '架构设计', value: 30 }, { name: '算法', value: 28 },
];

// 参与度数据（折线+柱形）
export const participationTrendData = {
  weeks: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'],
  groupData: {
    '天工组': [72, 78, 85, 88, 91, 89, 92, 94],
    '创新组': [80, 85, 90, 92, 94, 93, 96, 95],
    '启航组': [60, 65, 70, 72, 75, 74, 76, 78],
  },
  submissionCount: [8, 14, 20, 28, 35, 42, 50, 58],
};

export const teachingEvaluations = [
  { id: 'E001', score: 5, comment: '张老师讲课清晰，案例丰富，非常受益！', time: '2026-06-22', anonymous: true },
  { id: 'E002', score: 4, comment: '内容充实，但希望课后能有更多答疑时间。', time: '2026-06-21', anonymous: true },
  { id: 'E003', score: 5, comment: '互动性强，小组任务设计合理，学到了很多。', time: '2026-06-20', anonymous: true },
  { id: 'E004', score: 3, comment: '部分知识点讲解较快，建议放慢节奏。', time: '2026-06-19', anonymous: true },
  { id: 'E005', score: 5, comment: '课程组织有序，评分公平，满意！', time: '2026-06-18', anonymous: true },
];

export const systemSettings = {
  basic: { platformName: '课程小组任务协同平台', maxGroupSize: 8, minGroupSize: 3, allowSelfGroup: true },
  scoring: { taskWeight: 40, peerReviewWeight: 30, classInteractionWeight: 30, anonymousReview: true },
  security: { sessionTimeout: 30, maxLoginAttempts: 5, requireEmailVerify: true },
};

// 学生端 Mock 数据
export const studentCourses = [
  { id: 'C001', name: '软件工程', teacher: '张伟', tasks: 3, completionRate: 78, status: '进行中' },
  { id: 'C002', name: '数据结构', teacher: '李红', tasks: 2, completionRate: 90, status: '进行中' },
  { id: 'C003', name: '操作系统', teacher: '王强', tasks: 1, completionRate: 60, status: '进行中' },
];

// 学生任务（含章节）
export const studentTasks = [
  { id: 'T001', name: '需求分析报告', course: '软件工程', courseId: 'C001', chapter: '第一章 需求工程', difficulty: 3, deadline: '2026-06-30', startDate: '2026-06-01', status: '进行中', priority: '高', type: '简答', peerReview: true },
  { id: 'T002', name: 'API接口设计', course: '软件工程', courseId: 'C001', chapter: '第二章 系统设计', difficulty: 4, deadline: '2026-07-05', startDate: '2026-06-05', status: '未开始', priority: '高', type: '程序', peerReview: false },
  { id: 'T003', name: '数据库ER图', course: '软件工程', courseId: 'C001', chapter: '第二章 系统设计', difficulty: 3, deadline: '2026-06-28', startDate: '2026-06-01', status: '已提交', priority: '中', type: '讨论', peerReview: true },
  { id: 'T004', name: '排序算法实现', course: '数据结构', courseId: 'C002', chapter: '第三章 排序算法', difficulty: 4, deadline: '2026-07-05', startDate: '2026-06-05', status: '未开始', priority: '高', type: '程序', peerReview: false },
  { id: 'T005', name: '二叉树遍历', course: '数据结构', courseId: 'C002', chapter: '第二章 树结构', difficulty: 3, deadline: '2026-06-20', startDate: '2026-05-20', status: '已评分', priority: '中', type: '程序', peerReview: false },
  { id: 'T006', name: '进程调度模拟', course: '操作系统', courseId: 'C003', chapter: '第四章 进程管理', difficulty: 3, deadline: '2026-07-10', startDate: '2026-06-10', status: '未开始', priority: '中', type: '程序', peerReview: false },
];

// 小组成员（按课程）
export const courseGroups: Record<string, { groupName: string; members: { id: string; name: string; role: string; avatar: string; contribution: number; online: boolean }[]; tasks: { name: string; progress: number; assignee: string }[]; messages: { id: number; sender: string; content: string; time: string; isSelf: boolean }[] }> = {
  C001: {
    groupName: '天工组',
    members: [
      { id: 'M001', name: '李明', role: '组长', avatar: '', contribution: 85, online: true },
      { id: 'M002', name: '王芳', role: '成员', avatar: '', contribution: 78, online: false },
      { id: 'M003', name: '吴浩', role: '成员', avatar: '', contribution: 72, online: true },
      { id: 'M004', name: '林小红', role: '成员', avatar: '', contribution: 65, online: false },
    ],
    tasks: [
      { name: 'API接口开发', progress: 60, assignee: '李明' },
      { name: '前端页面实现', progress: 40, assignee: '王芳' },
      { name: '数据库设计', progress: 90, assignee: '吴浩' },
      { name: '单元测试', progress: 20, assignee: '林小红' },
    ],
    messages: [
      { id: 1, sender: '王芳', content: '大家下午好，今天讨论API接口方案', time: '14:30', isSelf: false },
      { id: 2, sender: '李明', content: '好的，我已经画好接口流程图了', time: '14:31', isSelf: true },
      { id: 3, sender: '吴浩', content: '数据库那边差不多了，今晚可以联调', time: '14:32', isSelf: false },
    ],
  },
  C002: {
    groupName: '算法先锋组',
    members: [
      { id: 'M005', name: '李明', role: '成员', avatar: '', contribution: 80, online: true },
      { id: 'M006', name: '陈静', role: '组长', avatar: '', contribution: 90, online: true },
      { id: 'M007', name: '赵磊', role: '成员', avatar: '', contribution: 70, online: false },
    ],
    tasks: [
      { name: '排序算法实现', progress: 30, assignee: '李明' },
      { name: '复杂度分析', progress: 60, assignee: '陈静' },
      { name: '测试报告', progress: 10, assignee: '赵磊' },
    ],
    messages: [
      { id: 1, sender: '陈静', content: '大家好，第三章任务已经发布', time: '10:00', isSelf: false },
      { id: 2, sender: '李明', content: '好的，我来做排序那块', time: '10:05', isSelf: true },
    ],
  },
  C003: {
    groupName: '系统组',
    members: [
      { id: 'M008', name: '李明', role: '成员', avatar: '', contribution: 75, online: true },
      { id: 'M009', name: '孙婷', role: '组长', avatar: '', contribution: 85, online: false },
    ],
    tasks: [
      { name: '进程调度', progress: 0, assignee: '李明' },
      { name: '内存管理', progress: 20, assignee: '孙婷' },
    ],
    messages: [
      { id: 1, sender: '孙婷', content: '进程调度实验要开始了', time: '09:00', isSelf: false },
    ],
  },
};

export const groupMembers = [
  { id: 'M001', name: '李明', role: '组长', avatar: '', contribution: 85, online: true },
  { id: 'M002', name: '王芳', role: '成员', avatar: '', contribution: 78, online: false },
  { id: 'M003', name: '吴浩', role: '成员', avatar: '', contribution: 72, online: true },
  { id: 'M004', name: '林小红', role: '成员', avatar: '', contribution: 65, online: false },
];

export const groupTasks = [
  { name: 'API接口开发', progress: 60, assignee: '李明' },
  { name: '前端页面实现', progress: 40, assignee: '王芳' },
  { name: '数据库设计', progress: 90, assignee: '吴浩' },
  { name: '单元测试', progress: 20, assignee: '林小红' },
];

export const chatMessages = [
  { id: 1, sender: '王芳', content: '大家下午好，今天我们来讨论API接口的设计方案', time: '14:30', isSelf: false },
  { id: 2, sender: '李明', content: '好的，我已经画好了接口流程图，等下发给大家看', time: '14:31', isSelf: true },
  { id: 3, sender: '吴浩', content: '数据库那边也差不多了，今晚可以联调', time: '14:32', isSelf: false },
  { id: 4, sender: '林小红', content: '我来负责写测试用例，明天给你们', time: '14:33', isSelf: false },
];

export const peerReviewMembers = [
  { id: 'M002', name: '王芳', avatar: '', role: '成员', score: 0, comment: '' },
  { id: 'M003', name: '吴浩', avatar: '', role: '成员', score: 0, comment: '' },
  { id: 'M004', name: '林小红', avatar: '', role: '成员', score: 0, comment: '' },
];

// ============ 管理员端 Mock 数据 ============

export const adminInfo = {
  id: 'A001',
  name: '系统管理员',
  avatar: '',
  role: '超级管理员',
};

export const adminTeachers = [
  { id: 'T001', name: '张伟', workId: 'T2021001', email: 'zhangwei@edu.cn', phone: '138****1001', department: '计算机学院', status: '正常', courses: 4, account: 'zhangwei', password: 'Zw@123456' },
  { id: 'T002', name: '李红', workId: 'T2021002', email: 'lihong@edu.cn', phone: '138****1002', department: '计算机学院', status: '正常', courses: 2, account: 'lihong', password: 'Lh@123456' },
  { id: 'T003', name: '王强', workId: 'T2021003', email: 'wangqiang@edu.cn', phone: '138****1003', department: '软件学院', status: '正常', courses: 3, account: 'wangqiang', password: 'Wq@123456' },
  { id: 'T004', name: '刘洋', workId: 'T2021004', email: 'liuyang2@edu.cn', phone: '138****1004', department: '软件学院', status: '禁用', courses: 1, account: 'liuyang2', password: 'Ly@123456' },
  { id: 'T005', name: '陈静', workId: 'T2021005', email: 'chenjing2@edu.cn', phone: '138****1005', department: '信息学院', status: '正常', courses: 2, account: 'chenjing2', password: 'Cj@123456' },
];

export const adminStudents = [
  { id: 'S001', name: '李明', studentId: '2021001', class: '计科21-1班', email: 'liming@edu.cn', phone: '138****0001', status: '正常', account: '2021001', password: 'S@2021001' },
  { id: 'S002', name: '王芳', studentId: '2021002', class: '计科21-1班', email: 'wangfang@edu.cn', phone: '138****0002', status: '正常', account: '2021002', password: 'S@2021002' },
  { id: 'S003', name: '张华', studentId: '2021003', class: '计科21-2班', email: 'zhanghua@edu.cn', phone: '138****0003', status: '正常', account: '2021003', password: 'S@2021003' },
  { id: 'S004', name: '刘洋', studentId: '2021004', class: '计科21-2班', email: 'liuyang@edu.cn', phone: '138****0004', status: '禁用', account: '2021004', password: 'S@2021004' },
  { id: 'S005', name: '陈静', studentId: '2021005', class: '计科21-3班', email: 'chenjing@edu.cn', phone: '138****0005', status: '正常', account: '2021005', password: 'S@2021005' },
  { id: 'S006', name: '赵磊', studentId: '2021006', class: '计科21-3班', email: 'zhaolei@edu.cn', phone: '138****0006', status: '正常', account: '2021006', password: 'S@2021006' },
];

export const adminEvalCriteria = [
  { id: 'EC001', name: '教学内容质量', weight: 25, description: '课程内容丰富度、准确性、前沿性' },
  { id: 'EC002', name: '教学方法创新', weight: 20, description: '教学手段多样性、互动性' },
  { id: 'EC003', name: '教师态度责任', weight: 20, description: '教师认真度、答疑及时性' },
  { id: 'EC004', name: '课程组织安排', weight: 20, description: '时间合理性、任务设计合理性' },
  { id: 'EC005', name: '学生收获成长', weight: 15, description: '实际学习收获、能力提升' },
];

export const evalPeriodConfig = {
  startDate: '2026-06-15',
  endDate: '2026-07-15',
  isActive: true,
  anonymousOnly: true,
};

export const adminStats = {
  teacherCount: 48,
  studentCount: 1260,
  courseCount: 86,
  activeUsers: 342,
  teacherGrowth: [12, 15, 18, 20, 22, 25, 28, 32, 36, 40, 44, 48],
  studentGrowth: [200, 350, 480, 600, 720, 850, 950, 1050, 1120, 1180, 1220, 1260],
  months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  activeCoursesByMonth: [8, 12, 22, 30, 38, 45, 52, 58, 65, 70, 78, 86],
};

// ======== 按任务/小组的互评数据 ========
// 每个任务下各小组的互评情况
export const taskPeerReviewData: Record<string, {
  groupId: string; groupName: string;
  members: { name: string; avgScore: number; scores: Record<string, number>; comment: string }[];
}[]> = {
  T001: [
    {
      groupId: 'G001', groupName: '天工组',
      members: [
        { name: '李明', avgScore: 88, scores: { 王芳: 90, 吴浩: 85, 林小红: 88 }, comment: '组织能力强，推进有力' },
        { name: '王芳', avgScore: 92, scores: { 李明: 94, 吴浩: 90, 林小红: 92 }, comment: '代码质量高，文档规范' },
        { name: '吴浩', avgScore: 75, scores: { 李明: 78, 王芳: 72, 林小红: 76 }, comment: '参与度一般，需加强' },
        { name: '林小红', avgScore: 82, scores: { 李明: 85, 王芳: 80, 吴浩: 81 }, comment: '沟通顺畅，测试完整' },
      ],
    },
    {
      groupId: 'G002', groupName: '启航组',
      members: [
        { name: '张华', avgScore: 86, scores: { 刘洋: 88, 郑云: 84, 许佳: 86 }, comment: '需求理解准确' },
        { name: '刘洋', avgScore: 45, scores: { 张华: 44, 郑云: 46, 许佳: 45 }, comment: '参与度极低，问题较多', },
        { name: '郑云', avgScore: 79, scores: { 张华: 80, 刘洋: 77, 许佳: 80 }, comment: '积极配合，按时完成' },
        { name: '许佳', avgScore: 91, scores: { 张华: 92, 刘洋: 90, 郑云: 91 }, comment: '技术能力突出' },
      ],
    },
  ],
  T002: [
    {
      groupId: 'G001', groupName: '天工组',
      members: [
        { name: '李明', avgScore: 90, scores: { 王芳: 92, 吴浩: 88, 林小红: 90 }, comment: 'API设计很规范' },
        { name: '王芳', avgScore: 87, scores: { 李明: 88, 吴浩: 86, 林小红: 87 }, comment: '接口文档完善' },
        { name: '吴浩', avgScore: 72, scores: { 李明: 74, 王芳: 70, 林小红: 72 }, comment: '需要更主动' },
        { name: '林小红', avgScore: 80, scores: { 李明: 82, 王芳: 78, 吴浩: 80 }, comment: '配合良好' },
      ],
    },
  ],
};

// ======== 按任务/小组的数据分析 ========
export const taskGroupAnalytics: Record<string, {
  groupId: string; groupName: string;
  completionRate: number;
  participationTrend: number[];
  wordCloud: { name: string; value: number }[];
}[]> = {
  T001: [
    { groupId: 'G001', groupName: '天工组', completionRate: 88, participationTrend: [70, 78, 85, 90, 92, 88, 91, 94], wordCloud: [{ name: '需求分析', value: 95 }, { name: '用户调研', value: 82 }, { name: '文档编写', value: 75 }, { name: '评审会议', value: 65 }, { name: '原型设计', value: 58 }, { name: '竞品分析', value: 50 }] },
    { groupId: 'G002', groupName: '启航组', completionRate: 72, participationTrend: [60, 65, 70, 68, 72, 70, 74, 73], wordCloud: [{ name: '需求文档', value: 90 }, { name: '调研', value: 75 }, { name: '访谈', value: 68 }, { name: '功能点', value: 60 }, { name: '用例', value: 55 }] },
    { groupId: 'G003', groupName: '创新组', completionRate: 95, participationTrend: [80, 85, 88, 92, 94, 93, 96, 95], wordCloud: [{ name: '需求分析', value: 98 }, { name: '用户故事', value: 88 }, { name: '原型', value: 80 }, { name: '验收', value: 72 }, { name: '迭代', value: 65 }] },
    { groupId: 'G004', groupName: '先锋组', completionRate: 60, participationTrend: [55, 58, 62, 60, 63, 61, 65, 64], wordCloud: [{ name: '需求文档', value: 70 }, { name: '调研', value: 60 }, { name: '整理', value: 52 }] },
  ],
  T002: [
    { groupId: 'G001', groupName: '天工组', completionRate: 60, participationTrend: [50, 55, 60, 62, 58, 65, 63, 68], wordCloud: [{ name: 'API设计', value: 92 }, { name: 'RESTful', value: 85 }, { name: 'Swagger', value: 78 }, { name: '接口文档', value: 70 }, { name: '联调', value: 62 }] },
    { groupId: 'G002', groupName: '启航组', completionRate: 45, participationTrend: [40, 45, 42, 48, 46, 50, 49, 52], wordCloud: [{ name: '接口规范', value: 80 }, { name: 'REST', value: 72 }, { name: '文档', value: 65 }] },
  ],
  T003: [
    { groupId: 'G003', groupName: '创新组', completionRate: 100, participationTrend: [85, 90, 95, 98, 100, 100, 100, 100], wordCloud: [{ name: 'ER图', value: 95 }, { name: '数据库', value: 88 }, { name: '范式', value: 80 }, { name: '主键', value: 72 }, { name: '外键', value: 65 }, { name: '索引', value: 58 }] },
  ],
};

// ======== git-like 协同提交记录 ========
export const groupCommits: Record<string, {
  id: string; author: string; message: string; time: string;
  type: 'commit' | 'merge' | 'branch'; branch: string; status: 'merged' | 'pending' | 'rejected';
}[]> = {
  G001: [
    { id: 'c001', author: '李明', message: '完成用户需求调研报告初稿', time: '2026-06-23 14:30', type: 'commit', branch: 'feature/调研', status: 'merged' },
    { id: 'c002', author: '王芳', message: '竞品分析文档 v1.0', time: '2026-06-23 15:10', type: 'commit', branch: 'feature/竞品', status: 'merged' },
    { id: 'c003', author: '李明', message: 'Merge: 合并调研与竞品分析', time: '2026-06-23 16:00', type: 'merge', branch: 'main', status: 'merged' },
    { id: 'c004', author: '吴浩', message: '需求文档框架搭建', time: '2026-06-24 09:00', type: 'commit', branch: 'feature/文档', status: 'pending' },
    { id: 'c005', author: '林小红', message: '需求评审意见整理', time: '2026-06-24 10:30', type: 'commit', branch: 'feature/评审', status: 'pending' },
  ],
};

// ======================================================================
// 统一确认子任务数据（每任务×每小组）
// 键格式: `${taskId}--${groupId}`
// 这是教师端和学生端共用的"最终确认子任务"，不再区分教师预设/组长建立
// ======================================================================

export type SubFile = {
  name: string;
  type: 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'png' | 'jpg' | 'zip' | 'txt';
  size: string;
  /** mock内容摘要，用于前端预览展示 */
  preview: string;
};

export type ConfirmedSubmission = {
  id: string;
  author: string;
  time: string;
  content: string;
  status: '待审核' | '已通过' | '已驳回';
  files: SubFile[];
};

export type ConfirmedSubTask = {
  id: string;
  taskId: string;
  groupId: string;
  groupName: string;
  name: string;
  difficulty: '简单' | '中等' | '困难' | '专家';
  assignee: string | null;
  status: '未开始' | '进行中' | '待审核' | '已完成';
  deadline: string;
  peerReviewOpen: boolean;
  submissions: ConfirmedSubmission[];
};

/**
 * 每任务×每小组的最终确认子任务列表
 * Key: `${taskId}--${groupId}`
 */
export const confirmedSubTasks: Record<string, ConfirmedSubTask[]> = {
  // ── T001 × G001 天工组 ──────────────────────────────────────
  'T001--G001': [
    {
      id: 'CGST-T001-G001-001', taskId: 'T001', groupId: 'G001', groupName: '天工组',
      name: '用户需求调研', difficulty: '简单', assignee: '王芳',
      status: '已完成', deadline: '2026-06-22', peerReviewOpen: true,
      submissions: [{
        id: 'SUB-001', author: '王芳', time: '2026-06-22 14:00',
        content: '完成了30份问卷调研，访谈了15名潜在用户，整理出12条核心用户痛点，包括信息同步不及时、任务进度不透明等主要问题，调研报告已撰写完毕。',
        status: '已通过',
        files: [
          { name: '用户需求调研报告.pdf', type: 'pdf', size: '2.3MB', preview: '调研报告共28页，涵盖问卷设计、数据统计、用户画像、需求优先级排序四大板块。核心发现：72%用户希望实时看到组员进度，65%用户反映现有工具缺乏协作功能。' },
          { name: '原始问卷数据.xlsx', type: 'xlsx', size: '0.8MB', preview: 'Excel工作簿含3个Sheet：原始填写数据(30行×18列)、统计汇总、交叉分析图表。' },
        ],
      }],
    },
    {
      id: 'CGST-T001-G001-002', taskId: 'T001', groupId: 'G001', groupName: '天工组',
      name: '竞品分析', difficulty: '中等', assignee: '吴浩',
      status: '已完成', deadline: '2026-06-24', peerReviewOpen: true,
      submissions: [{
        id: 'SUB-002', author: '吴浩', time: '2026-06-24 11:00',
        content: '对比了飞书、钉钉、Trello、Jira、Notion共5款同类协作产品，从功能、UI、定价、用户口碑4个维度建立了竞品矩阵，提炼出差异化机会点3条。',
        status: '已通过',
        files: [
          { name: '竞品分析文档.docx', type: 'docx', size: '1.5MB', preview: 'Word文档共22页，包含竞品功能对比表(5×24矩阵)、SWOT分析、差异化机会点章节，配有截图插图15张。' },
          { name: '竞品功能对比表.xlsx', type: 'xlsx', size: '0.6MB', preview: '对比5款产品在任务管理、协作、通知、权限、数据导出5大模块的详细功能清单。' },
        ],
      }],
    },
    {
      id: 'CGST-T001-G001-003', taskId: 'T001', groupId: 'G001', groupName: '天工组',
      name: '需求文档撰写', difficulty: '中等', assignee: '林小红',
      status: '待审核', deadline: '2026-06-28', peerReviewOpen: false,
      submissions: [{
        id: 'SUB-003', author: '林小红', time: '2026-06-27 20:30',
        content: '基于调研和竞品分析，完成了PRD文档初稿，涵盖核心功能22条用户故事，已通过组内评审，提交教师审核。',
        status: '待审核',
        files: [
          { name: 'PRD需求文档v1.0.docx', type: 'docx', size: '3.1MB', preview: 'PRD文档包含产品背景、目标用户画像、核心功能清单(22条)、用户故事地图、验收标准、非功能需求6个章节，共38页。' },
        ],
      }],
    },
    {
      id: 'CGST-T001-G001-004', taskId: 'T001', groupId: 'G001', groupName: '天工组',
      name: '需求评审会组织', difficulty: '困难', assignee: '李明',
      status: '进行中', deadline: '2026-06-30', peerReviewOpen: false,
      submissions: [],
    },
  ],

  // ── T001 × G002 启航组 ──────────────────────────────────────
  'T001--G002': [
    {
      id: 'CGST-T001-G002-001', taskId: 'T001', groupId: 'G002', groupName: '启航组',
      name: '用户访谈', difficulty: '简单', assignee: '张华',
      status: '已完成', deadline: '2026-06-22', peerReviewOpen: true,
      submissions: [{
        id: 'SUB-010', author: '张华', time: '2026-06-22 16:00',
        content: '完成了10位同学的深度访谈，录音共计5小时，整理了访谈笔记并提炼出8条需求洞察。',
        status: '已通过',
        files: [
          { name: '访谈纪要整理.docx', type: 'docx', size: '1.2MB', preview: '10篇访谈纪要，每篇包含受访者基本信息、核心痛点、功能期望3个维度，最后汇总需求洞察8条。' },
        ],
      }],
    },
    {
      id: 'CGST-T001-G002-002', taskId: 'T001', groupId: 'G002', groupName: '启航组',
      name: '需求优先级排序', difficulty: '中等', assignee: '郑云',
      status: '进行中', deadline: '2026-06-27', peerReviewOpen: false,
      submissions: [],
    },
    {
      id: 'CGST-T001-G002-003', taskId: 'T001', groupId: 'G002', groupName: '启航组',
      name: '需求规格书编写', difficulty: '中等', assignee: '许佳',
      status: '未开始', deadline: '2026-06-30', peerReviewOpen: false,
      submissions: [],
    },
    {
      id: 'CGST-T001-G002-004', taskId: 'T001', groupId: 'G002', groupName: '启航组',
      name: '数据安全需求分析', difficulty: '困难', assignee: '刘洋',
      status: '未开始', deadline: '2026-06-30', peerReviewOpen: false,
      submissions: [],
    },
  ],

  // ── T001 × G003 创新组 ──────────────────────────────────────
  'T001--G003': [
    {
      id: 'CGST-T001-G003-001', taskId: 'T001', groupId: 'G003', groupName: '创新组',
      name: '问题域建模', difficulty: '中等', assignee: '陈静',
      status: '已完成', deadline: '2026-06-20', peerReviewOpen: true,
      submissions: [{
        id: 'SUB-020', author: '陈静', time: '2026-06-20 10:00',
        content: '完成问题域建模，绘制了上下文图、问题分解树和涉众地图，使用UML用例图描述了9个核心场景。',
        status: '已通过',
        files: [
          { name: '问题域建模.png', type: 'png', size: '1.8MB', preview: '高清PNG图片2张：上下文图(3层关系)和用例图(9个主要用例，15个扩展点)。' },
          { name: '需求建模说明.docx', type: 'docx', size: '0.9MB', preview: '14页说明文档，逐一解释建模决策依据，附参考文献列表。' },
        ],
      }],
    },
    {
      id: 'CGST-T001-G003-002', taskId: 'T001', groupId: 'G003', groupName: '创新组',
      name: '原型设计', difficulty: '中等', assignee: '赵磊',
      status: '已完成', deadline: '2026-06-23', peerReviewOpen: true,
      submissions: [{
        id: 'SUB-021', author: '赵磊', time: '2026-06-23 14:30',
        content: '使用Figma完成了高保真原型设计，覆盖11个核心页面，包含完整的交互流程和设计规范文档。',
        status: '待审核',
        files: [
          { name: 'UI原型设计稿.png', type: 'png', size: '4.2MB', preview: '原型截图合集，11个页面全景图，包含组件库截图和标注说明。' },
          { name: '交互说明文档.pdf', type: 'pdf', size: '2.1MB', preview: '18页PDF，逐页说明交互逻辑、状态变化和边界情况处理。' },
        ],
      }],
    },
    {
      id: 'CGST-T001-G003-003', taskId: 'T001', groupId: 'G003', groupName: '创新组',
      name: '需求确认与验收标准', difficulty: '困难', assignee: '黄鑫',
      status: '未开始', deadline: '2026-06-30', peerReviewOpen: false,
      submissions: [],
    },
  ],

  // ── T001 × G004 先锋组 ──────────────────────────────────────
  'T001--G004': [
    {
      id: 'CGST-T001-G004-001', taskId: 'T001', groupId: 'G004', groupName: '先锋组',
      name: '市场需求分析', difficulty: '中等', assignee: '孙婷',
      status: '已完成', deadline: '2026-06-21', peerReviewOpen: true,
      submissions: [{
        id: 'SUB-030', author: '孙婷', time: '2026-06-21 18:00',
        content: '参考行业报告分析了高校协作软件市场，整理了国内外10款产品的市场份额、用户规模及功能定位。',
        status: '已通过',
        files: [
          { name: '市场分析报告.pdf', type: 'pdf', size: '3.6MB', preview: '25页报告，含市场规模估算、竞争格局分析、用户画像3大板块，配有8张图表。' },
        ],
      }],
    },
    {
      id: 'CGST-T001-G004-002', taskId: 'T001', groupId: 'G004', groupName: '先锋组',
      name: '功能需求清单', difficulty: '简单', assignee: '周杰',
      status: '未开始', deadline: '2026-06-28', peerReviewOpen: false,
      submissions: [],
    },
  ],

  // ── T002 × G001 天工组 ──────────────────────────────────────
  'T002--G001': [
    {
      id: 'CGST-T002-G001-001', taskId: 'T002', groupId: 'G001', groupName: '天工组',
      name: 'RESTful接口设计', difficulty: '中等', assignee: '李明',
      status: '进行中', deadline: '2026-07-03', peerReviewOpen: false,
      submissions: [],
    },
    {
      id: 'CGST-T002-G001-002', taskId: 'T002', groupId: 'G001', groupName: '天工组',
      name: 'Swagger文档输出', difficulty: '简单', assignee: '王芳',
      status: '未开始', deadline: '2026-07-05', peerReviewOpen: false,
      submissions: [],
    },
    {
      id: 'CGST-T002-G001-003', taskId: 'T002', groupId: 'G001', groupName: '天工组',
      name: '接口安全设计', difficulty: '困难', assignee: '吴浩',
      status: '未开始', deadline: '2026-07-05', peerReviewOpen: false,
      submissions: [],
    },
  ],

  // ── T002 × G002 启航组 ──────────────────────────────────────
  'T002--G002': [
    {
      id: 'CGST-T002-G002-001', taskId: 'T002', groupId: 'G002', groupName: '启航组',
      name: 'API版本控制方案', difficulty: '中等', assignee: '张华',
      status: '待审核', deadline: '2026-07-03', peerReviewOpen: false,
      submissions: [{
        id: 'SUB-040', author: '张华', time: '2026-07-02 22:00',
        content: '制定了API版本控制策略，采用URL路径版本控制(v1/v2)，并编写了版本迁移指南。',
        status: '待审核',
        files: [
          { name: 'API版本控制方案.docx', type: 'docx', size: '1.0MB', preview: '12页文档，包含版本控制策略选型对比、URL设计规范、向后兼容原则、Breaking Change处理流程。' },
        ],
      }],
    },
    {
      id: 'CGST-T002-G002-002', taskId: 'T002', groupId: 'G002', groupName: '启航组',
      name: '接口测试用例', difficulty: '简单', assignee: '许佳',
      status: '未开始', deadline: '2026-07-05', peerReviewOpen: false,
      submissions: [],
    },
  ],

  // ── T003 × G003 创新组 ──────────────────────────────────────
  'T003--G003': [
    {
      id: 'CGST-T003-G003-001', taskId: 'T003', groupId: 'G003', groupName: '创新组',
      name: '实体关系分析', difficulty: '中等', assignee: '陈静',
      status: '已完成', deadline: '2026-06-20', peerReviewOpen: true,
      submissions: [{
        id: 'SUB-050', author: '陈静', time: '2026-06-19 16:00',
        content: '完成了系统核心实体识别，确定了8个主要实体及其12条关系，绘制了初版ER图并标注了基数约束。',
        status: '已通过',
        files: [
          { name: 'ER图_初版.png', type: 'png', size: '1.2MB', preview: '高清ER图，包含8个实体(用户、课程、任务、子任务、小组、提交记录、互评记录、公告)及关系标注。' },
        ],
      }],
    },
    {
      id: 'CGST-T003-G003-002', taskId: 'T003', groupId: 'G003', groupName: '创新组',
      name: '数据库范式化', difficulty: '困难', assignee: '赵磊',
      status: '已完成', deadline: '2026-06-24', peerReviewOpen: true,
      submissions: [{
        id: 'SUB-051', author: '赵磊', time: '2026-06-24 09:00',
        content: '对ER图进行3NF规范化处理，拆分了2个复合属性，消除了3处传递依赖，最终输出了规范化的数据库设计文档和建表SQL。',
        status: '已通过',
        files: [
          { name: '数据库设计文档.pdf', type: 'pdf', size: '2.8MB', preview: '22页PDF，包含规范化过程说明、最终表结构(16张表)、字段类型说明、索引设计建议。' },
          { name: '建表SQL.txt', type: 'txt', size: '28KB', preview: 'CREATE TABLE语句文件，含16张表完整DDL，包括外键约束、索引、注释，可直接在MySQL 8.0执行。' },
        ],
      }],
    },
  ],
};

// ======================================================================
// 学生端已认领子任务快查（当前用户=李明，分组G001）
// 所有 assignee === '李明' 的 ConfirmedSubTask 的ID集合
// ======================================================================
export const CURRENT_USER = '李明';
export const CURRENT_GROUP_ID = 'G001';
export const CURRENT_GROUP_NAME = '天工组';

/** 当前学生已认领的子任务（从 confirmedSubTasks 中汇总） */
export const myConfirmedSubTasks: ConfirmedSubTask[] = Object.values(confirmedSubTasks)
  .flat()
  .filter((st) => st.assignee === CURRENT_USER);

// ======================================================================
// 兼容旧字段 groupSubTasks（保留，以免未更新页面报错）
// ======================================================================
export const groupSubTasks: Record<string, {
  id: string; name: string; difficulty: '简单' | '中等' | '困难' | '专家';
  assignee: string | null; status: '未开始' | '进行中' | '待审核' | '已完成';
  deadline: string; peerReviewOpen: boolean; refTaskId: string;
  submissions: { author: string; time: string; content: string; status: '待审核' | '已通过' | '已驳回' }[];
}[]> = {
  G001: (confirmedSubTasks['T001--G001'] ?? []).map((st) => ({
    id: st.id, name: st.name, difficulty: st.difficulty,
    assignee: st.assignee, status: st.status, deadline: st.deadline,
    peerReviewOpen: st.peerReviewOpen, refTaskId: st.taskId,
    submissions: st.submissions.map((s) => ({ author: s.author, time: s.time, content: s.content, status: s.status })),
  })),
};

// ======== 学生个人资料 ========
export const currentStudentProfile = {
  id: 'S2021001',
  name: '李明',
  studentId: '2021001',
  email: 'liming@edu.cn',
  phone: '138****0001',
  department: '计算机学院',
  class: '计科21-1班',
  avatar: '',
  role: '组长',
  totalTasks: 12,
  completedTasks: 9,
  score: 245,
};
