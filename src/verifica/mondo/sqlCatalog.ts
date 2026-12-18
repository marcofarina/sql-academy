/** Coerenza tra le dichiarazioni, i metadati SQLite e il diagramma logico. */
import { defaultLayout, drawingProblems, layoutDiagram, relationsOf } from '../../logical/layout.ts';
import { readTables } from '../../sandbox/session.ts';
import type { SqlDatabase, SqlValue } from '../../sql/engine.ts';
import { WorldError } from './format.ts';
import { MAX_ROWS, type TableDeclaration } from './sqlGrammar.ts';
import { sqlPosition } from './sqlTokens.ts';

const nameOf = (value: SqlValue) => String(value).toLowerCase();
const same = (left: readonly unknown[], right: readonly unknown[]) =>
  left.length === right.length && left.every((value, i) => value === right[i]);
const quote = (name: string) => `"${name.replaceAll('"', '""')}"`;
const normalizedType = (type: string) => type.replace(/[ \t\r\n\f]/g, '').toUpperCase();

/** Legge e verifica i metadati con la connessione limitata del validatore. */
export async function inspectCatalog(
  db: SqlDatabase, source: string, declarations: ReadonlyMap<string, TableDeclaration>, inserted: number,
  progress: (field: string) => void,
) {
  const rows = async (sql: string) => (await db.run(sql)).resultSets[0].rows;
  const objects = await rows('SELECT type, name, tbl_name, sql IS NULL FROM sqlite_schema');
  const tables = await rows(`SELECT name, type, ncol, wr, strict FROM pragma_table_list WHERE "schema" = 'main' AND name <> 'sqlite_schema'`);
  const columns = await rows(`SELECT m.name, c.cid, c.name, c.type, c.pk, c.hidden
    FROM sqlite_schema AS m JOIN pragma_table_xinfo(m.name) AS c
    WHERE m.type = 'table' ORDER BY m.name, c.cid`);
  const keys = await rows(`SELECT m.name, i.name, i.origin, i."unique", i.partial, c.seqno, c.cid, c.name
    FROM sqlite_schema AS m JOIN pragma_index_list(m.name) AS i JOIN pragma_index_info(i.name) AS c
    WHERE m.type = 'table' ORDER BY m.name, i.seq, c.seqno`);
  const foreign = await rows(`SELECT m.name, f.id, f.seq, f."table", f."from", f."to"
    FROM sqlite_schema AS m JOIN pragma_foreign_key_list(m.name) AS f WHERE m.type = 'table'
    ORDER BY m.name, f.id, f.seq`);

  const tableObjects = objects.filter(([type]) => type === 'table');
  if (tables.length !== declarations.size || tableObjects.length !== declarations.size) {
    throw new WorldError('Catalogo', 'Le tabelle SQLite non coincidono con le dichiarazioni.');
  }

  const primary = new Map<string, string[]>();
  const unique = new Map<string, string[][]>();
  const indexes = new Map<string, { table: string; origin: string; columns: string[] }>();
  for (const [name, index, origin, isUnique, partial, seq, cid, column] of keys) {
    const declaration = declarations.get(nameOf(name));
    if (!declaration || (origin !== 'pk' && origin !== 'u') || isUnique !== 1 || partial !== 0 ||
      typeof cid !== 'number' || declaration.columns[cid]?.name !== column) {
      throw new WorldError(`schema (${name})`, `Indice «${index}» estraneo ai vincoli ammessi.`);
    }
    const key = indexes.get(String(index)) ?? { table: String(name), origin, columns: [] };
    if (key.columns.length !== seq) throw new WorldError(`schema (${name})`, `Indice «${index}» incoerente.`);
    key.columns.push(String(column));
    indexes.set(String(index), key);
  }
  for (const [type, name, owner, automatic] of objects) {
    if (type === 'table' && declarations.get(nameOf(name))?.name === name && owner === name) continue;
    if (type === 'index' && automatic === 1 && indexes.get(String(name))?.table === owner) continue;
    throw new WorldError('Catalogo', `Oggetto SQLite non ammesso «${name}».`);
  }

  let total = 0;
  for (const declaration of declarations.values()) {
    const { name, instruction } = declaration;
    const field = `schema (${name})`;
    const fail = (detail: string) => { throw new WorldError(field, `${sqlPosition(source, instruction.start)} — ${detail}`); };
    const catalog = tables.find(([table]) => table === name);
    if (!catalog || !same(catalog, [name, 'table', declaration.columns.length, 0, 0])) {
      fail('La tabella ordinaria o il numero delle colonne non coincide con la dichiarazione.');
    }
    const actual = columns.filter(([table]) => table === name);
    if (actual.length !== declaration.columns.length ||
      actual.some(([, cid, column, type, , hidden], i) => cid !== i || hidden !== 0 ||
        declaration.columns[i].name !== column || normalizedType(String(type)) !== normalizedType(declaration.columns[i].type))) {
      fail('Nomi, ordine o tipi delle colonne non coincidono con la dichiarazione.');
    }
    const pk = actual.filter((row) => Number(row[4]) > 0).sort((a, b) => Number(a[4]) - Number(b[4])).map(row => String(row[2]));
    const allIndexes = [...indexes.values()].filter(key => key.table === name);
    const pkIndex = allIndexes.find(key => key.origin === 'pk');
    if (!same(pk.map(nameOf), declaration.primary.map(nameOf)) || pkIndex && !same(pkIndex.columns, pk)) {
      fail('La chiave primaria o il suo indice non coincidono con la dichiarazione.');
    }
    primary.set(name.toLowerCase(), pk);
    const declaredUnique = declaration.unique.map(key => key.map(nameOf));
    const actualUnique = allIndexes.filter(key => key.origin === 'u').map(key => key.columns);
    if (declaredUnique.some(key => ![pk, ...actualUnique].some(found => same(key, found.map(nameOf)))) ||
        actualUnique.some(key => !declaredUnique.some(found => same(found, key.map(nameOf))))) {
      fail('Gli indici UNIQUE non coincidono con le chiavi dichiarate.');
    }
    unique.set(name.toLowerCase(), [pk, ...actualUnique]);
    progress(`dati (${name})`);
    total += Number((await rows(`SELECT COUNT(*) FROM ${quote(name)}`))[0][0]);
    if (total > MAX_ROWS) throw new WorldError(`dati (${name})`, `Oltre ${MAX_ROWS} righe nel database.`);
  }
  if (total !== inserted) throw new WorldError('dati', 'Il totale nel database non coincide con le tuple dichiarate.');

  const groups = new Map<string, SqlValue[][]>();
  for (const entry of foreign) {
    const key = `${entry[0]}/${entry[1]}`;
    const group = groups.get(key) ?? [];
    group.push(entry);
    groups.set(key, group);
  }
  const relations = new Map<string, { table: string; column: string }>();
  const pending = new Map([...declarations].map(([key, declaration]) => [key, [...declaration.foreign]]));
  for (const group of groups.values()) {
    const [name, , , target] = group[0];
    const field = `schema (${name}, chiave esterna ${group.map(row => row[4]).join(', ')})`;
    const declaration = declarations.get(nameOf(name))!;
    const parent = declarations.get(nameOf(target));
    const pk = primary.get(nameOf(target));
    const to = group.map(row => row[5]);
    const remaining = pending.get(nameOf(name))!;
    const index = remaining.findIndex(key => nameOf(key.table) === nameOf(target) &&
      same(key.from.map(nameOf), group.map(row => nameOf(row[4]))) &&
      (key.to.length === 0 ? to.every(column => column === null) : same(key.to.map(nameOf), to.map(nameOf))));
    if (index < 0) throw new WorldError(field, 'La chiave esterna non coincide con la dichiarazione.');
    const [declared] = remaining.splice(index, 1);
    const position = sqlPosition(source, declared.offset);
    const destinations = to.every(column => column === null) && group.length === 1 && pk?.length === 1 ? pk : to;
    if (!parent || !unique.get(nameOf(target))!.some(key =>
      same(key.map(value => value.toLowerCase()).sort(), destinations.map(nameOf).sort()))) {
      throw new WorldError(field, `${position} — La destinazione «${target}» deve indicare una chiave primaria o UNIQUE. Scrivi per esteso le chiavi composte.`);
    }
    for (const [i, entry] of group.entries()) {
      const column = declaration.columns.find(value => value.name.toLowerCase() === nameOf(entry[4]));
      const dest = parent.columns.find(value => value.name.toLowerCase() === nameOf(destinations[i]));
      if (!column || !dest) throw new WorldError(field, 'Colonna della relazione non presente nel catalogo.');
      const key = `${name}.${column.name}`;
      if (relations.has(key)) throw new WorldError(field, `${position} — Il modello logico non può rappresentare più chiavi esterne per «${key}».`);
      relations.set(key, { table: parent.name, column: dest.name });
    }
  }

  for (const [key, remaining] of pending) {
    if (remaining.length) throw new WorldError(`schema (${declarations.get(key)!.name})`, 'Chiave esterna assente dal catalogo.');
  }

  for (const { name } of declarations.values()) {
    progress(`dati (${name}, integrità referenziale)`);
    const violations = await rows(`PRAGMA foreign_key_check(${quote(name)})`);
    if (violations.length) throw new WorldError(`dati (${name})`, 'SQLite ha rilevato una violazione di chiave esterna.');
  }

  progress('Modello logico');
  const model = await readTables(db);
  for (const table of model) {
    const declaration = declarations.get(nameOf(table.name));
    const declaredUnique = unique.get(nameOf(table.name))?.slice(1) ?? [];
    const keyNames = (keys: string[][]) => keys.map(key => JSON.stringify(key)).sort();
    if (!declaration || table.name !== declaration.name ||
      !same(table.columns.map(column => column.name), declaration.columns.map(column => column.name)) ||
      !same(keyNames(table.uniqueKeys ?? []), keyNames(declaredUnique))) {
      throw new WorldError(`Modello logico (${table.name})`, 'Tabelle, colonne o chiavi UNIQUE non rappresentabili.');
    }
  }
  const edges = relationsOf(model);
  if (model.length !== declarations.size || edges.length !== relations.size) {
    throw new WorldError('Modello logico', 'La consultazione perde tabelle o relazioni del catalogo.');
  }
  for (const { from, to } of edges) {
    const edge = relations.get(`${from.table}.${from.column}`);
    if (edge?.table !== to.table || edge.column !== to.column) {
      throw new WorldError(`Modello logico (${from.table}.${from.column})`, 'Destinazione della relazione incoerente.');
    }
  }
  const drawing = layoutDiagram(model, defaultLayout(model));
  const problems = drawingProblems(drawing);
  if (drawing.lines.length !== relations.size || problems.length) {
    throw new WorldError('Modello logico', problems[0] ?? 'Una relazione non compare nel diagramma.');
  }
}
