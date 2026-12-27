import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 3001),
  jwtSecret: process.env.JWT_SECRET || 'course-group-collab-secret-2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  dbDriver: process.env.DB_DRIVER || 'memory', // memory | mysql
  mysql: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'course_group_system',
    connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
  },
  redisUrl: process.env.REDIS_URL || '',
  cacheTtl: Number(process.env.CACHE_TTL || 30),
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};
