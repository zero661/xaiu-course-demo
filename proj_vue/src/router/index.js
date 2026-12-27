import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: () => import('@/pages/Login.vue'), meta: { title: '登录' } },
  { path: '/welcome', name: 'welcome', component: () => import('@/pages/student/Welcome.vue'), meta: { title: '欢迎页' } },

  // 教师端
  { path: '/teacher/dashboard', name: 'teacher-dashboard', component: () => import('@/pages/teacher/Dashboard.vue'), meta: { title: '工作台' } },
  { path: '/teacher/courses', name: 'teacher-courses', component: () => import('@/pages/teacher/CourseManagement.vue'), meta: { title: '课程管理' } },
  { path: '/teacher/courses/:id', name: 'teacher-course-detail', component: () => import('@/pages/teacher/CourseDetail.vue'), meta: { title: '课程详情' } },
  { path: '/teacher/courses/:id/tasks/:taskId', name: 'teacher-task-detail', component: () => import('@/pages/teacher/TeacherTaskDetail.vue'), meta: { title: '任务详情' } },
  { path: '/teacher/courses/:id/tasks/:taskId/review', name: 'teacher-task-review', component: () => import('@/pages/teacher/TaskReview.vue'), meta: { title: '批改作业' } },
  { path: '/teacher/monitor', name: 'teacher-monitor', component: () => import('@/pages/teacher/MonitorAnalysis.vue'), meta: { title: '监控分析' } },
  { path: '/teacher/interaction', name: 'teacher-interaction', component: () => import('@/pages/teacher/ClassInteraction.vue'), meta: { title: '课堂互动' } },
  { path: '/teacher/peer-review', name: 'teacher-peer-review', component: () => import('@/pages/teacher/PeerReview.vue'), meta: { title: '互评管理' } },
  { path: '/teacher/evaluation', name: 'teacher-evaluation', component: () => import('@/pages/teacher/TeachingEvaluation.vue'), meta: { title: '评教管理' } },
  { path: '/teacher/settings', name: 'teacher-settings', component: () => import('@/pages/teacher/SystemSettings.vue'), meta: { title: '系统设置' } },

  // 学生端
  { path: '/student/home', name: 'student-home', component: () => import('@/pages/student/StudentHome.vue'), meta: { title: '学生首页' } },
  { path: '/student/courses', name: 'student-courses', component: () => import('@/pages/student/MyCourses.vue'), meta: { title: '我的课程' } },
  { path: '/student/courses/:id', name: 'student-course-detail', component: () => import('@/pages/student/StudentCourseDetail.vue'), meta: { title: '课程详情' } },
  { path: '/student/group', name: 'student-group', component: () => import('@/pages/student/GroupSpace.vue'), meta: { title: '小组空间' } },
  { path: '/student/tasks', name: 'student-tasks', component: () => import('@/pages/student/Tasks.vue'), meta: { title: '任务' } },
  { path: '/student/tasks/:taskId', name: 'student-task-detail', component: () => import('@/pages/student/TaskDetail.vue'), meta: { title: '任务详情' } },
  { path: '/student/tasks/:taskId/submit', name: 'student-task-submit', component: () => import('@/pages/student/TaskSubmit.vue'), meta: { title: '提交任务' } },
  { path: '/student/peer-review', name: 'student-peer-review', component: () => import('@/pages/student/StudentPeerReview.vue'), meta: { title: '互评' } },
  { path: '/student/interaction', name: 'student-interaction', component: () => import('@/pages/student/StudentInteraction.vue'), meta: { title: '课堂互动' } },
  { path: '/student/profile', name: 'student-profile', component: () => import('@/pages/student/Profile.vue'), meta: { title: '个人资料' } },

  // 管理员端
  { path: '/admin/dashboard', name: 'admin-dashboard', component: () => import('@/pages/admin/AdminDashboard.vue'), meta: { title: '管理工作台' } },
  { path: '/admin/academic', name: 'admin-academic', component: () => import('@/pages/admin/AcademicAffairs.vue'), meta: { title: '教务管理' } },
  { path: '/admin/teachers', name: 'admin-teachers', component: () => import('@/pages/admin/TeacherManagement.vue'), meta: { title: '教师管理' } },
  { path: '/admin/students', name: 'admin-students', component: () => import('@/pages/admin/StudentManagement.vue'), meta: { title: '学生管理' } },
  { path: '/admin/evaluation-settings', name: 'admin-evaluation-settings', component: () => import('@/pages/admin/EvaluationSettings.vue'), meta: { title: '评教设置' } },
  { path: '/admin/accounts', name: 'admin-accounts', component: () => import('@/pages/admin/AccountManagement.vue'), meta: { title: '账号管理' } },
  { path: '/admin/settings', name: 'admin-settings', component: () => import('@/pages/admin/AdminSystemSettings.vue'), meta: { title: '系统设置' } },

  { path: '/:pathMatch(.*)*', redirect: '/login' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

router.afterEach((to) => {
  document.title = to.meta?.title ? `${to.meta.title} - 课程小组任务协同平台` : '课程小组任务协同平台';
});

export default router;
