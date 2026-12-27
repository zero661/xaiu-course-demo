import { Router } from 'express';
import { getDb } from '../db/index.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';
import { cacheDel, cacheStatus } from '../services/cache.js';

const router = Router();

/** 健康检查（公开） */
router.get('/health', asyncHandler(async (req, res) => {
  const db = getDb();
  const users = await db.count('users');
  res.json({
    code: 0, message: 'ok',
    data: {
      time: new Date().toISOString(),
      dbDriver: process.env.DB_DRIVER || 'memory',
      userTotal: users,
      cache: cacheStatus(),
      uptime: Math.round(process.uptime()),
    },
  });
}));

router.use(authRequired);

/** 读取配置 */
router.get('/settings/:key', asyncHandler(async (req, res) => {
  const item = await getDb().find('settings', { key: req.params.key });
  res.json({ code: 0, message: 'success', data: item?.value || null });
}));

/** 更新配置（管理员 / 教师可维护教学相关设置） */
router.put('/settings/:key', requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  const db = getDb();
  const value = req.body?.value ?? req.body;
  const item = await db.find('settings', { key: req.params.key });
  let saved;
  if (item) {
    saved = await db.update('settings', item.id, { value, updatedAt: new Date().toISOString() });
  } else {
    saved = await db.insert('settings', { key: req.params.key, value, updatedAt: new Date().toISOString() });
  }
  await cacheDel('settings*');
  res.json({ code: 0, message: '配置已保存', data: saved.value });
}));

/** 数据备份导出（管理员）：返回全库 JSON */
router.get('/backup', requireRole('admin'), asyncHandler(async (req, res) => {
  const dump = await getDb().raw();
  res.setHeader('Content-Disposition', `attachment; filename="backup_${Date.now()}.json"`);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.send(JSON.stringify({ exportedAt: new Date().toISOString(), version: '1.0.0', data: dump }, null, 2));
}));

/** 系统运行信息 */
router.get('/info', requireRole('admin'), asyncHandler(async (req, res) => {
  res.json({
    code: 0, message: 'success',
    data: {
      node: process.version,
      platform: process.platform,
      dbDriver: process.env.DB_DRIVER || 'memory',
      cache: cacheStatus(),
      memory: process.memoryUsage(),
      uptime: Math.round(process.uptime()),
    },
  });
}));

export default router;
