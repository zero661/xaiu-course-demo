import { getDb } from '../db/index.js';

/** 创建站内通知（内部服务） */
export async function createNotification(db, userId, title, content, type = '系统') {
  if (!userId) return null;
  return db.insert('notifications', {
    userId, title, content, type, isRead: false,
  });
}

/** 批量通知课程学生 */
export async function notifyCourseStudents(db, courseId, title, content, type = '任务') {
  const { rows } = await db.list('enrollments', { where: { courseId } });
  for (const row of rows) {
    await createNotification(db, row.studentId, title, content, type);
  }
  return rows.length;
}

export function getDbOrThrow() {
  return getDb();
}
