import mysql from 'mysql2/promise';
import { config } from '../config.js';
import { TABLES, serializeRow, deserializeRow, toColumnMap, tableNameOf } from './tables.js';

let pool = null;

export async function initMysql() {
  pool = mysql.createPool({
    host: config.mysql.host,
    port: config.mysql.port,
    user: config.mysql.user,
    password: config.mysql.password,
    database: config.mysql.database,
    waitForConnections: true,
    connectionLimit: config.mysql.connectionLimit,
    charset: 'utf8mb4',
    dateStrings: true,
  });
  await pool.query('SELECT 1');
  // 增量建表：仅补齐后续新增的业务表，不改动已有数据
  await pool.query(`CREATE TABLE IF NOT EXISTS \`departments\` (
    \`id\` VARCHAR(32) NOT NULL,
    \`name\` VARCHAR(64) NOT NULL COMMENT '学院名称',
    \`code\` VARCHAR(32) DEFAULT NULL COMMENT '学院编码',
    \`description\` TEXT COMMENT '学院简介',
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uk_department_name\` (\`name\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学院表'`);

  // 专业表：学院下的二级组织，形成「学院 → 专业 → 班级」的完整层级
  await pool.query(`CREATE TABLE IF NOT EXISTS \`majors\` (
    \`id\` VARCHAR(32) NOT NULL,
    \`department_id\` VARCHAR(32) NOT NULL COMMENT '所属学院ID',
    \`name\` VARCHAR(64) NOT NULL COMMENT '专业名称',
    \`code\` VARCHAR(32) DEFAULT NULL COMMENT '专业编码',
    \`description\` TEXT COMMENT '专业简介',
    \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uk_major_dept_name\` (\`department_id\`, \`name\`),
    KEY \`idx_major_dept\` (\`department_id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='专业表'`);

  await migrateDepartmentIds();
  return pool;
}

/** 幂等补列：MySQL 8 不支持 ADD COLUMN IF NOT EXISTS，先查 information_schema */
async function ensureColumn(table, column, definition) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column],
  );
  if (!Number(rows[0]?.total)) {
    await pool.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
  }
}

/**
 * 学院归属统一以 departments.id 为准：
 * 1. 补齐历史数据缺失的 department_id；
 * 2. 学院改名后用 ID 反向校正冗余名称；
 * 3. 清理仅属于管理员、且无师生/课程的“教务处”等非教学单位。
 */
async function migrateDepartmentIds() {
  try {
    await ensureColumn('users', 'department_id', "VARCHAR(32) DEFAULT NULL COMMENT '所属学院ID'");
    await ensureColumn('course_catalog', 'department_id', "VARCHAR(32) DEFAULT NULL COMMENT '开课学院ID'");
    await ensureColumn('tasks', 'sub_task_mode', "VARCHAR(16) DEFAULT 'leader' COMMENT '子任务模式：leader=组长自定义，fixed=固定下发'");
    await ensureColumn('subtasks', 'source', "VARCHAR(16) DEFAULT 'group_local' COMMENT '子任务来源：teacher_ref=教师参考，group_local=小组自建'");
    await ensureColumn('users', 'major', "VARCHAR(64) DEFAULT NULL COMMENT '专业'");
    await ensureColumn('users', 'grade', "VARCHAR(16) DEFAULT NULL COMMENT '年级'");

    // ── 数据整理（只跑一次）────────────────────────────────────────
    // 1. 历史 subtasks：source 为 null 的标记为 group_local
    await pool.query(`UPDATE \`subtasks\` SET \`source\` = 'group_local' WHERE \`source\` IS NULL OR \`source\` = ''`);
    // 2. 历史 tasks：subTaskMode 为 null 的标记为 leader
    await pool.query(`UPDATE \`tasks\` SET \`sub_task_mode\` = 'leader' WHERE \`sub_task_mode\` IS NULL OR \`sub_task_mode\` = ''`);
    // 3. users：grade 从学号前4位推断（如 2023xxxxxx → 2023级）
    await pool.query(`UPDATE \`users\` SET \`grade\` = CONCAT(LEFT(\`student_id\`, 4), '级') WHERE \`role\` = 'student' AND (\`grade\` IS NULL OR \`grade\` = '') AND \`student_id\` REGEXP '^[0-9]{4}'`);
    // 4. majors：专业表为空时，从已有学生的（学院, 专业）组合自动建档，保证历史数据可用
    await pool.query(`
      INSERT IGNORE INTO \`majors\` (\`id\`, \`department_id\`, \`name\`, \`created_at\`)
      SELECT CONCAT('MJ', UPPER(SUBSTRING(REPLACE(UUID(), '-', ''), 1, 12))), \`department_id\`, \`major\`, NOW()
      FROM \`users\`
      WHERE \`role\` = 'student' AND \`major\` IS NOT NULL AND \`major\` <> ''
        AND \`department_id\` IS NOT NULL AND \`department_id\` <> ''
      GROUP BY \`department_id\`, \`major\`
    `);
    console.log('[db] 历史数据整理完成');

    await pool.query(`
      INSERT IGNORE INTO \`departments\` (\`id\`, \`name\`, \`code\`, \`description\`, \`created_at\`)
      SELECT CONCAT('D', UPPER(SUBSTRING(REPLACE(UUID(), '-', ''), 1, 12))), t.name, '', '', NOW()
      FROM (
        SELECT DISTINCT \`department\` AS name FROM \`users\`
          WHERE \`role\` IN ('teacher','student') AND \`department\` IS NOT NULL AND \`department\` <> ''
        UNION
        SELECT DISTINCT \`department\` AS name FROM \`course_catalog\`
          WHERE \`department\` IS NOT NULL AND \`department\` <> ''
      ) t
    `);

    await pool.query(`
      UPDATE \`users\` u JOIN \`departments\` d ON u.\`department\` = d.\`name\`
      SET u.\`department_id\` = d.\`id\`, u.\`department\` = d.\`name\`
      WHERE (u.\`department_id\` IS NULL OR u.\`department_id\` = '')
        AND u.\`department\` IS NOT NULL AND u.\`department\` <> ''
    `);
    await pool.query(`
      UPDATE \`course_catalog\` c JOIN \`departments\` d ON c.\`department\` = d.\`name\`
      SET c.\`department_id\` = d.\`id\`, c.\`department\` = d.\`name\`
      WHERE (c.\`department_id\` IS NULL OR c.\`department_id\` = '')
        AND c.\`department\` IS NOT NULL AND c.\`department\` <> ''
    `);

    await pool.query(`
      UPDATE \`users\` u JOIN \`departments\` d ON u.\`department_id\` = d.\`id\`
      SET u.\`department\` = d.\`name\`
      WHERE NOT (u.\`department\` <=> d.\`name\`)
    `);
    await pool.query(`
      UPDATE \`course_catalog\` c JOIN \`departments\` d ON c.\`department_id\` = d.\`id\`
      SET c.\`department\` = d.\`name\`
      WHERE NOT (c.\`department\` <=> d.\`name\`)
    `);

    await pool.query(`
      DELETE d FROM \`departments\` d
      JOIN \`users\` a ON a.\`role\` = 'admin' AND a.\`department\` = d.\`name\`
      WHERE NOT EXISTS (
        SELECT 1 FROM \`users\` u
        WHERE u.\`role\` IN ('teacher','student')
          AND (u.\`department_id\` = d.\`id\` OR u.\`department\` = d.\`name\`)
      )
      AND NOT EXISTS (
        SELECT 1 FROM \`course_catalog\` c
        WHERE c.\`department_id\` = d.\`id\` OR c.\`department\` = d.\`name\`
      )
    `);
    await pool.query(`
      UPDATE \`users\` u SET u.\`department_id\` = NULL
      WHERE u.\`role\` = 'admin' AND u.\`department_id\` IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM \`departments\` d WHERE d.\`id\` = u.\`department_id\`)
    `);
  } catch (err) {
    console.warn('[db] 学院ID迁移跳过:', err.message);
  }
}

function buildWhere(table, where) {
  const cols = toColumnMap(table);
  const clauses = [];
  const params = [];
  for (const [key, val] of Object.entries(where || {})) {
    const col = cols[key] || key;
    if (val === null || val === undefined) {
      clauses.push(`\`${col}\` IS NULL`);
    } else if (typeof val === 'object' && !Array.isArray(val)) {
      if ('like' in val) {
        clauses.push(`\`${col}\` LIKE ?`);
        params.push(`%${val.like}%`);
      } else if ('in' in val) {
        clauses.push(`\`${col}\` IN (${val.in.map(() => '?').join(',')})`);
        params.push(...val.in);
      } else if ('ne' in val) {
        clauses.push(`\`${col}\` <> ?`);
        params.push(val.ne);
      } else if ('gte' in val) {
        clauses.push(`\`${col}\` >= ?`);
        params.push(val.gte);
      } else if ('lte' in val) {
        clauses.push(`\`${col}\` <= ?`);
        params.push(val.lte);
      }
    } else if (Array.isArray(val)) {
      clauses.push(`\`${col}\` IN (${val.map(() => '?').join(',')})`);
      params.push(...val);
    } else {
      clauses.push(`\`${col}\` = ?`);
      params.push(val);
    }
  }
  return {
    sql: clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

function buildOrder(table, orderBy) {
  if (!orderBy) return '';
  const cols = toColumnMap(table);
  const list = Array.isArray(orderBy) ? orderBy : [orderBy];
  const parts = list.map((item) => {
    const [field, dir] = typeof item === 'string' ? item.split(':') : item;
    return `\`${cols[field] || field}\` ${String(dir).toLowerCase() === 'desc' ? 'DESC' : 'ASC'}`;
  });
  return ` ORDER BY ${parts.join(', ')}`;
}

function nextId(table) {
  const prefix = TABLES[table]?.prefix || 'X';
  return `${prefix}${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;
}

export const mysqlDb = {
  async list(table, { where, orderBy, limit, offset } = {}) {
    const w = buildWhere(table, where);
    const countSql = `SELECT COUNT(*) AS total FROM \`${tableNameOf(table)}\`${w.sql}`;
    const [countRows] = await pool.query(countSql, w.params);
    let sql = `SELECT * FROM \`${tableNameOf(table)}\`${w.sql}${buildOrder(table, orderBy)}`;
    const params = [...w.params];
    if (limit !== undefined) {
      sql += ' LIMIT ? OFFSET ?';
      params.push(Number(limit), Number(offset || 0));
    }
    const [rows] = await pool.query(sql, params);
    return { rows: rows.map((r) => deserializeRow(table, r)), total: countRows[0].total };
  },

  async find(table, where) {
    const w = buildWhere(table, where);
    const [rows] = await pool.query(`SELECT * FROM \`${tableNameOf(table)}\`${w.sql} LIMIT 1`, w.params);
    return rows[0] ? deserializeRow(table, rows[0]) : null;
  },

  async get(table, id) {
    return this.find(table, { id });
  },

  async insert(table, data) {
    const row = {
      ...data,
      id: data.id || nextId(table),
      createdAt: data.createdAt || new Date().toISOString(),
    };
    const mapped = serializeRow(table, row);
    const cols = Object.keys(mapped);
    const sql = `INSERT INTO \`${tableNameOf(table)}\` (${cols.map((c) => `\`${c}\``).join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
    await pool.query(sql, cols.map((c) => mapped[c]));
    return row;
  },

  async insertMany(table, rows) {
    const out = [];
    for (const r of rows) out.push(await this.insert(table, r));
    return out;
  },

  async update(table, id, patch) {
    const mapped = serializeRow(table, patch);
    const cols = Object.keys(mapped);
    if (!cols.length) return this.get(table, id);
    const sql = `UPDATE \`${tableNameOf(table)}\` SET ${cols.map((c) => `\`${c}\` = ?`).join(',')} WHERE id = ?`;
    await pool.query(sql, [...cols.map((c) => mapped[c]), id]);
    return this.get(table, id);
  },

  async remove(table, id) {
    const [res] = await pool.query(`DELETE FROM \`${tableNameOf(table)}\` WHERE id = ?`, [id]);
    return res.affectedRows > 0;
  },

  async removeWhere(table, where) {
    const w = buildWhere(table, where);
    const [res] = await pool.query(`DELETE FROM \`${tableNameOf(table)}\`${w.sql}`, w.params);
    return res.affectedRows;
  },

  async count(table, where) {
    const w = buildWhere(table, where);
    const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM \`${tableNameOf(table)}\`${w.sql}`, w.params);
    return rows[0].total;
  },

  async updateWhere(table, where, patch) {
    const w = buildWhere(table, where);
    const mapped = serializeRow(table, patch);
    const cols = Object.keys(mapped);
    if (!cols.length) return 0;
    const sql = `UPDATE \`${tableNameOf(table)}\` SET ${cols.map((c) => `\`${c}\` = ?`).join(',')}${w.sql}`;
    const [res] = await pool.query(sql, [...cols.map((c) => mapped[c]), ...w.params]);
    return res.affectedRows;
  },

  async raw() {
    const dump = {};
    for (const table of Object.keys(TABLES)) {
      try {
        const [rows] = await pool.query(`SELECT * FROM \`${tableNameOf(table)}\``);
        dump[table] = rows.map((r) => deserializeRow(table, r));
      } catch (e) {
        dump[table] = [];
      }
    }
    return dump;
  },
};
