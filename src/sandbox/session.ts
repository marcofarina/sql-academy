/**
 * La sandbox: un database privato dello studente, costruito dallo script del
 * tema, su cui gira qualunque istruzione. Indipendente da React per poterla provare in Node.
 */

import {
  SqlError,
  SqlTimeoutError,
  type DatabaseSource,
  type RunResult,
  type SqlDatabase,
  type SqlEngine,
} from '../sql/engine.ts';

export interface ColumnInfo {
  name: string;
  /** Tipo dichiarato nello schema; stringa vuota se manca. */
  type: string;
  primaryKey: boolean;
  notNull?: true;
  defaultValue?: string;
  /** La colonna e la tabella a cui rimanda, se è (parte di) una chiave esterna. */
  foreignKey?: { table: string; column: string };
}

export interface TableInfo {
  name: string;
  columns: ColumnInfo[];
  /** Colonne che devono essere univoche, singolarmente o come gruppo. */
  uniqueKeys?: string[][];
  /** L’istruzione `CREATE TABLE` così come è stata scritta in `schema.sql`. */
  sql: string;
}

/** Esito di un’azione nella sandbox, da mostrare allo studente. */
export type SandboxOutcome =
  | { kind: 'result'; result: RunResult }
  | { kind: 'sql-error'; message: string }
  | { kind: 'timeout'; message: string }
  | { kind: 'reset' };

export interface Sandbox {
  /** Tabelle e colonne del database iniziale del tema, lette dal database stesso. */
  tables: TableInfo[];
  run(sql: string): Promise<SandboxOutcome>;
  reset(): Promise<SandboxOutcome>;
  close(): Promise<void>;
}

const TABLES_QUERY = `
  SELECT name, sql FROM sqlite_schema
  WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
  ORDER BY name`;

const SCHEMA_QUERY = `
  SELECT m.name, p.name, p.type, p.pk, p."notnull", p.dflt_value
  FROM sqlite_schema AS m JOIN pragma_table_info(m.name) AS p
  WHERE m.type = 'table' AND m.name NOT LIKE 'sqlite_%'
  ORDER BY m.name, p.cid`;

const FOREIGN_KEY_QUERY = `
  SELECT m.name, f."from", f."table", f."to"
  FROM sqlite_schema AS m JOIN pragma_foreign_key_list(m.name) AS f
  WHERE m.type = 'table' AND m.name NOT LIKE 'sqlite_%'`;

// Un indice parziale o su un’espressione non rende univoco l’intero gruppo di colonne.
const UNIQUE_KEY_QUERY = `
  SELECT m.name, c.seqno, c.name
  FROM sqlite_schema AS m
  JOIN pragma_index_list(m.name) AS i
  JOIN pragma_index_info(i.name) AS c
  WHERE m.type = 'table' AND m.name NOT LIKE 'sqlite_%'
    AND i."unique" = 1 AND i.origin <> 'pk' AND i.partial = 0
    AND NOT EXISTS (SELECT 1 FROM pragma_index_info(i.name) WHERE cid < 0)
  ORDER BY m.name, i.name, c.seqno`;

const sqliteName = (name: string) => name.replace(/[A-Z]/g, letter => letter.toLowerCase());

/** Tabelle, colonne e vincoli del database, in ordine alfabetico di tabella. */
export async function readTables(database: SqlDatabase): Promise<TableInfo[]> {
  const [declarations] = (await database.run(TABLES_QUERY, { maxRows: 10_000 })).resultSets;
  const tables: TableInfo[] = (declarations?.rows ?? []).map(([name, sql]) => ({
    name: String(name), sql: String(sql), columns: [],
  }));
  const byName = new Map(tables.map(table => [table.name, table]));
  const [schema] = (await database.run(SCHEMA_QUERY, { maxRows: 10_000 })).resultSets;
  for (const [table, column, type, pk, notNull, defaultValue] of schema?.rows ?? []) {
    byName.get(String(table))?.columns.push({
      name: String(column),
      type: String(type ?? ''),
      primaryKey: Number(pk) > 0,
      ...(notNull === 1 ? { notNull: true } : {}),
      ...(defaultValue == null ? {} : { defaultValue: String(defaultValue) }),
    });
  }

  const [foreignKeys] = (await database.run(FOREIGN_KEY_QUERY, { maxRows: 10_000 })).resultSets;
  for (const [table, from, target, to] of foreignKeys?.rows ?? []) {
    const column = tables.find((t) => t.name === table)?.columns.find((c) => c.name === from);
    if (!column) continue;
    // Senza colonna di arrivo la chiave esterna rimanda alla chiave primaria della tabella.
    const targetTable = tables.find((t) => sqliteName(t.name) === sqliteName(String(target)));
    const targetColumn = targetTable?.columns.find((c) =>
      to === null ? c.primaryKey : sqliteName(c.name) === sqliteName(String(to)));
    column.foreignKey = { table: targetTable?.name ?? String(target), column: targetColumn?.name ?? String(to ?? '') };
  }
  const [uniqueKeys] = (await database.run(UNIQUE_KEY_QUERY, { maxRows: 10_000 })).resultSets;
  let key: string[] | undefined;
  for (const [table, position, column] of uniqueKeys?.rows ?? []) {
    if (position === 0) {
      key = [];
      const current = tables.find((t) => t.name === table)!;
      (current.uniqueKeys ??= []).push(key);
    }
    key?.push(String(column));
  }
  return tables;
}

/** Apre il database iniziale del tema e ne legge lo schema. */
export async function openSandbox(engine: SqlEngine, source: DatabaseSource): Promise<Sandbox> {
  const database = await engine.open(source);
  let tables: TableInfo[];
  try {
    tables = await readTables(database);
  } catch (error) {
    await database.close().catch(() => {});
    throw error;
  }

  return {
    tables,
    async run(sql) {
      try {
        return { kind: 'result', result: await database.run(sql) };
      } catch (error) {
        if (error instanceof SqlError) return { kind: 'sql-error', message: error.message };
        if (error instanceof SqlTimeoutError) return { kind: 'timeout', message: error.message };
        throw error;
      }
    },
    async reset() {
      await database.reset();
      return { kind: 'reset' };
    },
    close: () => database.close(),
  };
}
