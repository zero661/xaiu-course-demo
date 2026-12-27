# 前后端联调规范（页面写操作接入真实后端）

本项目的页面**数据读取**已由 `src/data/appData.js` 统一从后端 REST API 加载，导出名称与旧 mock 数据完全一致，因此页面无需改动读取逻辑。本规范仅用于把页面中的**写操作**（新增/修改/删除/提交/上传/评分等）接到真实后端，形成完整闭环。

## 1. 数据与工具

```js
import http from '@/services/http';                 // axios 实例，baseURL=/api，自动携带 JWT
import { refreshAppData, courses, groups, tasks } from '@/data/appData';
import { authState } from '@/services/auth';        // authState.user = { id, name, role, account, studentId, ... }
```

- `http.get/post/put/patch/delete` 返回后端响应体 `{ code, message, data }`
- 成功后调用 `await refreshAppData()` 重新拉取全部业务数据（真源），再把页面本地 `ref` 与 store 中的响应式数组同步（例如 `list.value = courses.map(c => ({ ...c }))`），不要使用 `location.reload()`。
- 失败统一 `toast.error(err?.response?.data?.message || err?.message || '操作失败')`，保持原有 UI 与文案风格不变，仅替换数据操作逻辑。

## 2. 通用规则

1. **绝对不要修改页面模板结构、样式类名、文案**，只替换 JS 中的数据操作函数。
2. 页面加载数据使用 store 导出的响应式集合（已就绪），不要重新引入 mock 数据。
3. 所有写操作必须是 `async`，按钮处理函数中先 `try/catch`，成功后提示并刷新。
4. 上传文件使用 `FormData`，字段名以后端路由为准。
5. 页面里如果维护了本地数组/对象副本，写成功后从 store 重新同步，保证 UI 立即更新。
6. 完成后运行 `npx vite build` 检查语法（如多人并行修改，改完只需报告，由主流程统一构建）。

## 3. 后端接口清单

### 认证 / 个人
- `POST /auth/login` `{ account, password, role }`
- `GET /auth/me`
- `PUT /auth/password` `{ oldPassword, newPassword }`
- `PUT /users/profile` `{ name?, email?, phone?, avatar? }`

### 学期（教务处）
- `GET /semesters`（全体可读）、`POST /semesters` `{ name, academicYear, termNo, startDate, endDate, enrollStart, enrollEnd, status, isCurrent }`
- `PUT /semesters/:id`、`DELETE /semesters/:id`、`POST /semesters/:id/current`
- 状态：`未开始` / `选课中` / `进行中` / `已结束`；有教学班的学期不可删除

### 课程库（教务处）
- `GET /catalog`（管理员/教师）、`POST /catalog` `{ code, name, credits, hours, category, department, description? }`
- `PUT /catalog/:id`、`DELETE /catalog/:id`；已被开课的课程不可删除

### 教学班（开课 / 选课）
- `GET /courses`（管理员全部 / 教师本人 / 学生已选）、`GET /courses/:id`
- `POST /courses`（仅管理员开课）`{ catalogId, semesterId, teacherId, classNo, capacity, schedule, classroom, status, enrollStatus, description? }`
- `PUT /courses/:id`（管理员调整教师/排课/容量；教师仅 `description`、`status`）、`DELETE /courses/:id`（仅管理员撤销）
- `GET /courses/available?semesterId=`（学生选课中心）
- `POST /courses/:id/select`（学生选课）、`DELETE /courses/:id/select`（学生退课，同时移出课程小组）
- `POST /courses/:id/chapters` `{ title, parentId?, orderNo? }`、`PUT /courses/:id/chapters/:chapterId`、`DELETE ...`
- `POST /courses/:id/resources`（multipart：`file` 字段 + `chapterId?`）→ 返回资料记录
- `GET /courses/:id/students`、`POST /courses/:id/students/import` `{ students: [...] }`、`DELETE /courses/:id/students/:studentId`
- `POST /courses/:id/announcements` `{ title, content }`

### 小组
- `GET /groups`（按角色过滤）、`GET /groups/:id`、`POST /groups`
- `POST /groups/auto-assign` `{ courseId, groupSize? }`
- `PUT /groups/:id`、`DELETE /groups/:id`
- `POST /groups/:id/members` `{ studentId }`、`DELETE /groups/:id/members/:memberId`
- `POST /groups/:id/join`（学生加入）、`POST /groups/:id/leave`（学生退出）
- `POST /groups/:id/messages` `{ content }`、`POST /groups/:id/commits` `{ message, type?, branch? }`

### 任务
- `GET /tasks`、`GET /tasks/:id`
- `POST /tasks` `{ courseId, name, deadline, startDate?, type?, priority?, difficulty?, chapter?, description?, assignee?, peerReviewOpen? }`
- `PUT /tasks/:id`、`DELETE /tasks/:id`
- `POST /tasks/:id/subtasks` `{ name, assignee?, deadline?, difficulty?, groupId? }`
- `POST /tasks/subtasks/:subId/claim`（学生认领，body 可空）
- `PUT /tasks/subtasks/:subId` `{ assignee?, status?, name?, deadline? }`
- `DELETE /tasks/subtasks/:subId`
- `POST /tasks/:id/submissions`（multipart：`files` 最多 5 个 + `content`、`groupId`、`subtaskId?`）
- `PATCH /tasks/submissions/:subId/review` `{ status: '已通过'|'已驳回', score?, comment? }`

### 互评
- `GET /peer-reviews/sessions`、`POST /peer-reviews/sessions` `{ taskId, title, startAt?, endAt? }`
- `PATCH /peer-reviews/sessions/:id/status` `{ status: '进行中'|'已结束' }`
- `POST /peer-reviews/submit` `{ sessionId, reviews: [{ toStudentId, toStudent, score, comment? }], groupId? }`
- `GET /peer-reviews/results?taskId=`

### 课堂互动 / 抢答
- `GET /interactions`、`POST /interactions` `{ courseId, type, groupId?, student?, content?, score? }`
- `GET /interactions/ranking`
- `POST /interactions/grab/start` `{ courseId, mode: 'group'|'personal', duration? }`
- `POST /interactions/grab/:id/answer`（学生）
- `POST /interactions/grab/:id/end`

### 评教 / 投诉
- `GET /evaluations/criteria`、`POST /evaluations/criteria` `{ name, weight, description? }`、`PUT/DELETE /evaluations/criteria/:id`
- `GET /evaluations/periods`、`POST /evaluations/periods` `{ name, startDate, endDate, isActive? }`、`PUT /evaluations/periods/:id`
- `GET /evaluations/my`、`POST /evaluations` `{ courseId, scores: { criteriaId: score }, comment? }`
- `GET /evaluations`（教师/管理员）、`GET /evaluations/stats`
- `POST /evaluations/complaints` `{ courseId?, content }`、`GET /evaluations/complaints`、`PATCH /evaluations/complaints/:id` `{ status, reply? }`

### 通知
- `GET /notifications`、`PATCH /notifications/:id/read`、`POST /notifications/read-all`、`DELETE /notifications/:id`

### 用户管理（管理员）
- `GET /users?role=&keyword=&page=&pageSize=`
- `POST /users` `{ name, account, password?, role, studentId?, className?, workId?, department?, email?, phone? }`
- `PUT /users/:id`、`DELETE /users/:id`
- `POST /users/import` `{ users: [...] }`
- `PATCH /users/:id/status` `{ status: '启用'|'停用' }`
- `POST /users/:id/reset-password` `{ password? }`

### 系统
- `GET /system/settings/:key`、`PUT /system/settings/:key` `{ value }`
- `GET /system/backup`（返回 JSON，可直接下载）
- `GET /system/info`

### 统计（只读）
- `GET /stats/teacher/dashboard`、`GET /stats/teacher/monitor`
- `GET /stats/admin/dashboard`、`GET /stats/course/:id`

## 4. 常见示例

```js
// 新增课程
async function saveCourse() {
  try {
    await http.post('/courses', { name: form.value.name, code: form.value.code, semester: form.value.semester });
    await refreshAppData();
    list.value = courses.map((c) => ({ ...c }));
    dialogVisible.value = false;
    toast.success(`课程「${form.value.name}」创建成功`);
  } catch (e) {
    toast.error(e?.response?.data?.message || e.message);
  }
}

// 上传资料
async function uploadResource(file, chapterId) {
  const fd = new FormData();
  fd.append('file', file);
  if (chapterId) fd.append('chapterId', chapterId);
  await http.post(`/courses/${courseId}/resources`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  await refreshAppData();
}
```

## 5. 注意

- 页面展示所需的数据已经在 `appData.js` 中适配为旧结构（如 `group.members` 为姓名数组、`task.difficulty` 为 1-5 数字），写操作入参请使用后端要求的字段名（如 `assignee`、`studentId`、`groupId`）。
- 任何接口若返回 404/参数不符，先读 `proj_server/src/routes/*.js` 以实际路由和字段为准。
