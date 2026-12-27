/**
 * 数据表元信息：统一维护“接口字段(camelCase) ↔ MySQL 列名(snake_case)”映射。
 * 内存驱动与 MySQL 驱动共用该元信息，保证两种运行模式行为一致。
 */
export const TABLES = {
  users: {
    prefix: 'U',
    json: [],
    columns: {
      id: 'id', account: 'account', password: 'password', name: 'name', role: 'role',
      workId: 'work_id', studentId: 'student_id', email: 'email', phone: 'phone',
      departmentId: 'department_id', department: 'department',
      major: 'major', grade: 'grade', className: 'class_name', status: 'status', avatar: 'avatar',
      createdAt: 'created_at', updatedAt: 'updated_at',
    },
  },
  semesters: {
    prefix: 'SE',
    json: [],
    columns: {
      id: 'id', name: 'name', academicYear: 'academic_year', termNo: 'term_no',
      startDate: 'start_date', endDate: 'end_date', enrollStart: 'enroll_start', enrollEnd: 'enroll_end',
      status: 'status', isCurrent: 'is_current', createdAt: 'created_at',
    },
  },
  departments: {
    prefix: 'D',
    json: [],
    columns: {
      id: 'id', name: 'name', code: 'code', description: 'description', createdAt: 'created_at',
    },
  },
  majors: {
    prefix: 'MJ',
    json: [],
    columns: {
      id: 'id', departmentId: 'department_id', name: 'name', code: 'code',
      description: 'description', createdAt: 'created_at',
    },
  },
  courseCatalog: {
    prefix: 'CC',
    json: [],
    columns: {
      id: 'id', code: 'code', name: 'name', credits: 'credits', hours: 'hours',
      category: 'category', departmentId: 'department_id', department: 'department',
      description: 'description', createdAt: 'created_at',
    },
  },
  courses: {
    prefix: 'C',
    json: [],
    columns: {
      id: 'id', catalogId: 'catalog_id', semesterId: 'semester_id',
      name: 'name', code: 'code', semester: 'semester', classNo: 'class_no',
      teacherId: 'teacher_id', teacherName: 'teacher_name', credits: 'credits',
      capacity: 'capacity', students: 'students', groups: 'group_count', tasks: 'task_count',
      schedule: 'schedule', classroom: 'classroom', enrollStatus: 'enroll_status',
      status: 'status', inviteCode: 'invite_code', description: 'description', createdAt: 'created_at',
    },
  },
  classes: {
    prefix: 'CL',
    json: [],
    columns: {
      id: 'id', name: 'name', major: 'major', grade: 'grade', studentCount: 'student_count', createdAt: 'created_at',
    },
  },
  enrollments: {
    prefix: 'EN',
    json: [],
    columns: { id: 'id', courseId: 'course_id', studentId: 'student_id', studentName: 'student_name', className: 'class_name', createdAt: 'created_at' },
  },
  chapters: {
    prefix: 'CH',
    json: [],
    columns: { id: 'id', courseId: 'course_id', title: 'title', orderNo: 'order_no', parentId: 'parent_id' },
  },
  resources: {
    prefix: 'R',
    json: [],
    columns: {
      id: 'id', courseId: 'course_id', chapterId: 'chapter_id', name: 'name', type: 'type',
      size: 'size', url: 'url', uploader: 'uploader', uploadTime: 'upload_time',
    },
  },
  groups: {
    prefix: 'G',
    json: [],
    columns: {
      id: 'id', courseId: 'course_id', name: 'name', leaderId: 'leader_id', leaderName: 'leader_name',
      completionRate: 'completion_rate', score: 'score', currentTask: 'current_task', createdAt: 'created_at',
    },
  },
  groupMembers: {
    prefix: 'GM',
    json: [],
    columns: {
      id: 'id', groupId: 'group_id', studentId: 'student_id', name: 'name', role: 'role',
      contribution: 'contribution', online: 'online', joinedAt: 'joined_at',
    },
  },
  groupMessages: {
    prefix: 'MSG',
    json: [],
    columns: {
      id: 'id', groupId: 'group_id', senderId: 'sender_id', sender: 'sender', content: 'content',
      time: 'time', isSelf: 'is_self', createdAt: 'created_at',
    },
  },
  groupCommits: {
    prefix: 'CM',
    json: [],
    columns: {
      id: 'id', groupId: 'group_id', author: 'author', message: 'message', time: 'time',
      type: 'type', branch: 'branch', status: 'status',
    },
  },
  tasks: {
    prefix: 'T',
    json: [],
    columns: {
      id: 'id', courseId: 'course_id', name: 'name', chapter: 'chapter', type: 'type',
      priority: 'priority', difficulty: 'difficulty', deadline: 'deadline', startDate: 'start_date',
      status: 'status', completionRate: 'completion_rate', assignee: 'assignee',
      peerReviewOpen: 'peer_review_open', description: 'description',
      subTaskMode: 'sub_task_mode', createdAt: 'created_at',
    },
  },
  subtasks: {
    prefix: 'ST',
    json: [],
    columns: {
      id: 'id', taskId: 'task_id', groupId: 'group_id', groupName: 'group_name', name: 'name',
      difficulty: 'difficulty', assignee: 'assignee', status: 'status', deadline: 'deadline',
      peerReviewOpen: 'peer_review_open', source: 'source', createdAt: 'created_at',
    },
  },
  submissions: {
    prefix: 'SB',
    json: ['files'],
    columns: {
      id: 'id', subtaskId: 'subtask_id', taskId: 'task_id', groupId: 'group_id', author: 'author',
      time: 'time', content: 'content', status: 'status', score: 'score', feedback: 'feedback',
      files: 'files', createdAt: 'created_at',
    },
  },
  peerReviews: {
    prefix: 'PR',
    json: [],
    columns: {
      id: 'id', sessionId: 'session_id', taskId: 'task_id', courseId: 'course_id', groupId: 'group_id',
      fromStudent: 'from_student', toStudent: 'to_student', score: 'score', comment: 'comment',
      anonymous: 'anonymous', abnormal: 'abnormal', createdAt: 'created_at',
    },
  },
  peerReviewSessions: {
    prefix: 'PRS',
    json: [],
    columns: {
      id: 'id', taskId: 'task_id', courseId: 'course_id', title: 'title', anonymous: 'anonymous',
      commentRequired: 'comment_required', status: 'status', startAt: 'start_at', endAt: 'end_at', createdAt: 'created_at',
    },
  },
  interactions: {
    prefix: 'CI',
    json: [],
    columns: {
      id: 'id', courseId: 'course_id', type: 'type', groupName: 'group_name', student: 'student',
      result: 'result', score: 'score', time: 'time', createdAt: 'created_at',
    },
  },
  grabSessions: {
    prefix: 'GR',
    json: [],
    columns: {
      id: 'id', courseId: 'course_id', questionId: 'question_id', question: 'question', mode: 'mode',
      status: 'status', winner: 'winner', teacher: 'teacher', startedAt: 'started_at',
    },
  },
  announcements: {
    prefix: 'A',
    json: [],
    columns: {
      id: 'id', courseId: 'course_id', title: 'title', content: 'content', time: 'time',
      author: 'author', createdAt: 'created_at',
    },
  },
  evalCriteria: {
    prefix: 'EC',
    json: [],
    columns: { id: 'id', name: 'name', weight: 'weight', description: 'description' },
  },
  evalPeriods: {
    prefix: 'EP',
    json: [],
    columns: { id: 'id', startDate: 'start_date', endDate: 'end_date', isActive: 'is_active', anonymousOnly: 'anonymous_only' },
  },
  evaluations: {
    prefix: 'E',
    json: ['scores'],
    columns: {
      id: 'id', courseId: 'course_id', teacherId: 'teacher_id', studentId: 'student_id',
      periodId: 'period_id', scores: 'scores', totalScore: 'total_score', comment: 'comment',
      anonymous: 'anonymous', time: 'time', createdAt: 'created_at',
    },
  },
  complaints: {
    prefix: 'CP',
    json: [],
    columns: {
      id: 'id', studentId: 'student_id', studentName: 'student_name', courseId: 'course_id',
      teacherId: 'teacher_id', teacherName: 'teacher_name', content: 'content', status: 'status',
      reply: 'reply', createdAt: 'created_at',
    },
  },
  notifications: {
    prefix: 'N',
    json: [],
    columns: {
      id: 'id', userId: 'user_id', title: 'title', content: 'content', type: 'type',
      isRead: 'is_read', createdAt: 'created_at',
    },
  },
  settings: {
    prefix: 'S',
    json: ['value'],
    columns: { id: 'id', key: 'key', value: 'value', updatedAt: 'updated_at' },
  },
  teachingEvaluations: {
    prefix: 'TE',
    json: [],
    columns: {
      id: 'id', courseId: 'course_id', teacherId: 'teacher_id', score: 'score', comment: 'comment',
      time: 'time', anonymous: 'anonymous', createdAt: 'created_at',
    },
  },
};

/** 按前端 camelCase 对象生成 MySQL INSERT/SELECT 列映射 */
export function toColumnMap(table) {
  return TABLES[table]?.columns || {};
}

/** 逻辑表名（camelCase）→ MySQL 物理表名（snake_case） */
export function tableNameOf(table) {
  return table.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}

const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

/** MySQL DATETIME 不接受 ISO(带 T/Z) 字符串，统一转换为 'YYYY-MM-DD HH:mm:ss' */
function normalizeValue(value) {
  if (typeof value === 'string' && ISO_DATETIME.test(value)) {
    return value.slice(0, 19).replace('T', ' ');
  }
  return value;
}

export function serializeRow(table, row) {
  const meta = TABLES[table];
  if (!meta) return row;
  const out = {};
  for (const [key, col] of Object.entries(meta.columns)) {
    if (row[key] === undefined) continue;
    out[col] = meta.json.includes(key) && row[key] !== null
      ? JSON.stringify(row[key])
      : normalizeValue(row[key]);
  }
  return out;
}

export function deserializeRow(table, row) {
  const meta = TABLES[table];
  if (!meta) return row;
  const rev = Object.fromEntries(Object.entries(meta.columns).map(([k, c]) => [c, k]));
  const out = {};
  for (const [col, val] of Object.entries(row)) {
    const key = rev[col] || col;
    out[key] = meta.json.includes(key) && typeof val === 'string' ? safeJson(val) : val;
  }
  return out;
}

function safeJson(str) {
  try {
    return JSON.parse(str);
  } catch (e) {
    return str;
  }
}
