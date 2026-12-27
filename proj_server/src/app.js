import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { ApiError } from './utils/http.js';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import semesterRoutes from './routes/semesters.js';
import catalogRoutes from './routes/catalog.js';
import departmentRoutes from './routes/departments.js';
import courseRoutes from './routes/courses.js';
import groupRoutes from './routes/groups.js';
import taskRoutes from './routes/tasks.js';
import peerReviewRoutes from './routes/peerReviews.js';
import interactionRoutes from './routes/interactions.js';
import evaluationRoutes from './routes/evaluations.js';
import notificationRoutes from './routes/notifications.js';
import statsRoutes from './routes/stats.js';
import systemRoutes from './routes/system.js';
import { channelStats } from './ws/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(cors({ origin: config.corsOrigin === '*' ? true : config.corsOrigin }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // 静态资源（上传文件）
  app.use('/uploads', express.static(path.resolve(process.cwd(), config.uploadDir)));

  // 业务接口
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/semesters', semesterRoutes);
  app.use('/api/catalog', catalogRoutes);
  app.use('/api/departments', departmentRoutes);
  app.use('/api/courses', courseRoutes);
  app.use('/api/groups', groupRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/peer-reviews', peerReviewRoutes);
  app.use('/api/interactions', interactionRoutes);
  app.use('/api/evaluations', evaluationRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/stats', statsRoutes);
  app.use('/api/system', systemRoutes);
  app.get('/api/ws/stats', (req, res) => res.json({ code: 0, message: 'success', data: channelStats() }));

  // 生产环境托管前端构建产物
  const distDir = path.resolve(__dirname, '../../dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api|\/uploads|\/ws).*/, (req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ code: 404, message: `接口不存在: ${req.method} ${req.path}` });
    }
    next();
  });

  // 统一错误处理
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof ApiError) {
      return res.status(err.status).json({ code: err.status, message: err.message, error: err.code, data: null });
    }
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ code: 413, message: '文件超过 50MB 限制', data: null });
    }
    console.error('[error]', err);
    res.status(500).json({ code: 500, message: err?.message || '服务器内部错误', data: null });
  });

  return app;
}
