import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired } from '../middleware/auth.js';
import { asyncHandler, ApiError, pageParams } from '../utils/http.js';

const router = Router();
router.use(authRequired);

router.get('/', asyncHandler(async (req, res) => {
  const { page, pageSize, limit, offset } = pageParams(req.query);
  const db = getDb();
  const { rows, total } = await db.list('notifications', {
    where: { userId: req.user.id }, orderBy: 'createdAt:desc',
  });
  const unread = rows.filter((n) => !n.isRead).length;
  res.json({ code: 0, message: 'success', data: { list: rows.slice(offset, offset + limit), total, unread, page, pageSize } });
}));

router.patch('/:id/read', asyncHandler(async (req, res) => {
  const db = getDb();
  const item = await db.get('notifications', req.params.id);
  if (!item || item.userId !== req.user.id) throw new ApiError(404, '通知不存在', 'NOT_FOUND');
  const updated = await db.update('notifications', item.id, { isRead: true });
  res.json({ code: 0, message: '已读', data: updated });
}));

router.post('/read-all', asyncHandler(async (req, res) => {
  const n = await getDb().updateWhere('notifications', { userId: req.user.id, isRead: false }, { isRead: true });
  res.json({ code: 0, message: `已全部标记为已读（${n} 条）`, data: { updated: n } });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  const db = getDb();
  const item = await db.get('notifications', req.params.id);
  if (!item || item.userId !== req.user.id) throw new ApiError(404, '通知不存在', 'NOT_FOUND');
  await db.remove('notifications', item.id);
  res.json({ code: 0, message: '已删除', data: null });
}));

export default router;
