import http from 'node:http';
import { config } from './config.js';
import { initDb } from './db/index.js';
import { initCache } from './services/cache.js';
import { createApp } from './app.js';
import { initWebSocket } from './ws/index.js';

async function bootstrap() {
  await initDb();
  await initCache();

  const app = createApp();
  const server = http.createServer(app);
  initWebSocket(server);

  server.listen(config.port, () => {
    console.log(`\n========================================================`);
    console.log(`  课程小组任务协同平台 - 后端服务已启动`);
    console.log(`  API:      http://localhost:${config.port}/api`);
    console.log(`  WebSocket: ws://localhost:${config.port}/ws`);
    console.log(`  数据库:    ${config.dbDriver === 'mysql' ? `MySQL ${config.mysql.database}` : '内存模式（演示）'}`);
    console.log(`  健康检查:  http://localhost:${config.port}/api/system/health`);
    console.log(`========================================================\n`);
  });

  const shutdown = () => {
    console.log('\n[server] 正在关闭服务...');
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[server] 启动失败:', err);
  process.exit(1);
});
