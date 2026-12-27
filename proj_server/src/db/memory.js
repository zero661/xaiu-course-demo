import { TABLES } from './tables.js';
import { seedData } from './seedData.js';

const store = new Map();
const counters = new Map();

function clone(v) {
  return v === undefined ? v : JSON.parse(JSON.stringify(v));
}

export function resetStore() {
  store.clear();
  counters.clear();
  for (const [table, rows] of Object.entries(seedData)) {
    store.set(table, clone(rows));
  }
  // 从种子数据推断自增序号
  for (const [table, rows] of Object.entries(seedData)) {
    const prefix = TABLES[table]?.prefix || 'X';
    let max = 0;
    for (const row of rows) {
      const m = String(row.id || '').match(new RegExp(`^${prefix}(\\d+)$`));
      if (m) max = Math.max(max, Number(m[1]));
    }
    counters.set(table, max);
  }
}

function nextId(table) {
  const prefix = TABLES[table]?.prefix || 'X';
  const n = (counters.get(table) || 0) + 1;
  counters.set(table, n);
  return `${prefix}${String(n).padStart(3, '0')}`;
}

function matchValue(value, cond) {
  if (cond === undefined) return true;
  if (cond === null) return value === null || value === undefined;
  if (typeof cond === 'object' && !Array.isArray(cond)) {
    if ('like' in cond) return String(value ?? '').includes(String(cond.like));
    if ('in' in cond) return cond.in.includes(value);
    if ('ne' in cond) return value !== cond.ne;
    if ('gte' in cond) return value >= cond.gte;
    if ('lte' in cond) return value <= cond.lte;
    if ('gt' in cond) return value > cond.gt;
    if ('lt' in cond) return value < cond.lt;
  }
  return value === cond;
}

function applyWhere(rows, where) {
  if (!where) return rows;
  return rows.filter((row) =>
    Object.entries(where).every(([k, v]) => matchValue(row[k], v))
  );
}

function applyOrder(rows, orderBy) {
  if (!orderBy) return rows;
  const list = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const item of list) {
      const [field, dir = 'asc'] = typeof item === 'string' ? item.split(':') : item;
      const av = a[field];
      const bv = b[field];
      if (av === bv) continue;
      const asc = dir !== 'desc';
      if (av === null || av === undefined) return asc ? -1 : 1;
      if (bv === null || bv === undefined) return asc ? 1 : -1;
      return (av > bv ? 1 : -1) * (asc ? 1 : -1);
    }
    return 0;
  });
}

export const memoryDb = {
  async list(table, { where, orderBy, limit, offset } = {}) {
    let rows = applyWhere(store.get(table) || [], where);
    rows = applyOrder(rows, orderBy);
    const total = rows.length;
    const start = Number(offset || 0);
    if (limit !== undefined) rows = rows.slice(start, start + Number(limit));
    return { rows: clone(rows), total };
  },

  async find(table, where) {
    const rows = applyWhere(store.get(table) || [], where);
    return clone(rows[0]) || null;
  },

  async get(table, id) {
    const row = (store.get(table) || []).find((r) => r.id === id);
    return clone(row) || null;
  },

  async insert(table, data) {
    if (!store.has(table)) store.set(table, []);
    const row = {
      ...data,
      id: data.id || nextId(table),
      createdAt: data.createdAt || new Date().toISOString(),
    };
    store.get(table).push(row);
    return clone(row);
  },

  async insertMany(table, rows) {
    const out = [];
    for (const row of rows) out.push(await this.insert(table, row));
    return out;
  },

  async update(table, id, patch) {
    const rows = store.get(table) || [];
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch, id };
    return clone(rows[idx]);
  },

  async remove(table, id) {
    const rows = store.get(table) || [];
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    rows.splice(idx, 1);
    return true;
  },

  async removeWhere(table, where) {
    const rows = store.get(table) || [];
    const keep = rows.filter((r) => !Object.entries(where).every(([k, v]) => matchValue(r[k], v)));
    store.set(table, keep);
    return rows.length - keep.length;
  },

  async count(table, where) {
    return applyWhere(store.get(table) || [], where).length;
  },

  async updateWhere(table, where, patch) {
    const rows = store.get(table) || [];
    let n = 0;
    for (const row of rows) {
      if (Object.entries(where).every(([k, v]) => matchValue(row[k], v))) {
        Object.assign(row, patch);
        n += 1;
      }
    }
    return n;
  },

  async raw() {
    return clone(Object.fromEntries(store.entries()));
  },
};

resetStore();
