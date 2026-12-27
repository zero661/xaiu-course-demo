import type { ReactNode } from 'react';
import Login from './pages/Login';

// 教师端
import Dashboard from './pages/teacher/Dashboard';
import CourseManagement from './pages/teacher/CourseManagement';
import CourseDetail from './pages/teacher/CourseDetail';
import TeacherTaskDetail from './pages/teacher/TeacherTaskDetail';
import MonitorAnalysis from './pages/teacher/MonitorAnalysis';
import ClassInteraction from './pages/teacher/ClassInteraction';
import PeerReview from './pages/teacher/PeerReview';
import TeachingEvaluation from './pages/teacher/TeachingEvaluation';
import SystemSettings from './pages/teacher/SystemSettings';

// 学生端
import Welcome from './pages/student/Welcome';
import StudentHome from './pages/student/StudentHome';
import MyCourses from './pages/student/MyCourses';
import StudentCourseDetail from './pages/student/StudentCourseDetail';
import GroupSpace from './pages/student/GroupSpace';
import Tasks from './pages/student/Tasks';
import TaskDetail from './pages/student/TaskDetail';
import StudentPeerReview from './pages/student/StudentPeerReview';
import StudentInteraction from './pages/student/StudentInteraction';
import Profile from './pages/student/Profile';

// 管理员端
import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherManagement from './pages/admin/TeacherManagement';
import StudentManagement from './pages/admin/StudentManagement';
import EvaluationSettings from './pages/admin/EvaluationSettings';
import AccountManagement from './pages/admin/AccountManagement';
import AdminSystemSettings from './pages/admin/AdminSystemSettings';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  public?: boolean;
}

export const routes: RouteConfig[] = [
  // 默认跳转
  { name: '登录', path: '/login', element: <Login />, public: true },
  { name: '欢迎页', path: '/welcome', element: <Welcome />, public: true },

  // 教师端
  { name: '工作台', path: '/teacher/dashboard', element: <Dashboard /> },
  { name: '课程管理', path: '/teacher/courses', element: <CourseManagement /> },
  { name: '课程详情', path: '/teacher/courses/:id', element: <CourseDetail /> },
  { name: '任务详情', path: '/teacher/courses/:id/tasks/:taskId', element: <TeacherTaskDetail /> },
  { name: '监控分析', path: '/teacher/monitor', element: <MonitorAnalysis /> },
  { name: '课堂互动', path: '/teacher/interaction', element: <ClassInteraction /> },
  { name: '互评管理', path: '/teacher/peer-review', element: <PeerReview /> },
  { name: '评教管理', path: '/teacher/evaluation', element: <TeachingEvaluation /> },
  { name: '系统设置', path: '/teacher/settings', element: <SystemSettings /> },

  // 学生端
  { name: '学生首页', path: '/student/home', element: <StudentHome /> },
  { name: '我的课程', path: '/student/courses', element: <MyCourses /> },
  { name: '课程详情', path: '/student/courses/:id', element: <StudentCourseDetail /> },
  { name: '小组空间', path: '/student/group', element: <GroupSpace /> },
  { name: '任务', path: '/student/tasks', element: <Tasks /> },
  { name: '任务详情', path: '/student/tasks/:taskId', element: <TaskDetail /> },
  { name: '互评', path: '/student/peer-review', element: <StudentPeerReview /> },
  { name: '课堂互动', path: '/student/interaction', element: <StudentInteraction /> },
  { name: '个人资料', path: '/student/profile', element: <Profile /> },

  // 管理员端
  { name: '管理工作台', path: '/admin/dashboard', element: <AdminDashboard /> },
  { name: '教师管理', path: '/admin/teachers', element: <TeacherManagement /> },
  { name: '学生管理', path: '/admin/students', element: <StudentManagement /> },
  { name: '评教设置', path: '/admin/evaluation-settings', element: <EvaluationSettings /> },
  { name: '账号管理', path: '/admin/accounts', element: <AccountManagement /> },
  { name: '系统设置', path: '/admin/settings', element: <AdminSystemSettings /> },
];
