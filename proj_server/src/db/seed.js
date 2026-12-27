/**
 * 数据库初始化与种子数据写入
 * 用法：
 *   node src/db/seed.js            # 按 .env 的 DB_DRIVER 执行
 *   DB_DRIVER=mysql node src/db/seed.js
 */
import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';
import { seedData } from './seedData.js';
import { TABLES, serializeRow, tableNameOf } from './tables.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function seedMysql() {
  const conn = await mysql.createConnection({
    host: config.mysql.host,
    port: config.mysql.port,
    user: config.mysql.user,
    password: config.mysql.password,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

  // 重建：先删除旧表与视图，确保 schema.sql 的结构变更（新增列/表）生效
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${config.mysql.database}\`
    DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci`);
  await conn.query(`USE \`${config.mysql.database}\``);
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  await conn.query('DROP VIEW IF EXISTS `v_course_stats`, `v_group_progress`, `v_teaching_class_stats`');
  for (const table of Object.keys(TABLES)) {
    await conn.query(`DROP TABLE IF EXISTS \`${tableNameOf(table)}\``);
  }
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');

  await conn.query(schema);
  console.log('[seed] 表结构已创建');

  await conn.query(`USE \`${config.mysql.database}\``);
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const table of Object.keys(TABLES)) {
    await conn.query(`TRUNCATE TABLE \`${tableNameOf(table)}\``).catch(() => {});
  }
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');

  for (const [table, rows] of Object.entries(seedData)) {
    for (const row of rows) {
      const mapped = serializeRow(table, { createdAt: new Date().toISOString(), ...row });
      const cols = Object.keys(mapped);
      const sql = `INSERT INTO \`${tableNameOf(table)}\` (${cols.map((c) => `\`${c}\``).join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
      await conn.query(sql, cols.map((c) => mapped[c]));
    }
    console.log(`[seed] ${table}: ${rows.length} 条`);
  }

  await conn.end();
  console.log('[seed] MySQL 种子数据写入完成');
}

async function seedMemory() {
  console.log('[seed] 当前为内存驱动，无需初始化数据库；服务启动时会自动装载内置种子数据。');
  console.log(`[seed] 内置数据表：${Object.keys(seedData).length} 张，用户 ${seedData.users.length} 个。`);
}

const run = config.dbDriver === 'mysql' ? seedMysql : seedMemory;
run().catch((err) => {
  console.error('[seed] 失败:', err);
  process.exit(1);
});
