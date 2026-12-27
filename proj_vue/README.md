# 基于 Vue 的课程小组任务协同平台

> 本科毕业设计系统实现。前端由原 `proj_ts`（React + TS）重构为 **Vue 3 + JavaScript**，页面结构与交互视觉与原项目保持一致；后端按开题报告技术路线与《功能模块设计》独立实现为 **Node.js + Express + JWT + WebSocket + MySQL 8.0 + Redis** 服务。
>
> 前端所有业务数据均通过 REST API 读写 MySQL，登录鉴权、任务协同、互评、抢答、评教、用户管理等流程已形成完整闭环。

## 一、工程结构（前后端同级）

```
project-2026-11-16/
├── proj_ts/                 # 原 React 工程（保留对照）
├── proj_vue/                # 前端：Vue 3 + Vite + Tailwind + ECharts
│   ├── src/data/appData.js  # 真实 API 驱动的响应式数据仓库
│   ├── src/services/http.js # Axios（/api 代理 + JWT）
│   ├── src/pages/           # 26 个页面（学生 9 / 教师 9 / 管理员 6 / 登录 / 欢迎）
│   └── docs/INTEGRATION.md  # 前后端联调规范
└── proj_server/             # 后端：Express + MySQL + WebSocket
    ├── .env                 # 数据库账号 root / admin
    └── src/
        ├── routes/          # 11 个业务路由模块
        ├── db/              # MySQL 驱动、24 张表 DDL、种子数据
        ├── services/        # 缓存、通知、互评异常检测
        └── ws/              # 抢答与课堂实时频道
```

## 二、技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | Vue 3（`<script setup>`，JavaScript）、Vue Router 4、Vite 7、Tailwind CSS 3.4、lucide-vue-next、vue-sonner |
| 图表 | ECharts 6（`BaseChart.vue` + `lib/charts.js`） |
| 网络 | Axios（baseURL `/api`，JWT Bearer） |
| 实时 | WebSocket（`ws`）：抢答、课堂频道、在线人数 |
| 后端 | Node.js + Express 4 + RESTful + multer |
| 认证 | JWT（jsonwebtoken）+ bcryptjs，角色 admin / teacher / student |
| 数据库 | MySQL 8.0（mysql2），24 张表 + 视图 |
| 缓存 | Redis（可选，未配置自动降级进程内缓存） |

## 三、快速启动

```bash
# 1. 安装依赖（前端 + 后端）
cd proj_vue
npm run install:all          # 等价：npm install 且 npm --prefix ../proj_server install

# 2. 初始化数据库（仅首次；账号 root，密码 admin）
npm --prefix ../proj_server run seed

# 3. 启动后端（http://localhost:3001）
npm run server

# 4. 另开终端启动前端（http://localhost:5173）
npm run dev
```

生产构建：`npm run build`（产物 `proj_vue/dist`），后端 `NODE_ENV=production` 时自动托管该目录。

### 数据库配置

`proj_server/.env` 已按本机环境配置：

```ini
DB_DRIVER=mysql
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=admin
MYSQL_DATABASE=course_group_system
```

`schema.sql` 会创建数据库与 24 张业务表，`seed.js` 写入课程、班级、小组、任务、互评、评教等演示数据。Redis 留空时使用内存缓存。

### 演示账号（密码均为 123456）

| 角色 | 账号 |
| --- | --- |
| 教务处（管理员） | `admin` |
| 教师 | `T2021001` |
| 学生 | `2021001` |

登录必须依赖后端服务；后端不可用时登录页会直接提示错误，不再降级为本地模拟账号。

## 四、完整闭环说明

| 角色 | 已打通的写操作 |
| --- | --- |
| 教务处（管理员） | 学期新增/编辑/设为当前、课程库维护、从课程库开课（指定教师/排课/容量）、选课名单导入与移除、教师学生账号管理、评教维护、系统设置与备份 |
| 教师 | 教学班信息维护（说明/状态）、章节增删、资料上传、学生导入、公告发布、小组创建/自动分组/成员调整、任务与子任务创建、提交批阅、互评会话管理、课堂抢答与加分、设置保存 |
| 学生 | 选课/退课、加入/退出小组、认领与指派子任务、上传成果提交、组内互评、抢答作答、评教与投诉、个人资料与密码修改 |

教学组织遵循真实高校流程：**教务处维护学期与课程库 → 开课生成教学班并指定任课教师 → 学生选课进入教学班 → 教师建小组/发任务 → 学生提交 → 教师批阅 → 学生评教**。课程数据以「教学班」为单位（一个课程库课程在同一学期可开多个班）。

页面读取统一走 `src/data/appData.js`：登录成功后先拉取课程、任务、小组、提交、互评、评教等数据，再挂载路由；写操作完成后调用 `refreshAppData()` 自动刷新，页面无需手动刷新。

## 五、功能模块与实现对应

### 教务处（管理员）

| 功能 | 前端页面 | 后端接口 |
| --- | --- | --- |
| 工作台统计 | AdminDashboard | `GET /api/stats/admin/dashboard` |
| 学期管理 | AcademicAffairs | `GET/POST/PUT/DELETE /api/semesters`、`POST /:id/current` |
| 课程库 | AcademicAffairs | `GET/POST/PUT/DELETE /api/catalog` |
| 开课 / 教学班 | AcademicAffairs | `GET/POST/PUT/DELETE /api/courses` |
| 选课名单 | AcademicAffairs | `GET /api/courses/:id/students`、`POST /:id/students/import`、`DELETE /:id/students/:studentId` |
| 教师管理 | TeacherManagement | `GET/POST/PUT/DELETE /api/users` |
| 学生管理 / 导入 | StudentManagement | `/api/users`、`POST /api/users/import` |
| 账号管理 | AccountManagement | 状态、重置密码、删除 |
| 评教管理 | EvaluationSettings | `/api/evaluations/criteria|periods|complaints` |
| 系统设置 / 备份 | AdminSystemSettings | `/api/system/settings/:key`、`/api/system/backup` |

### 教师

| 功能 | 前端页面 | 后端接口 |
| --- | --- | --- |
| 我的教学班 | CourseManagement | `GET /api/courses`（仅本人）、`PUT /api/courses/:id` |
| 课程与资料 | CourseDetail | `/api/courses/:id`、`/:id/resources` |
| 小组管理 | CourseDetail | `/api/groups`、`/auto-assign`、`/:id/members` |
| 任务与批阅 | TeacherTaskDetail | `/api/tasks`、`/submissions/:id/review` |
| 监控分析 | MonitorAnalysis | `GET /api/stats/teacher/monitor` |
| 课堂互动 | ClassInteraction | `/api/interactions/grab/*` + WebSocket |
| 互评管理 | PeerReview | `/api/peer-reviews/sessions|results` |
| 评教查看 | TeachingEvaluation | `GET /api/evaluations`、`/stats` |

### 学生

| 功能 | 前端页面 | 后端接口 |
| --- | --- | --- |
| 选课中心 | CourseSelection | `GET /api/courses/available`、`POST/DELETE /api/courses/:id/select` |
| 课程 / 资料 | MyCourses、StudentCourseDetail | `/api/courses`、`/:id` |
| 小组协同 | GroupSpace | `/:id/join|leave`、`/:id/messages`、`/:id/commits` |
| 任务提交 | Tasks、TaskDetail | `/api/tasks/:id/submissions`、`/subtasks/:id/claim` |
| 互评 | StudentPeerReview | `POST /api/peer-reviews/submit` |
| 抢答 | StudentInteraction | `POST /api/interactions/grab/:id/answer` |
| 个人中心 | Profile | `PUT /api/users/profile`、`/api/auth/password` |

## 六、API 与实时通信

- 统一前缀 `/api`，成功 `{ code: 0, message, data }`，鉴权头 `Authorization: Bearer <token>`
- 模块：auth、users、semesters、catalog、courses、groups、tasks、peer-reviews、interactions、evaluations、notifications、stats、system
- WebSocket：`ws://localhost:3001/ws?role=&channel=`，消息类型 `join` / `presence` / `grab_start` / `grab_answer` / `grab_winner` / `grab_end` / `chat`

完整接口清单见 [docs/INTEGRATION.md](docs/INTEGRATION.md)。

## 七、毕业设计要点对应

| 开题报告要求 | 实现位置 |
| --- | --- |
| Vue 3 组件化前端 | `src/pages`、`src/components` |
| 数据可视化 | ECharts 6，`BaseChart.vue`、`lib/charts.js` |
| RESTful + JWT | `server/src/routes`、`middleware/auth.js` |
| WebSocket 实时互动 | `server/src/ws/index.js`、`composables/useRealtime.js` |
| MySQL 8.0 持久化 | `server/src/db/schema.sql`（24 表 + 视图） |
| Redis 缓存 | `server/src/services/cache.js`（自动降级） |
| 互评异常检测 | `server/src/services/anomaly.js`（Z-Score > 2） |
| 任务 / 小组 / 互评 / 评教 / 抢答闭环 | 见第四、五节 |

## 八、说明

- ECharts 体积较大，构建时会有 >500kB chunk 提示，属正常现象。
- 若需重置演示数据，重新执行 `npm --prefix ../proj_server run seed`。
- `DB_DRIVER=memory` 仍可用于无 MySQL 环境的纯接口演示，但推荐使用 MySQL 模式完整体验。
