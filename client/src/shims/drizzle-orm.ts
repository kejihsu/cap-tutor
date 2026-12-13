import { notifyTableWritten } from "./cloud-sync";

type ColDef = {
  _col: string;
  _dbName: string;
  _autoIncrement?: boolean;
  _hasDefault?: boolean;
  _defaultVal?: any;
  _defaultFn?: () => any;
  _isTimestamp?: boolean;
};

function makeCol(dbName: string, opts?: { mode?: string }): any {
  const def: ColDef = {
    _col: dbName,
    _dbName: dbName,
    _isTimestamp: opts?.mode === "timestamp_ms",
  };
  const builder: any = {
    ...def,
    primaryKey(pkOpts?: { autoIncrement?: boolean }) {
      def._autoIncrement = Boolean(pkOpts?.autoIncrement);
      return builder;
    },
    notNull() {
      return builder;
    },
    unique() {
      return builder;
    },
    default(val: any) {
      def._hasDefault = true;
      def._defaultVal = val;
      return builder;
    },
    $defaultFn(fn: () => any) {
      def._hasDefault = true;
      def._defaultFn = fn;
      return builder;
    },
    get _meta() {
      return def;
    },
  };
  return builder;
}

export function integer(name: string, opts?: { mode?: string }) {
  return makeCol(name, opts);
}

export function text(name: string, _opts?: { enum?: readonly string[] }) {
  return makeCol(name);
}

export function sqliteTable<T extends Record<string, any>>(tableName: string, columns: T) {
  const table: any = {
    _tableName: tableName,
    _columns: {} as Record<string, ColDef>,
  };
  for (const [key, colBuilder] of Object.entries(columns)) {
    const meta: ColDef = colBuilder._meta;
    meta._col = key;
    table._columns[key] = meta;
    table[key] = { _table: tableName, _col: key };
  }
  return table as { _tableName: string; _columns: Record<string, ColDef> } & {
    [K in keyof T]: { _table: string; _col: K };
  };
}

export type Cond =
  | { type: "eq"; col: string; val: any }
  | { type: "lte"; col: string; val: any }
  | { type: "and"; conds: Cond[] };

export function eq(col: { _col: string }, val: any): Cond {
  return { type: "eq", col: col._col, val };
}

export function lte(col: { _col: string }, val: any): Cond {
  return { type: "lte", col: col._col, val };
}

export function and(...conds: (Cond | undefined)[]): Cond {
  return { type: "and", conds: conds.filter(Boolean) as Cond[] };
}

export function desc(col: { _col: string }) {
  return { type: "desc" as const, col: col._col };
}

function matchCond(row: Record<string, any>, cond?: Cond): boolean {
  if (!cond) return true;
  if (cond.type === "eq") return row[cond.col] === cond.val;
  if (cond.type === "lte") {
    const a = row[cond.col];
    const b = cond.val;
    if (a instanceof Date && b instanceof Date) return a.getTime() <= b.getTime();
    return a <= b;
  }
  if (cond.type === "and") {
    return cond.conds.every((c) => matchCond(row, c));
  }
  return true;
}

const STORAGE_PREFIX = "cap_tutor_v26_db_";

type TableStore = {
  nextId: number;
  rows: Record<string, any>[];
};

function reviveRow(table: any, raw: Record<string, any>): Record<string, any> {
  const row: Record<string, any> = { ...raw };
  for (const [key, meta] of Object.entries<ColDef>(table._columns || {})) {
    if (meta._isTimestamp && row[key] != null && !(row[key] instanceof Date)) {
      row[key] = new Date(row[key]);
    }
  }
  return row;
}

function readTable(table: any): TableStore {
  const key = STORAGE_PREFIX + table._tableName;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { nextId: 1, rows: [] };
    const parsed = JSON.parse(raw) as TableStore;
    return {
      nextId: parsed.nextId || 1,
      rows: (parsed.rows || []).map((r) => reviveRow(table, r)),
    };
  } catch {
    return { nextId: 1, rows: [] };
  }
}

function writeTable(table: any, store: TableStore) {
  const key = STORAGE_PREFIX + table._tableName;
  const raw = JSON.stringify(store);
  window.localStorage.setItem(key, raw);
  notifyTableWritten(table._tableName, raw);
}

function projectRow(row: Record<string, any>, projection?: Record<string, { _col: string }>) {
  if (!projection) return { ...row };
  const out: Record<string, any> = {};
  for (const [alias, colRef] of Object.entries(projection)) {
    out[alias] = row[colRef._col];
  }
  return out;
}

export const localDb = {
  select(projection?: Record<string, { _col: string }>) {
    let targetTable: any;
    let cond: Cond | undefined;
    let orderSpec: { type?: "desc"; col?: string; _col?: string } | undefined;

    const execute = async () => {
      const store = readTable(targetTable);
      let rows = store.rows.filter((r) => matchCond(r, cond));
      if (orderSpec) {
        const isDesc = orderSpec.type === "desc";
        const col = orderSpec.col || orderSpec._col || "id";
        rows = [...rows].sort((a, b) => {
          const av = a[col] instanceof Date ? a[col].getTime() : a[col];
          const bv = b[col] instanceof Date ? b[col].getTime() : b[col];
          if (av < bv) return isDesc ? 1 : -1;
          if (av > bv) return isDesc ? -1 : 1;
          return 0;
        });
      }
      return rows.map((r) => projectRow(r, projection));
    };

    const chain: any = {
      from(table: any) {
        targetTable = table;
        return chain;
      },
      where(c: Cond | undefined) {
        cond = c;
        return chain;
      },
      orderBy(o: any) {
        orderSpec = o;
        return chain;
      },
      then(resolve: any, reject: any) {
        return execute().then(resolve, reject);
      },
    };
    return chain;
  },

  insert(table: any) {
    let items: Record<string, any>[] = [];
    let returningProj: Record<string, { _col: string }> | undefined;
    let conflictConfig: { target: { _col: string }; set: Record<string, any> } | undefined;

    const execute = async () => {
      const store = readTable(table);
      const inserted: Record<string, any>[] = [];
      for (const item of items) {
        if (conflictConfig) {
          const targetCol = conflictConfig.target._col;
          const existing = store.rows.find((r) => r[targetCol] === item[targetCol]);
          if (existing) {
            Object.assign(existing, conflictConfig.set);
            inserted.push(existing);
            continue;
          }
        }
        const row: Record<string, any> = {};
        for (const [key, meta] of Object.entries<ColDef>(table._columns || {})) {
          if (item[key] !== undefined) {
            row[key] = item[key];
          } else if (meta._autoIncrement) {
            row[key] = store.nextId++;
          } else if (meta._defaultFn) {
            row[key] = meta._defaultFn();
          } else if (meta._hasDefault) {
            row[key] = meta._defaultVal;
          }
        }
        store.rows.push(row);
        inserted.push(row);
      }
      writeTable(table, store);
      return inserted.map((r) => projectRow(r, returningProj));
    };

    const chain: any = {
      values(val: Record<string, any> | Record<string, any>[]) {
        items = Array.isArray(val) ? val : [val];
        return chain;
      },
      onConflictDoUpdate(cfg: { target: { _col: string }; set: Record<string, any> }) {
        conflictConfig = cfg;
        return chain;
      },
      returning(proj?: Record<string, { _col: string }>) {
        returningProj = proj;
        return chain;
      },
      then(resolve: any, reject: any) {
        return execute().then(resolve, reject);
      },
    };
    return chain;
  },

  update(table: any) {
    let patch: Record<string, any> = {};
    let cond: Cond | undefined;

    const execute = async () => {
      const store = readTable(table);
      for (const row of store.rows) {
        if (matchCond(row, cond)) {
          Object.assign(row, patch);
        }
      }
      writeTable(table, store);
    };

    const chain: any = {
      set(p: Record<string, any>) {
        patch = p;
        return chain;
      },
      where(c: Cond | undefined) {
        cond = c;
        return chain;
      },
      then(resolve: any, reject: any) {
        return execute().then(resolve, reject);
      },
    };
    return chain;
  },

  delete(table: any) {
    let cond: Cond | undefined;

    const execute = async () => {
      const store = readTable(table);
      if (!cond) {
        store.rows = [];
      } else {
        store.rows = store.rows.filter((r) => !matchCond(r, cond));
      }
      writeTable(table, store);
    };

    const chain: any = {
      where(c: Cond | undefined) {
        cond = c;
        return chain;
      },
      then(resolve: any, reject: any) {
        return execute().then(resolve, reject);
      },
    };
    return chain;
  },
};
