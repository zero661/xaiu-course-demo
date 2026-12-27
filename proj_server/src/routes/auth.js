import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/index.js';
import { signToken, authRequired } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../utils/http.js';

const router = Router();

/** 登录：支持教师工号 / 学号 / 管理员账号；密码 bcrypt 校验 */
router.post('/login', asyncHandler(async (req, res) => {
  const { account, password, role } = req.body || {};
  if (!account || !password) throw new ApiError(400, '请输入账号和密码', 'PARAM_MISSING');

  const db = getDb();
  const user = await db.find('users', { account: String(account).trim() });
  if (!user) throw new ApiError(401, '账号或密码错误', 'LOGIN_FAILED');
  if (role && user.role !== role) throw new ApiError(403, '当前身份与账号不匹配', 'ROLE_MISMATCH');
  if (user.status === '停用') throw new ApiError(403, '账号已被停用，请联系管理员', 'ACCOUNT_DISABLED');

  const matched = await bcrypt.compare(password, user.password);
  if (!matched) throw new ApiError(401, '账号或密码错误', 'LOGIN_FAILED');

  const token = signToken(user);
  const { password: _pwd, ...safeUser } = user;
  res.json({ code: 0, message: '登录成功', token, user: safeUser });
}));

/** 当前登录用户信息 */
router.get('/me', authRequired, asyncHandler(async (req, res) => {
  const user = await getDb().get('users', req.user.id);
  if (!user) throw new ApiError(404, '用户不存在', 'NOT_FOUND');
  const { password, ...safeUser } = user;
  res.json({ code: 0, message: 'success', user: safeUser });
}));

/** 修改密码 */
router.put('/password', authRequired, asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body || {};
  if (!oldPassword || !newPassword) throw new ApiError(400, '请填写原密码和新密码', 'PARAM_MISSING');
  if (String(newPassword).length < 6) throw new ApiError(400, '新密码长度不能少于 6 位', 'PASSWORD_TOO_SHORT');

  const db = getDb();
  const user = await db.get('users', req.user.id);
  const okPwd = await bcrypt.compare(oldPassword, user.password);
  if (!okPwd) throw new ApiError(400, '原密码不正确', 'OLD_PASSWORD_ERROR');

  await db.update('users', user.id, { password: await bcrypt.hash(newPassword, 10), updatedAt: new Date().toISOString() });
  res.json({ code: 0, message: '密码修改成功', data: null });
}));

/** 退出登录（JWT 无状态，前端清除本地凭证即可，此处保留审计入口） */
router.post('/logout', authRequired, (req, res) => {
  res.json({ code: 0, message: '已退出登录', data: null });
});

export default router;
