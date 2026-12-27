import { config } from '../config.js';
import { memoryDb } from './memory.js';
import { mysqlDb, initMysql } from './mysql.js';

let db = memoryDb;

export async function initDb() {
  if (config.dbDriver === 'mysql') {
    await initMysql();
    db = mysqlDb;
    console.log(`[db] MySQL 已连接: ${config.mysql.host}:${config.mysql.port}/${config.mysql.database}`);
  } else {
    db = memoryDb;
    console.log('[db] 使用内存数据驱动（演示模式，数据仅保存在进程内）');
  }
  return db;
}

export function getDb() {
  return db;
}
