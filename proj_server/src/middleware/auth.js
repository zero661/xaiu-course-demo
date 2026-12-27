import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { ApiError } from '../utils/http.js';

export function signToken(user) {
  return jwt.sign(
    { id: user.id, account: user.account, role: user.role, name: user.name },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return next(new ApiError(401, '未登录或登录已过期', 'UNAUTHORIZED'));
  try {
    req.user = jwt.verify(token, config.jwtSecret);
    next();
  } catch (e) {
    next(new ApiError(401, '登录凭证无效，请重新登录', 'TOKEN_INVALID'));
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, '未登录', 'UNAUTHORIZED'));
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, '没有访问权限', 'FORBIDDEN'));
    }
    next();
  };
}

export function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(header.slice(7), config.jwtSecret);
    } catch (e) {
      /* ignore */
    }
  }
  next();
}
